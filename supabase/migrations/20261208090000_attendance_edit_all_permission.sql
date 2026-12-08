-- Nové právo: meniť dochádzku ostatných (aj brigádnikov).
-- Samostatná migrácia — nová hodnota enumu sa nedá použiť v tej istej transakcii.
ALTER TYPE public.app_permission ADD VALUE IF NOT EXISTS 'attendance.edit_all';
