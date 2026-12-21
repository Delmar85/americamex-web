-- AmericaMex Hub · Bucket Privado Cifrado para Documentos de Solicitudes (W-2, 1099, IDs, Actas)
-- Ejecutar UNA sola vez en Supabase -> SQL Editor -> New Query -> Run

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'intake-docs',
  'intake-docs',
  false,
  15728640,
  array['image/jpeg','image/png','image/webp','image/heic','image/heif','application/pdf']
)
on conflict (id) do update set
  public = false,
  file_size_limit = 15728640,
  allowed_mime_types = array['image/jpeg','image/png','image/webp','image/heic','image/heif','application/pdf'];

-- Escritura ciega (drop-box): el cliente puede SUBIR fotos a su carpeta AMX-*, pero NO puede ver ni listar nada
drop policy if exists "intake_docs_anon_insert" on storage.objects;
create policy "intake_docs_anon_insert"
on storage.objects for insert
to anon, authenticated
with check (
  bucket_id = 'intake-docs'
  and name like 'AMX-%/%'
);

-- Solo el equipo autenticado en AmericaMex Hub puede leer/descargar documentos
drop policy if exists "intake_docs_auth_select" on storage.objects;
create policy "intake_docs_auth_select"
on storage.objects for select
to authenticated
using (bucket_id = 'intake-docs');

-- Solo el equipo autenticado en AmericaMex Hub puede purgar/borrar documentos tras capturar
drop policy if exists "intake_docs_auth_delete" on storage.objects;
create policy "intake_docs_auth_delete"
on storage.objects for delete
to authenticated
using (bucket_id = 'intake-docs');
