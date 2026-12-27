begin;
create table if not exists public.kalmora_metrics(owner uuid primary key references auth.users(id) on delete cascade, records jsonb not null check(jsonb_typeof(records)='array'));
alter table public.kalmora_metrics enable row level security;
revoke all on public.kalmora_metrics from anon,public;
grant select,insert,update on public.kalmora_metrics to authenticated;
create policy own_kalmora_metrics on public.kalmora_metrics for all to authenticated using (auth.uid()=owner) with check(auth.uid()=owner);
insert into storage.buckets(id,name,public) values ('kalmora','kalmora',false);
create policy read_kalmora on storage.objects for select to authenticated using (bucket_id='kalmora' and (storage.foldername(name))[1]=auth.uid()::text);
commit;
