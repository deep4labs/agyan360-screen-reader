-- Free-book readership statistics. Run only after owner approves activation.
-- Public REST callers may insert only the specified columns. Counts are estimates
-- and can be inflated by automated requests; never treat them as audited readership.
create table public.reader_stats (
  id bigint generated always as identity primary key,
  visitor uuid not null,
  event text not null check (event in ('open','play_ch1','play_ch2','play_ch3')),
  created_at timestamptz not null default now()
);
alter table public.reader_stats enable row level security;
revoke all on table public.reader_stats from public, anon, authenticated;
grant insert (visitor,event) on public.reader_stats to anon;
create policy "add only" on public.reader_stats for insert to anon with check (true);
-- Owner-only daily report (approximate consenting browsers, not individual people):
-- select (created_at at time zone 'Asia/Kolkata')::date as din,
--        event,count(*) as total,count(distinct visitor) as browsers
-- from public.reader_stats group by 1,2 order by 1 desc,2;
