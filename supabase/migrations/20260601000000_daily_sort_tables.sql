create table if not exists public.puzzles (
  date date primary key,
  words text[] not null,
  categories jsonb not null,
  created_at timestamptz not null default now(),
  constraint puzzles_words_count check (cardinality(words) = 16),
  constraint puzzles_categories_shape check (
    jsonb_typeof(categories) = 'array'
    and jsonb_array_length(categories) = 4
  )
);

create table if not exists public.userprogress (
  userid uuid not null references auth.users(id) on delete cascade,
  puzzledate date not null references public.puzzles(date) on delete cascade,
  solvedat timestamptz not null default now(),
  primary key (userid, puzzledate)
);

alter table public.puzzles enable row level security;
alter table public.userprogress enable row level security;

drop policy if exists "Puzzles are readable" on public.puzzles;
create policy "Puzzles are readable"
  on public.puzzles
  for select
  using (true);

drop policy if exists "Users can read own progress" on public.userprogress;
create policy "Users can read own progress"
  on public.userprogress
  for select
  using (auth.uid() = userid);

drop policy if exists "Users can insert own progress" on public.userprogress;
create policy "Users can insert own progress"
  on public.userprogress
  for insert
  with check (auth.uid() = userid);

drop policy if exists "Users can update own progress" on public.userprogress;
create policy "Users can update own progress"
  on public.userprogress
  for update
  using (auth.uid() = userid)
  with check (auth.uid() = userid);

create index if not exists userprogress_puzzledate_idx
  on public.userprogress (puzzledate);
