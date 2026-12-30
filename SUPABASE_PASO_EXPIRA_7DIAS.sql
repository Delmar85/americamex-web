-- AmericaMex Hub · Extender auto-borrado de datos sensibles de 48 horas -> 7 días (168 h)
-- Ideal para horario Lun-Jue + fines de semana y temporada alta (sigue borrándose al instante al dar "Ya capturé")
-- Ejecutar UNA sola vez en Supabase (AmericaMex-CRM-v3) -> SQL Editor -> New Query -> Run

-- 1. Nuevo default de 7 días en la tabla intake_envios
alter table public.intake_envios
  alter column expira set default (now() + interval '7 days');

-- 2. Trigger antes de insertar: asegura 7 días incluso si la Edge Function "intake" manda 48 horas
create or replace function public.intake_forzar_7_dias()
returns trigger
language plpgsql
as $$
begin
  new.expira := greatest(coalesce(new.expira, now()), now() + interval '7 days');
  return new;
end;
$$;

drop trigger if exists trg_intake_7_dias on public.intake_envios;
create trigger trg_intake_7_dias
before insert on public.intake_envios
for each row
execute function public.intake_forzar_7_dias();

-- 3. Extender a 7 días cualquier solicitud activa que todavía tenga datos cifrados hoy
update public.intake_envios
set expira = greatest(expira, coalesce(creado, now()) + interval '7 days')
where estado = 'nuevo'
  and datos_cifrados is not null;
