-- Chat no provedor parceiro (10/12/2026).
--
-- 1. Imagens geradas no chat: bucket privado, uma pasta por conta (<user_id>/<conversa>/<id>.webp).
--    Só a função de chat grava (service role); cada conta lê e apaga só o que é seu.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('imagens-geradas', 'imagens-geradas', false, 5242880, array['image/webp'])
on conflict (id) do update
  set public = false,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "imagens-geradas: dono le" on storage.objects;
create policy "imagens-geradas: dono le" on storage.objects
  for select to authenticated
  using (bucket_id = 'imagens-geradas' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "imagens-geradas: dono apaga" on storage.objects;
create policy "imagens-geradas: dono apaga" on storage.objects
  for delete to authenticated
  using (bucket_id = 'imagens-geradas' and (storage.foldername(name))[1] = auth.uid()::text);

-- 2. Respostas desde 01/12/2026 guardaram o id técnico do modelo do parceiro, e o histórico do chat o mostra ao
--    navegador. A função passou a gravar só ids públicos; as linhas antigas ficam com o padrão, "trustio".
update public.messages
   set model = 'trustio'
 where role = 'assistant'
   and created_at >= '2026-12-01'
   and model is not null
   and model not like 'trustio%';
