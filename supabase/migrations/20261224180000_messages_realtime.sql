-- Sprint 3: messages appear live. Row-level security still decides who receives each one.
do $$ begin
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'messages') then
    alter publication supabase_realtime add table public.messages;
  end if;
end $$;
create index if not exists messages_app_author_idx on public.messages (application_id, author_id, created_at desc);
