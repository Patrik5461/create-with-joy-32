import { createFileRoute } from "@tanstack/react-router";
import { Fragment, useEffect, useMemo, useState } from "react";
import { DateInput, DateTimeInput, MonthInput } from "@/components/date-input";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { AppHeader } from "@/components/app-header";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { LogIn, LogOut, Coffee, Play, Download, ChevronDown, ChevronRight, Trash2, Plus } from "lucide-react";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { toast } from "sonner";
import { useCurrentUser, hasRole } from "@/hooks/use-current-user";
import { usePermissions } from "@/hooks/use-permissions";
import { format, startOfWeek, startOfMonth, endOfMonth, endOfWeek, startOfDay, endOfDay, addDays, differenceInMinutes } from "date-fns";
import { sk } from "date-fns/locale";

export const Route = createFileRoute("/_authenticated/attendance")({
  component: AttendancePage,
});

type Break = { id: string; attendance_id: string; break_start: string; break_end: string | null };
type Attendance = {
  id: string;
  user_id: string;
  work_date: string;
  clock_in: string;
  clock_out: string | null;
  source: "manual" | "event" | "helper_pin";
  reservation_id: string | null;
  note: string | null;
  helper_id?: string | null;
  is_helper?: boolean | null;
};
type StaffRow = {
  id: string;
  user_id: string | null;
  helper_id?: string | null;
  reservation_id: string;
  actual_arrival: string | null;
  actual_departure: string | null;
};

type Interval = { start: number; end: number };

function unionMinutes(intervals: Interval[]): number {
  if (!intervals.length) return 0;
  const s = [...intervals].sort((a, b) => a.start - b.start);
  let total = 0;
  let cur = { ...s[0] };
  for (let i = 1; i < s.length; i++) {
    if (s[i].start <= cur.end) cur.end = Math.max(cur.end, s[i].end);
    else { total += cur.end - cur.start; cur = { ...s[i] }; }
  }
  total += cur.end - cur.start;
  return Math.round(total / 60000);
}

function subtractIntervals(base: Interval, holes: Interval[]): Interval[] {
  let out: Interval[] = [base];
  for (const h of holes) {
    const next: Interval[] = [];
    for (const iv of out) {
      if (h.end <= iv.start || h.start >= iv.end) { next.push(iv); continue; }
      if (h.start > iv.start) next.push({ start: iv.start, end: Math.min(h.start, iv.end) });
      if (h.end < iv.end) next.push({ start: Math.max(h.end, iv.start), end: iv.end });
    }
    out = next;
  }
  return out;
}

