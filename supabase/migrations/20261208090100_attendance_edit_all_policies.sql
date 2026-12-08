-- Meniť cudziu dochádzku (aj brigádnikov) smie len ten, kto má právo
-- `attendance.edit_all`.
--
-- Doteraz stačila rola manažéra, takže odobraté práva sa neprejavili —
-- Ľuboš (manažér) mohol prepisovať príchody a odchody brigádnikov.
-- Manažér má nové právo predvolene (has_permission), dá sa mu však odobrať.
-- Čítanie sa nemení; vlastnú dochádzku si každý upravuje ako doteraz.
-- Brigádnici si pípajú cez server (service role), toho sa to netýka.

DROP POLICY IF EXISTS "attendance self insert" ON public.attendance;
DROP POLICY IF EXISTS "attendance self update" ON public.attendance;
DROP POLICY IF EXISTS "attendance admin delete" ON public.attendance;
DROP POLICY IF EXISTS "attendance_breaks write" ON public.attendance_breaks;

CREATE POLICY "attendance self insert" ON public.attendance
  FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid() OR public.has_permission(auth.uid(), 'attendance.edit_all'::app_permission));

CREATE POLICY "attendance self update" ON public.attendance
  FOR UPDATE TO authenticated
  USING (user_id = auth.uid() OR public.has_permission(auth.uid(), 'attendance.edit_all'::app_permission))
  WITH CHECK (user_id = auth.uid() OR public.has_permission(auth.uid(), 'attendance.edit_all'::app_permission));

CREATE POLICY "attendance admin delete" ON public.attendance
  FOR DELETE TO authenticated
  USING (public.has_permission(auth.uid(), 'attendance.edit_all'::app_permission));

CREATE POLICY "attendance_breaks write" ON public.attendance_breaks
  FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM public.attendance a WHERE a.id = attendance_id
    AND (a.user_id = auth.uid() OR public.has_permission(auth.uid(), 'attendance.edit_all'::app_permission))))
  WITH CHECK (EXISTS (SELECT 1 FROM public.attendance a WHERE a.id = attendance_id
    AND (a.user_id = auth.uid() OR public.has_permission(auth.uid(), 'attendance.edit_all'::app_permission))));
