-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Profiles (extends Supabase auth.users)
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  email text not null,
  display_name text not null,
  is_admin boolean default false not null,
  created_at timestamptz default now() not null
);
alter table public.profiles enable row level security;

create policy "Users can view own profile" on public.profiles
  for select using (auth.uid() = id);
create policy "Admins can view all profiles" on public.profiles
  for select using (
    exists (select 1 from public.profiles where id = auth.uid() and is_admin = true)
  );
create policy "Users can update own profile" on public.profiles
  for update using (auth.uid() = id);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, display_name)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'display_name', split_part(new.email, '@', 1)));
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Events
create table public.events (
  id uuid default uuid_generate_v4() primary key,
  name text not null,
  slug text not null unique,
  description text,
  date timestamptz not null,
  end_date timestamptz,
  is_public boolean default false not null,
  vimeo_id text,
  vimeo_chat_url text,
  brand_primary_color text default '#1a1a2e' not null,
  brand_accent_color text default '#e94560' not null,
  brand_text_color text default '#ffffff' not null,
  brand_bg_color text default '#16213e' not null,
  logo_url text,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);
alter table public.events enable row level security;

create policy "Public events are viewable by all" on public.events
  for select using (is_public = true);
create policy "Event access users can view event" on public.events
  for select using (
    exists (select 1 from public.event_access where event_id = events.id and user_id = auth.uid())
  );
create policy "Admins can do everything with events" on public.events
  using (
    exists (select 1 from public.profiles where id = auth.uid() and is_admin = true)
  );

-- Event access (which users can attend which events)
create table public.event_access (
  id uuid default uuid_generate_v4() primary key,
  event_id uuid references public.events on delete cascade not null,
  user_id uuid references public.profiles on delete cascade not null,
  created_at timestamptz default now() not null,
  unique(event_id, user_id)
);
alter table public.event_access enable row level security;

create policy "Users can view own event access" on public.event_access
  for select using (auth.uid() = user_id);
create policy "Admins can manage event access" on public.event_access
  using (
    exists (select 1 from public.profiles where id = auth.uid() and is_admin = true)
  );

-- Agenda items
create table public.agenda_items (
  id uuid default uuid_generate_v4() primary key,
  event_id uuid references public.events on delete cascade not null,
  start_time text not null,
  end_time text,
  title text not null,
  speaker text,
  description text,
  sort_order integer default 0 not null,
  created_at timestamptz default now() not null
);
alter table public.agenda_items enable row level security;

create policy "Agenda viewable if event accessible" on public.agenda_items
  for select using (
    exists (
      select 1 from public.events e
      where e.id = agenda_items.event_id
      and (e.is_public = true or exists (
        select 1 from public.event_access ea where ea.event_id = e.id and ea.user_id = auth.uid()
      ))
    )
  );
create policy "Admins can manage agenda" on public.agenda_items
  using (
    exists (select 1 from public.profiles where id = auth.uid() and is_admin = true)
  );

-- Chat messages
create table public.chat_messages (
  id uuid default uuid_generate_v4() primary key,
  event_id uuid references public.events on delete cascade not null,
  user_id uuid references auth.users on delete set null,
  display_name text not null,
  content text not null,
  created_at timestamptz default now() not null
);
alter table public.chat_messages enable row level security;

create policy "Chat viewable if event accessible" on public.chat_messages
  for select using (
    exists (
      select 1 from public.events e
      where e.id = chat_messages.event_id
      and (e.is_public = true or exists (
        select 1 from public.event_access ea where ea.event_id = e.id and ea.user_id = auth.uid()
      ))
    )
  );
create policy "Authenticated users can send chat" on public.chat_messages
  for insert with check (auth.uid() is not null and auth.uid() = user_id);

-- Questions (Q&A)
create table public.questions (
  id uuid default uuid_generate_v4() primary key,
  event_id uuid references public.events on delete cascade not null,
  user_id uuid references auth.users on delete set null,
  display_name text not null,
  content text not null,
  answer text,
  is_answered boolean default false not null,
  is_visible boolean default true not null,
  created_at timestamptz default now() not null
);
alter table public.questions enable row level security;

create policy "Visible questions viewable if event accessible" on public.questions
  for select using (
    is_visible = true and exists (
      select 1 from public.events e
      where e.id = questions.event_id
      and (e.is_public = true or exists (
        select 1 from public.event_access ea where ea.event_id = e.id and ea.user_id = auth.uid()
      ))
    )
  );
create policy "Own questions always viewable" on public.questions
  for select using (auth.uid() = user_id);
create policy "Authenticated users can submit questions" on public.questions
  for insert with check (auth.uid() is not null and auth.uid() = user_id);
create policy "Admins can manage all questions" on public.questions
  using (
    exists (select 1 from public.profiles where id = auth.uid() and is_admin = true)
  );

-- Enable realtime for chat and questions
alter publication supabase_realtime add table public.chat_messages;
alter publication supabase_realtime add table public.questions;
