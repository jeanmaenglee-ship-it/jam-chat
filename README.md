# jam-chat
a chat app for two friends

## Connecting Supabase

1. In the Supabase SQL editor, run:

```sql
create table public.messages (
  id uuid primary key,
  sender text not null check (sender in ('Jean', 'Moses')),
  content text not null check (char_length(content) between 1 and 2000),
  created_at timestamptz not null default now()
);

alter table public.messages enable row level security;
create policy "read messages" on public.messages for select using (true);
create policy "send messages" on public.messages for insert with check (true);

alter publication supabase_realtime add table public.messages;
```

2. Put your project URL and anon key at the top of `app.js`.