function fmtHM(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${h}h ${m.toString().padStart(2, "0")}m`;
}

function fmtTime(iso: string | null): string {
  if (!iso) return "—";
  return format(new Date(iso), "HH:mm");
}

function ClockPanel({ userId }: { userId: string }) {
  const qc = useQueryClient();

  const open = useQuery({
    queryKey: ["attendance-open", userId],
    queryFn: async () => {
      const { data, error } = await (supabase.from as any)("attendance")
        .select("*")
        .eq("user_id", userId).is("clock_out", null)
        .order("clock_in", { ascending: false }).limit(1).maybeSingle();
      if (error) throw error;
      return data as Attendance | null;
    },
    refetchInterval: 60_000,
  });

  const activeBreak = useQuery({
    queryKey: ["attendance-open-break", open.data?.id],
    enabled: !!open.data?.id,
    queryFn: async () => {
      const { data, error } = await (supabase.from as any)("attendance_breaks")
        .select("*").eq("attendance_id", open.data!.id).is("break_end", null)
        .order("break_start", { ascending: false }).limit(1).maybeSingle();
      if (error) throw error;
      return data as Break | null;
    },
  });

  const todayBreaks = useQuery({
    queryKey: ["attendance-today-breaks", open.data?.id],
    enabled: !!open.data?.id,
    queryFn: async () => {
      const { data, error } = await (supabase.from as any)("attendance_breaks")
        .select("*").eq("attendance_id", open.data!.id).order("break_start");
      if (error) throw error;
      return (data ?? []) as Break[];
    },
  });

  const clockIn = useMutation({
    mutationFn: async () => {
      const { error } = await (supabase.from as any)("attendance").insert({
        user_id: userId, source: "manual",
      });
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["attendance-open", userId] }); qc.invalidateQueries({ queryKey: ["attendance-list"] }); toast.success("Príchod zaznamenaný"); },
    onError: (e: any) => toast.error(e.message),
  });

  const clockOut = useMutation({
    mutationFn: async () => {
      if (!open.data) return;
      // close open break first
      if (activeBreak.data) {
        await (supabase.from as any)("attendance_breaks").update({ break_end: new Date().toISOString() }).eq("id", activeBreak.data.id);
      }
      const { error } = await (supabase.from as any)("attendance").update({ clock_out: new Date().toISOString() }).eq("id", open.data.id);
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["attendance-open", userId] }); qc.invalidateQueries({ queryKey: ["attendance-list"] }); toast.success("Odchod zaznamenaný"); },
    onError: (e: any) => toast.error(e.message),
  });

  const startBreak = useMutation({
    mutationFn: async () => {
      if (!open.data) throw new Error("Najprv sa musíš pichnúť na príchode.");
      const { error } = await (supabase.from as any)("attendance_breaks").insert({ attendance_id: open.data.id });
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["attendance-open-break"] }); qc.invalidateQueries({ queryKey: ["attendance-today-breaks"] }); },
    onError: (e: any) => toast.error(e.message),
  });

  const endBreak = useMutation({
    mutationFn: async () => {
      if (!activeBreak.data) return;
      const { error } = await (supabase.from as any)("attendance_breaks").update({ break_end: new Date().toISOString() }).eq("id", activeBreak.data.id);
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["attendance-open-break"] }); qc.invalidateQueries({ queryKey: ["attendance-today-breaks"] }); },
    onError: (e: any) => toast.error(e.message),
  });

  const status = !open.data
    ? { label: "Neprihlásený", cls: "bg-slate-100 text-slate-700 border-slate-300" }
    : activeBreak.data
      ? { label: `Na prestávke od ${fmtTime(activeBreak.data.break_start)}`, cls: "bg-amber-50 text-amber-800 border-amber-300" }
      : { label: `Prítomný od ${fmtTime(open.data.clock_in)}`, cls: "bg-emerald-50 text-emerald-800 border-emerald-300" };

  const onEvent = !!open.data && open.data.source === "event";

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Dochádzkový systém&nbsp;</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className={`rounded-lg border px-4 py-3 text-center text-base font-semibold ${status.cls}`}>
          {status.label}
          {onEvent && <Badge variant="outline" className="ml-2">akcia</Badge>}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Button
            size="lg" className="h-20 text-base"
            onClick={() => clockIn.mutate()}
            disabled={!!open.data || clockIn.isPending}
          >
            <LogIn className="size-6 mr-2" /> Príchod
          </Button>
          <Button
            size="lg" variant="destructive" className="h-20 text-base"
            onClick={() => clockOut.mutate()}
            disabled={!open.data || clockOut.isPending}
          >
            <LogOut className="size-6 mr-2" /> Odchod
          </Button>
          {activeBreak.data ? (
            <Button
              size="lg" variant="secondary" className="col-span-2 h-16 text-base"
              onClick={() => endBreak.mutate()}
              disabled={endBreak.isPending}
            >
              <Play className="size-5 mr-2" /> Ukončiť prestávku
            </Button>
          ) : (
            <Button
              size="lg" variant="outline" className="col-span-2 h-16 text-base"
              onClick={() => startBreak.mutate()}
              disabled={!open.data || startBreak.isPending}
            >
              <Coffee className="size-5 mr-2" /> Začať prestávku
            </Button>
          )}
        </div>

        {open.data && (
          <div className="text-sm border rounded-md p-3 bg-muted/30">
            <div className="font-medium mb-1">Dnešný priebeh</div>
            <div>Príchod: <b>{fmtTime(open.data.clock_in)}</b></div>
            {(todayBreaks.data ?? []).length > 0 && (
              <div className="mt-1">
                Prestávky:
                <ul className="list-disc pl-5">
                  {(todayBreaks.data ?? []).map((b) => (
                    <li key={b.id}>{fmtTime(b.break_start)} – {b.break_end ? fmtTime(b.break_end) : "…"}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

type Range = "day" | "week" | "month" | "custom";

function useRange(range: Range, dayVal: string, monthVal: string, from: string, to: string): { from: Date; to: Date } {
  const now = new Date();
  if (range === "day") {
    const d = dayVal ? new Date(dayVal) : now;
    return { from: startOfDay(d), to: endOfDay(d) };
  }
  if (range === "week") return { from: startOfWeek(now, { weekStartsOn: 1 }), to: endOfWeek(now, { weekStartsOn: 1 }) };
  if (range === "month") {
    const d = monthVal ? new Date(`${monthVal}-01T00:00:00`) : now;
    return { from: startOfMonth(d), to: endOfMonth(d) };
  }
  return { from: from ? startOfDay(new Date(from)) : startOfDay(now), to: to ? endOfDay(new Date(to)) : endOfDay(now) };
}

type ComputedRow = {
  userId: string;
  name: string;
  manualMin: number;
  eventMin: number;
  totalMin: number;
  days: number;
};

function computeSummary(
  users: { id: string; name: string; isHelper?: boolean }[],
  attendance: Attendance[],
  breaks: Break[],
  staff: StaffRow[],
  from: Date,
  to: Date,
): ComputedRow[] {
  const clip = (a: number, b: number) => ({ start: Math.max(a, from.getTime()), end: Math.min(b, to.getTime()) });
  const breaksBy = new Map<string, Break[]>();
  for (const b of breaks) {
    const arr = breaksBy.get(b.attendance_id) ?? [];
    arr.push(b); breaksBy.set(b.attendance_id, arr);
  }

  return users.map((u) => {
    const attRows = attendance.filter((a) =>
      u.isHelper ? a.helper_id === u.id : a.user_id === u.id,
    );
    const manualIntervals: Interval[] = [];
    const daySet = new Set<string>();
    for (const a of attRows) {
      const cin = new Date(a.clock_in).getTime();
      const cout = a.clock_out ? new Date(a.clock_out).getTime() : Date.now();
      const iv = clip(cin, cout);
      if (iv.end <= iv.start) continue;
      const holes = (breaksBy.get(a.id) ?? [])
        .filter((b) => b.break_end)
        .map((b) => clip(new Date(b.break_start).getTime(), new Date(b.break_end!).getTime()))
        .filter((x) => x.end > x.start);
      const pieces = subtractIntervals(iv, holes);
      manualIntervals.push(...pieces);
      daySet.add(a.work_date);
    }
    const eventIntervals: Interval[] = [];
    for (const s of (u.isHelper ? [] : staff)) {
      if (s.user_id !== u.id) continue;
      if (!s.actual_arrival || !s.actual_departure) continue;
      const iv = clip(new Date(s.actual_arrival).getTime(), new Date(s.actual_departure).getTime());
      if (iv.end > iv.start) {
        eventIntervals.push(iv);
        daySet.add(format(new Date(s.actual_arrival), "yyyy-MM-dd"));
      }
    }
    const manualMin = unionMinutes(manualIntervals);
    const eventMin = unionMinutes(eventIntervals);
    const totalMin = unionMinutes([...manualIntervals, ...eventIntervals]); // union avoids double counting
    return { userId: u.id, name: u.name, manualMin, eventMin, totalMin, days: daySet.size };
  });
}

function ManualEntryDialog({
  isAdmin,
  currentUserId,
  profiles,
  helpers,
}: {
  isAdmin: boolean;
  currentUserId: string;
  profiles: { id: string; full_name: string | null; email: string | null }[];
  helpers: { id: string; name: string }[];
}) {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [person, setPerson] = useState<string>(currentUserId);
  const [date, setDate] = useState(format(new Date(), "yyyy-MM-dd"));
  const [start, setStart] = useState("08:00");
  const [end, setEnd] = useState("16:00");
  const [note, setNote] = useState("");
  const save = useMutation({
    mutationFn: async () => {
      if (!date || !start || !end) throw new Error("Vyplň dátum aj časy.");
      const clockIn = new Date(`${date}T${start}`);
      let clockOut = new Date(`${date}T${end}`);
      if (clockOut <= clockIn) clockOut = new Date(clockOut.getTime() + 24 * 3600 * 1000);
      const isHelper = person.startsWith("helper:");
      const payload: any = {
        work_date: date,
        clock_in: clockIn.toISOString(),
        clock_out: clockOut.toISOString(),
        source: "manual",
        note: note || null,
        edited_by: currentUserId,
      };
      if (isHelper) {
        payload.helper_id = person.slice(7);
        payload.is_helper = true;
        payload.user_id = null;
      } else {
        payload.user_id = person;
        payload.is_helper = false;
      }
      const { error } = await (supabase.from as any)("attendance").insert(payload);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["attendance-list"] });
      qc.invalidateQueries({ queryKey: ["attendance-day"] });
      toast.success("Záznam pridaný");
      setOpen(false);
      setNote("");
    },
    onError: (e: any) => toast.error(e.message),
  });
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" variant="outline"><Plus className="size-4 mr-1" />Pridať čas</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader><DialogTitle>Manuálne pridať odpracovaný čas</DialogTitle></DialogHeader>
        <div className="space-y-3">
          <div>
            <Label className="text-xs">Osoba</Label>
            <Select value={person} onValueChange={setPerson} disabled={!isAdmin}>
              <SelectTrigger><SelectValue placeholder="Vyber osobu" /></SelectTrigger>
              <SelectContent>
                {(isAdmin ? profiles : profiles.filter((p) => p.id === currentUserId)).map((p) => (
                  <SelectItem key={p.id} value={p.id}>{p.full_name || p.email}</SelectItem>
                ))}
                {isAdmin && helpers.map((h) => (
                  <SelectItem key={`helper-${h.id}`} value={`helper:${h.id}`}>{h.name} (helper)</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <div>
              <Label className="text-xs">Dátum</Label>
              <DateInput className="h-9" value={date} onChange={(d) => d && setDate(d)} />
            </div>
            <div>
              <Label className="text-xs">Príchod</Label>
              <Input type="time" value={start} onChange={(e) => setStart(e.target.value)} />
            </div>
            <div>
              <Label className="text-xs">Odchod</Label>
              <Input type="time" value={end} onChange={(e) => setEnd(e.target.value)} />
            </div>
          </div>
          <div>
            <Label className="text-xs">Poznámka</Label>
            <Input value={note} onChange={(e) => setNote(e.target.value)} placeholder="napr. zabudnuté odpichnutie" />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>Zrušiť</Button>
          <Button onClick={() => save.mutate()} disabled={save.isPending}>Uložiť</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function SummarySection({ isAdmin, canEditOthers, currentUserId }: { isAdmin: boolean; canEditOthers: boolean; currentUserId: string }) {
  const qc = useQueryClient();
  const [range, setRange] = useState<Range>("week");
  const [customFrom, setCustomFrom] = useState("");
  const [customTo, setCustomTo] = useState("");
  const [dayVal, setDayVal] = useState<string>(format(new Date(), "yyyy-MM-dd"));
  const [monthVal, setMonthVal] = useState<string>(format(new Date(), "yyyy-MM"));
  const [category, setCategory] = useState<"all" | "employees" | "helpers">("all");
  const [selectedUser, setSelectedUser] = useState<string>("all");
  const { from, to } = useRange(range, dayVal, monthVal, customFrom, customTo);

  const profiles = useQuery({
    queryKey: ["profiles-attendance", isAdmin],
    queryFn: async () => {
      const { data } = await supabase.from("profiles").select("id, full_name, email").order("full_name");
      return (data ?? []) as { id: string; full_name: string | null; email: string | null }[];
    },
  });

  const helpersQ = useQuery({
    queryKey: ["helpers-attendance", isAdmin],
    enabled: isAdmin,
    queryFn: async () => {
      const { data } = await (supabase.from as any)("helpers").select("id, name").order("name");
      return (data ?? []) as { id: string; name: string }[];
    },
  });

  const list = useQuery({
    queryKey: ["attendance-list", from.toISOString(), to.toISOString(), isAdmin, selectedUser, category, currentUserId],
    queryFn: async () => {
      let q: any = (supabase.from as any)("attendance").select("*")
        .gte("clock_in", from.toISOString()).lte("clock_in", to.toISOString());
      if (!isAdmin) q = q.eq("user_id", currentUserId);
      else if (selectedUser.startsWith("helper:")) q = q.eq("helper_id", selectedUser.slice(7));
      else if (selectedUser !== "all") q = q.eq("user_id", selectedUser);
      else if (category === "employees") q = q.is("helper_id", null);
      else if (category === "helpers") q = q.not("helper_id", "is", null);
      const { data, error } = await q;
      if (error) throw error;
      const rows = (data ?? []) as Attendance[];
      const ids = rows.map((r) => r.id);
      let breaks: Break[] = [];
      if (ids.length) {
        const { data: bd } = await (supabase.from as any)("attendance_breaks").select("*").in("attendance_id", ids);
        breaks = (bd ?? []) as Break[];
      }
      let staffQ: any = (supabase.from as any)("reservation_staff").select("id, user_id, helper_id, reservation_id, actual_arrival, actual_departure")
        .not("actual_arrival", "is", null).not("actual_departure", "is", null)
        .gte("actual_arrival", from.toISOString()).lte("actual_arrival", to.toISOString());
      if (!isAdmin) staffQ = staffQ.eq("user_id", currentUserId);
      else if (selectedUser.startsWith("helper:")) staffQ = staffQ.eq("user_id", "00000000-0000-0000-0000-000000000000");
      else if (selectedUser !== "all") staffQ = staffQ.eq("user_id", selectedUser);
      else if (category === "helpers") staffQ = staffQ.eq("user_id", "00000000-0000-0000-0000-000000000000");
      const { data: staffData } = await staffQ;
      const staff = (staffData ?? []) as (StaffRow & { helper_id: string | null })[];
      const resIds = Array.from(new Set([
        ...rows.map((r) => r.reservation_id).filter(Boolean) as string[],
        ...staff.map((s) => s.reservation_id).filter(Boolean) as string[],
      ]));
      const eventNames = new Map<string, string>();
      if (resIds.length) {
        const { data: resData } = await supabase.from("reservations").select("id, event_name").in("id", resIds);
        for (const r of (resData ?? []) as any[]) eventNames.set(r.id, r.event_name);
      }
      return { rows, breaks, staff, eventNames };
    },
  });

  const users = useMemo(() => {
    const src = profiles.data ?? [];
    const helpers = helpersQ.data ?? [];
    if (!isAdmin) {
      return src.filter((p) => p.id === currentUserId)
        .map((p) => ({ id: p.id, name: p.full_name || p.email || "—", isHelper: false }));
    }
    if (selectedUser === "all") {
      const helperIdsWithHours = new Set(
        (list.data?.rows ?? []).filter((r) => r.helper_id).map((r) => r.helper_id as string),
      );
      const employees = src.map((p) => ({ id: p.id, name: p.full_name || p.email || "—", isHelper: false }));
      const helperRows = helpers
        .filter((h) => helperIdsWithHours.has(h.id))
        .map((h) => ({ id: h.id, name: `${h.name} (helper)`, isHelper: true }));
      if (category === "employees") return employees;
      if (category === "helpers") return helperRows;
      return [...employees, ...helperRows];
    }
    if (selectedUser.startsWith("helper:")) {
      const hid = selectedUser.slice(7);
      return helpers.filter((h) => h.id === hid).map((h) => ({ id: h.id, name: `${h.name} (helper)`, isHelper: true }));
    }
    return src.filter((p) => p.id === selectedUser)
      .map((p) => ({ id: p.id, name: p.full_name || p.email || "—", isHelper: false }));
  }, [profiles.data, helpersQ.data, list.data, isAdmin, selectedUser, category, currentUserId]);

  const summary = useMemo(() => {
    if (!list.data) return [];
    return computeSummary(users, list.data.rows, list.data.breaks, list.data.staff, from, to)
      .sort((a, b) => b.totalMin - a.totalMin);
  }, [list.data, users, from, to]);

  const totals = useMemo(() => {
    return summary.reduce((acc, r) => ({ manual: acc.manual + r.manualMin, event: acc.event + r.eventMin, total: acc.total + r.totalMin }), { manual: 0, event: 0, total: 0 });
  }, [summary]);

  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const toggleExpand = (id: string) => setExpanded((prev) => {
    const n = new Set(prev);
    if (n.has(id)) n.delete(id); else n.add(id);
    return n;
  });

  const saveTime = useMutation({
    mutationFn: async ({ id, field, value }: { id: string; field: "clock_in" | "clock_out"; value: string }) => {
      const iso = value ? new Date(value).toISOString() : null;
      const { error } = await (supabase.from as any)("attendance").update({ [field]: iso }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["attendance-list"] }); qc.invalidateQueries({ queryKey: ["attendance-open"] }); qc.invalidateQueries({ queryKey: ["attendance-day"] }); toast.success("Uložené"); },
    onError: (e: any) => toast.error(e.message),
  });

  const removeAttendance = useMutation({
    mutationFn: async (id: string) => {
      await (supabase.from as any)("attendance_breaks").delete().eq("attendance_id", id);
      const { error } = await (supabase.from as any)("attendance").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["attendance-list"] }); qc.invalidateQueries({ queryKey: ["attendance-open"] }); qc.invalidateQueries({ queryKey: ["attendance-day"] }); toast.success("Záznam odstránený"); },
    onError: (e: any) => toast.error(e.message),
  });

  const toLocal = (iso: string | null) => {
    if (!iso) return "";
    const d = new Date(iso);
    const p = (n: number) => n.toString().padStart(2, "0");
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
  };

  const exportCsv = () => {
    const lines = ["Zamestnanec;Dni;Bezna dochadzka;Na akciach;Spolu"];
    for (const r of summary) lines.push(`${r.name};${r.days};${fmtHM(r.manualMin)};${fmtHM(r.eventMin)};${fmtHM(r.totalMin)}`);
    const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `dochadzka_${format(from, "yyyy-MM-dd")}_${format(to, "yyyy-MM-dd")}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Card>
      <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between space-y-0">
        <CardTitle className="text-base">Súhrn odpracovaných hodín</CardTitle>
        <div className="flex flex-wrap items-center gap-2">
          <ManualEntryDialog
            isAdmin={canEditOthers}
            currentUserId={currentUserId}
            profiles={profiles.data ?? []}
            helpers={helpersQ.data ?? []}
          />
          <Button size="sm" variant="outline" onClick={exportCsv}><Download className="size-4 mr-1" />Export CSV</Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="grid grid-cols-1 sm:flex sm:flex-wrap sm:items-end gap-3">
          <div>
            <Label className="text-xs">Obdobie</Label>
            <Select value={range} onValueChange={(v) => setRange(v as Range)}>
              <SelectTrigger className="w-full sm:w-[160px]"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="day">Deň</SelectItem>
                <SelectItem value="week">Tento týždeň</SelectItem>
                <SelectItem value="month">Mesiac</SelectItem>
                <SelectItem value="custom">Vlastný rozsah</SelectItem>
              </SelectContent>
            </Select>
          </div>
          {range === "day" && (
            <div>
              <Label className="text-xs">Dátum</Label>
              <DateInput className="h-9" value={dayVal} onChange={(d) => d && setDayVal(d)} />
            </div>
          )}
          {range === "month" && (
            <div>
              <Label className="text-xs">Mesiac</Label>
              <MonthInput value={monthVal} onChange={setMonthVal} />
            </div>
          )}
          {range === "custom" && (
            <>
              <div>
                <Label className="text-xs">Od</Label>
                <DateInput className="h-9" value={customFrom} onChange={setCustomFrom} />
              </div>
              <div>
                <Label className="text-xs">Do</Label>
                <DateInput className="h-9" value={customTo} onChange={setCustomTo} />
              </div>
            </>
          )}
          {isAdmin && (
            <div>
              <Label className="text-xs">Kategória</Label>
              <Select value={category} onValueChange={(v) => { setCategory(v as any); setSelectedUser("all"); }}>
                <SelectTrigger className="w-full sm:w-[180px]"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Všetci</SelectItem>
                  <SelectItem value="employees">Zamestnanci</SelectItem>
                  <SelectItem value="helpers">Helperi</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}
          {isAdmin && (
            <div>
              <Label className="text-xs">Osoba</Label>
              <Select value={selectedUser} onValueChange={setSelectedUser}>
                <SelectTrigger className="w-full sm:w-[240px]"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Všetci</SelectItem>
                  {category !== "helpers" && (profiles.data ?? []).map((p) => (
                    <SelectItem key={p.id} value={p.id}>{p.full_name || p.email}</SelectItem>
                  ))}
                  {category !== "employees" && (helpersQ.data ?? []).map((h) => (
                    <SelectItem key={`helper-${h.id}`} value={`helper:${h.id}`}>{h.name} (helper)</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
          <div className="text-xs text-muted-foreground ml-auto">
            {format(from, "d.M.yyyy", { locale: sk })} – {format(to, "d.M.yyyy", { locale: sk })}
          </div>
        </div>

        <div className="rounded-md border overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-8"></TableHead>
                <TableHead>Zamestnanec</TableHead>
                <TableHead className="text-right">Dni</TableHead>
                <TableHead className="text-right">Bežná dochádzka</TableHead>
                <TableHead className="text-right">Na akciách</TableHead>
                <TableHead className="text-right">Spolu</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {summary.map((r) => {
                const isHelper = users.find((u) => u.id === r.userId)?.isHelper;
                const userRows = (list.data?.rows ?? []).filter((a) =>
                  isHelper ? a.helper_id === r.userId : a.user_id === r.userId,
                ).sort((a, b) => new Date(a.clock_in).getTime() - new Date(b.clock_in).getTime());
                const staffRowsForUser = (list.data?.staff ?? []).filter((s) =>
                  isHelper ? s.helper_id === r.userId : s.user_id === r.userId,
                );
                // Map: date (yyyy-mm-dd) -> Set of event names for that user
                const eventsByDay = new Map<string, Set<string>>();
                for (const s of staffRowsForUser) {
                  const key = format(new Date(s.actual_arrival!), "yyyy-MM-dd");
                  const name = list.data?.eventNames.get(s.reservation_id);
                  if (!name) continue;
                  if (!eventsByDay.has(key)) eventsByDay.set(key, new Set());
                  eventsByDay.get(key)!.add(name);
                }
                const isOpen = expanded.has(r.userId);
                return (
                  <Fragment key={r.userId}>
                    <TableRow className="cursor-pointer hover:bg-muted/40" onClick={() => toggleExpand(r.userId)}>
                      <TableCell>{isOpen ? <ChevronDown className="size-4" /> : <ChevronRight className="size-4" />}</TableCell>
                      <TableCell className="font-medium">{r.name}</TableCell>
                      <TableCell className="text-right">{r.days}</TableCell>
                      <TableCell className="text-right font-mono">{fmtHM(r.manualMin)}</TableCell>
                      <TableCell className="text-right font-mono">{fmtHM(r.eventMin)}</TableCell>
                      <TableCell className="text-right font-mono font-semibold">{fmtHM(r.totalMin)}</TableCell>
                    </TableRow>
                    {isOpen && (
                      <TableRow>
                        <TableCell colSpan={6} className="bg-muted/20 p-2 sm:p-3">
                          {userRows.length === 0 && (
                            <div className="text-xs text-muted-foreground">Žiadne pichnutia v tomto období.</div>
                          )}
                          <div className="space-y-2">
                            {userRows.map((a) => {
                              const dayKey = format(new Date(a.clock_in), "yyyy-MM-dd");
                              const eventsForDay = Array.from(eventsByDay.get(dayKey) ?? []);
                              const directEvent = a.reservation_id ? list.data?.eventNames.get(a.reservation_id) : null;
                              const eventLabels = directEvent ? [directEvent] : eventsForDay;
                              const worked = a.clock_out ? differenceInMinutes(new Date(a.clock_out), new Date(a.clock_in)) : null;
                              return (
                                <div key={a.id} className="rounded-md border bg-background p-2 grid gap-2 sm:grid-cols-[1fr_auto_auto_auto] sm:items-end">
                                  <div className="text-xs space-y-1">
                                    <div className="font-medium">
                                      {format(new Date(a.clock_in), "EEEE d.M.yyyy", { locale: sk })}
                                    </div>
                                    <div className="text-muted-foreground">
                                      Príchod o <b className="text-foreground">{fmtTime(a.clock_in)}</b>
                                      {" · "}
                                      Odchod o <b className="text-foreground">{a.clock_out ? fmtTime(a.clock_out) : "…"}</b>
                                      {worked != null && <span className="ml-2 font-mono">({fmtHM(worked)})</span>}
                                    </div>
                                    <div className="flex flex-wrap gap-1">
                                      {a.source === "helper_pin" && <Badge variant="outline" className="text-[10px]">PIN</Badge>}
                                      {a.source === "event" && <Badge variant="outline" className="text-[10px]">akcia</Badge>}
                                      {eventLabels.map((n) => (
                                        <Badge key={n} variant="secondary" className="text-[10px]">{n}</Badge>
                                      ))}
                                    </div>
                                  </div>
                                  <div>
                                    <Label className="text-[10px] text-muted-foreground">Príchod</Label>
                                    <ClockEdit className="w-full sm:w-[260px]" small initial={toLocal(a.clock_in)}
                                      disabled={!canEditOthers && a.user_id !== currentUserId}
                                      onSave={(v) => v && saveTime.mutate({ id: a.id, field: "clock_in", value: v })} />
                                  </div>
                                  <div>
                                    <Label className="text-[10px] text-muted-foreground">Odchod</Label>
                                    <ClockEdit className="w-full sm:w-[260px]" small initial={toLocal(a.clock_out)}
                                      disabled={!canEditOthers && a.user_id !== currentUserId}
                                      onSave={(v) => saveTime.mutate({ id: a.id, field: "clock_out", value: v })} />
                                  </div>
                                  {canEditOthers && (
                                    <AlertDialog>
                                      <AlertDialogTrigger asChild>
                                        <Button size="icon" variant="ghost" aria-label="Odstrániť"><Trash2 className="size-4" /></Button>
                                      </AlertDialogTrigger>
                                      <AlertDialogContent>
                                        <AlertDialogHeader>
                                          <AlertDialogTitle>Odstrániť záznam?</AlertDialogTitle>
                                          <AlertDialogDescription>
                                            Záznam z {format(new Date(a.clock_in), "d.M.yyyy HH:mm", { locale: sk })} bude natrvalo odstránený spolu s prestávkami.
                                          </AlertDialogDescription>
                                        </AlertDialogHeader>
                                        <AlertDialogFooter>
                                          <AlertDialogCancel>Zrušiť</AlertDialogCancel>
                                          <AlertDialogAction onClick={() => removeAttendance.mutate(a.id)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Odstrániť</AlertDialogAction>
                                        </AlertDialogFooter>
                                      </AlertDialogContent>
                                    </AlertDialog>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        </TableCell>
                      </TableRow>
                    )}
                  </Fragment>
                );
              })}
              {summary.length === 0 && (
                <TableRow><TableCell colSpan={6} className="text-center text-sm text-muted-foreground py-6">Žiadne záznamy v tomto období.</TableCell></TableRow>
              )}
              {summary.length > 1 && (
                <TableRow className="bg-muted/40">
                  <TableCell />
                  <TableCell className="font-semibold">Súčet</TableCell>
                  <TableCell />
                  <TableCell className="text-right font-mono">{fmtHM(totals.manual)}</TableCell>
                  <TableCell className="text-right font-mono">{fmtHM(totals.event)}</TableCell>
                  <TableCell className="text-right font-mono font-bold">{fmtHM(totals.total)}</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
        <p className="text-xs text-muted-foreground">
          Hodiny „na akciách“ pochádzajú z reálnej dochádzky pri rezerváciách (Personál). Ak sa čas prekrýva s bežnou dochádzkou, do stĺpca „Spolu“ sa započíta iba raz (zjednotenie intervalov).
        </p>
      </CardContent>
    </Card>
  );
}

function calcWorkMinutes(rows: Attendance[], breaks: Break[]): number {
  const breaksBy = new Map<string, Break[]>();
  for (const b of breaks) {
    const arr = breaksBy.get(b.attendance_id) ?? [];
    arr.push(b);
    breaksBy.set(b.attendance_id, arr);
  }
  const intervals: Interval[] = [];
  for (const r of rows) {
    const cin = new Date(r.clock_in).getTime();
    const cout = r.clock_out ? new Date(r.clock_out).getTime() : Date.now();
    if (cout <= cin) continue;
    const iv: Interval = { start: cin, end: cout };
    const holes = (breaksBy.get(r.id) ?? [])
      .filter((b) => b.break_end)
      .map((b) => ({ start: new Date(b.break_start).getTime(), end: new Date(b.break_end!).getTime() }))
      .filter((x) => x.end > x.start);
    intervals.push(...subtractIntervals(iv, holes));
  }
  return unionMinutes(intervals);
}

function DailyLog({ userId, isAdmin, canEditOthers }: { userId: string; isAdmin: boolean; canEditOthers: boolean }) {
  const qc = useQueryClient();
  const [date, setDate] = useState<string>(format(new Date(), "yyyy-MM-dd"));
  const [selectedPerson, setSelectedPerson] = useState<string>("all");
  const from = startOfDay(new Date(date));
  const to = endOfDay(new Date(date));

  const profilesQ = useQuery({
    queryKey: ["profiles-daily"],
    queryFn: async () => {
      const { data } = await supabase.from("profiles").select("id, full_name, email");
      return (data ?? []) as { id: string; full_name: string | null; email: string | null }[];
    },
  });

  const helpersQ = useQuery({
    queryKey: ["helpers-daily"],
    enabled: isAdmin,
    queryFn: async () => {
      const { data } = await (supabase.from as any)("helpers").select("id, name");
      return (data ?? []) as { id: string; name: string }[];
    },
  });

  const rows = useQuery({
    queryKey: ["attendance-day", userId, date, isAdmin],
    queryFn: async () => {
      let q: any = (supabase.from as any)("attendance").select("*")
        .gte("clock_in", from.toISOString()).lte("clock_in", to.toISOString())
        .order("clock_in");
      if (!isAdmin) q = q.eq("user_id", userId);
      const { data, error } = await q;
      if (error) throw error;
      return (data ?? []) as Attendance[];
    },
  });

  const breaks = useQuery({
    queryKey: ["attendance-day-breaks", rows.data?.map((r) => r.id).join(",") ?? "empty"],
    enabled: rows.isSuccess && (rows.data ?? []).length > 0,
    queryFn: async () => {
      const ids = rows.data!.map((r) => r.id);
      const { data, error } = await (supabase.from as any)("attendance_breaks").select("*").in("attendance_id", ids);
      if (error) throw error;
      return (data ?? []) as Break[];
    },
  });

  const saveTime = useMutation({
    mutationFn: async ({ id, field, value }: { id: string; field: "clock_in" | "clock_out"; value: string }) => {
      const iso = value ? new Date(value).toISOString() : null;
      const { error } = await (supabase.from as any)("attendance").update({ [field]: iso }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["attendance-day"] });
      qc.invalidateQueries({ queryKey: ["attendance-list"] });
      qc.invalidateQueries({ queryKey: ["attendance-open"] });
      toast.success("Uložené");
    },
    onError: (e: any) => toast.error(e.message),
  });

  const toLocal = (iso: string | null) => {
    if (!iso) return "";
    const d = new Date(iso);
    const p = (n: number) => n.toString().padStart(2, "0");
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
  };

  const profiles = profilesQ.data ?? [];
  const helpers = helpersQ.data ?? [];

  const personName = (key: string, isHelper?: boolean): string => {
    if (isHelper || key.startsWith("helper:")) {
      const hid = key.startsWith("helper:") ? key.slice(7) : key;
      const h = helpers.find((x) => x.id === hid);
      return h ? `${h.name} (helper)` : "Helper";
    }
    const p = profiles.find((x) => x.id === key);
    return p?.full_name || p?.email || "—";
  };

  const peopleOptions = useMemo(() => {
    const opts = [{ value: "all", label: "Všetci" }];
    if (isAdmin) {
      for (const p of profiles) opts.push({ value: p.id, label: p.full_name || p.email || "—" });
      for (const h of helpers) opts.push({ value: `helper:${h.id}`, label: `${h.name} (helper)` });
    }
    return opts;
  }, [profiles, helpers, isAdmin]);

  const filteredRows = useMemo(() => {
    if (!rows.data) return [];
    if (selectedPerson === "all") return rows.data;
    if (selectedPerson.startsWith("helper:")) {
      const hid = selectedPerson.slice(7);
      return rows.data.filter((r) => r.helper_id === hid);
    }
    return rows.data.filter((r) => r.user_id === selectedPerson);
  }, [rows.data, selectedPerson]);

  const filteredBreaks = useMemo(() => {
    const ids = new Set(filteredRows.map((r) => r.id));
    return (breaks.data ?? []).filter((b) => ids.has(b.attendance_id));
  }, [filteredRows, breaks.data]);

  const totalMinutes = useMemo(() => calcWorkMinutes(filteredRows, filteredBreaks), [filteredRows, filteredBreaks]);
  const uniquePersons = useMemo(() => new Set(filteredRows.map((r) => (r.helper_id ? `helper:${r.helper_id}` : r.user_id))).size, [filteredRows]);

  const perPersonTotals = useMemo(() => {
    if (selectedPerson !== "all") return [];
    const groups = new Map<string, { rows: Attendance[]; isHelper: boolean }>();
    for (const r of filteredRows) {
      const isHelper = !!r.helper_id;
      const key = isHelper ? `helper:${r.helper_id}` : r.user_id;
      if (!groups.has(key)) groups.set(key, { rows: [], isHelper });
      groups.get(key)!.rows.push(r);
    }
    return Array.from(groups.entries())
      .map(([key, { rows, isHelper }]) => {
        const relevantBreaks = (breaks.data ?? []).filter((b) => rows.some((r) => r.id === b.attendance_id));
        return {
          key,
          name: personName(key, isHelper),
          minutes: calcWorkMinutes(rows, relevantBreaks),
          rowCount: rows.length,
        };
      })
      .sort((a, b) => b.minutes - a.minutes);
  }, [filteredRows, breaks.data, selectedPerson]);

  const nameFor = (r: Attendance) => personName(r.helper_id ? `helper:${r.helper_id}` : r.user_id, !!r.helper_id);

  return (
    <Card>
      <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between space-y-0">
        <CardTitle className="text-base">Denný záznam</CardTitle>
        <DateInput className="h-9 w-full sm:w-[180px]" value={date} onChange={(d) => d && setDate(d)} />
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 sm:flex sm:flex-wrap sm:items-end gap-3">
          {isAdmin && (
            <div>
              <Label className="text-xs">Osoba</Label>
              <Select value={selectedPerson} onValueChange={setSelectedPerson}>
                <SelectTrigger className="w-full sm:w-[240px]"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {peopleOptions.map((o) => (
                    <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
          <div className="text-sm text-muted-foreground ml-auto">
            {format(new Date(date), "EEEE d.M.yyyy", { locale: sk })}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="rounded-md border p-3">
            <div className="text-xs text-muted-foreground uppercase tracking-wider">Odpracované</div>
            <div className="text-2xl font-bold font-mono">{fmtHM(totalMinutes)}</div>
          </div>
          <div className="rounded-md border p-3">
            <div className="text-xs text-muted-foreground uppercase tracking-wider">Záznamov</div>
            <div className="text-2xl font-bold">{filteredRows.length}</div>
          </div>
          <div className="rounded-md border p-3">
            <div className="text-xs text-muted-foreground uppercase tracking-wider">Osob</div>
            <div className="text-2xl font-bold">{uniquePersons}</div>
          </div>
        </div>

        {selectedPerson === "all" && perPersonTotals.length > 0 && (
          <div className="rounded-md border overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Osoba</TableHead>
                  <TableHead className="text-right">Záznamov</TableHead>
                  <TableHead className="text-right">Odpracované</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {perPersonTotals.map((p) => (
                  <TableRow key={p.key}>
                    <TableCell className="font-medium">{p.name}</TableCell>
                    <TableCell className="text-right">{p.rowCount}</TableCell>
                    <TableCell className="text-right font-mono">{fmtHM(p.minutes)}</TableCell>
                  </TableRow>
                ))}
                {perPersonTotals.length > 1 && (
                  <TableRow className="bg-muted/40">
                    <TableCell className="font-semibold">Spolu</TableCell>
                    <TableCell className="text-right font-semibold">
                      {perPersonTotals.reduce((a, b) => a + b.rowCount, 0)}
                    </TableCell>
                    <TableCell className="text-right font-mono font-bold">
                      {fmtHM(perPersonTotals.reduce((a, b) => a + b.minutes, 0))}
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        )}

        {rows.isLoading && <p className="text-sm text-muted-foreground">Načítavam…</p>}
        {rows.error && <p className="text-sm text-destructive">Chyba: {(rows.error as any).message}</p>}
        {!rows.isLoading && !rows.error && filteredRows.length === 0 && (
          <p className="text-sm text-muted-foreground">Žiadne záznamy v tento deň.</p>
        )}
        {filteredRows.map((r) => {
          const rowBreaks = (breaks.data ?? []).filter((b) => b.attendance_id === r.id);
          const worked = r.clock_out
            ? calcWorkMinutes([r], rowBreaks)
            : null;
          return (
            <div key={r.id} className="rounded-md border p-3 space-y-2">
              <div className="text-sm font-medium">{nameFor(r)}</div>
              <div className="grid gap-2 sm:grid-cols-3">
                <div>
                  <Label className="text-xs">Príchod</Label>
                  <ClockEdit initial={toLocal(r.clock_in)}
                    disabled={!canEditOthers && r.user_id !== userId}
                    onSave={(v) => v && saveTime.mutate({ id: r.id, field: "clock_in", value: v })} />
                </div>
                <div>
                  <Label className="text-xs">Odchod</Label>
                  <ClockEdit initial={toLocal(r.clock_out)}
                    disabled={!canEditOthers && r.user_id !== userId}
                    onSave={(v) => saveTime.mutate({ id: r.id, field: "clock_out", value: v })} />
                </div>
                <div className="text-xs flex flex-col justify-center">
                  <div className="text-muted-foreground uppercase tracking-wider">Odpracované (čisté)</div>
                  <div className="font-mono">{worked != null ? fmtHM(worked) : "otvorené"}</div>
                  {r.source === "event" && <Badge variant="outline" className="mt-1 w-fit">akcia</Badge>}
                  {r.source === "helper_pin" && <Badge variant="outline" className="mt-1 w-fit">PIN</Badge>}
                </div>
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}

function AttendancePage() {
  const { data: user } = useCurrentUser();
  const isAdmin = hasRole(user, "admin", "manager");
  // Meniť cudziu dochádzku (aj brigádnikov) je samostatné právo — manažér ho
  // má predvolene, dá sa mu však odobrať a prehľad mu pritom ostane.
  const { can } = usePermissions();
  const canEditOthers = can("attendance.edit_all");

  if (!user) return <div className="p-6">Načítavam…</div>;

  return (
    <>
    <AppHeader title="Dochádzka" backTo="/dashboard" />
    <div className="p-3 md:p-6 space-y-4 max-w-6xl mx-auto w-full">
      <div>
        <h1 className="text-xl md:text-2xl font-bold tracking-tight">Dochádzka</h1>
        <p className="text-sm text-muted-foreground">Pichnite si príchod, prestávky a odchod. Hodiny na akciách sa započítajú automaticky.</p>
      </div>

      <Tabs defaultValue="clock">
        <TabsList className="w-full grid grid-cols-3 sm:inline-flex sm:w-auto">
          <TabsTrigger value="clock" className="text-xs sm:text-sm">Dochádzka</TabsTrigger>
          <TabsTrigger value="summary" className="text-xs sm:text-sm">Súhrn</TabsTrigger>
          <TabsTrigger value="daily" className="text-xs sm:text-sm">Denný záznam</TabsTrigger>
        </TabsList>
        <TabsContent value="clock" className="mt-4">
          <div className="max-w-md mx-auto"><ClockPanel userId={user.id} /></div>
        </TabsContent>
        <TabsContent value="summary" className="mt-4">
          <SummarySection isAdmin={isAdmin} canEditOthers={canEditOthers} currentUserId={user.id} />
        </TabsContent>
        <TabsContent value="daily" className="mt-4">
          <DailyLog userId={user.id} isAdmin={isAdmin} canEditOthers={canEditOthers} />
        </TabsContent>
      </Tabs>
    </div>
    </>
  );
}

// silence unused imports (dead-code) — addDays reserved for future
void addDays;
/** Úprava príchodu/odchodu: ukladá sa až po dokončení výberu (ako predtým pri
 *  opustení poľa), nie pri každej zmene. */
function ClockEdit({ initial, onSave, className, small, disabled }: {
  initial: string;
  onSave: (v: string) => void;
  className?: string;
  small?: boolean;
  disabled?: boolean;
}) {
  const [v, setV] = useState(initial);
  useEffect(() => { setV(initial); }, [initial]);
  return (
    <DateTimeInput
      className={className}
      dateClassName={small ? "h-8 text-xs" : undefined}
      timeClassName={small ? "h-8 text-xs" : undefined}
      value={v}
      disabled={disabled}
      onChange={setV}
      onCommit={(nv) => { if (nv !== initial) onSave(nv); }}
    />
  );
}
