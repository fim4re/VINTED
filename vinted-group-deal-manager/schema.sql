create table profiles(id uuid primary key references auth.users on delete cascade, name text not null, avatar text not null default '🙂');
create function max3() returns trigger language plpgsql as $$begin
 lock table profiles in exclusive mode;
 if (select count(*) from profiles)>=3 then raise exception '3 membres maximum'; end if; return new; end$$;
create trigger max3 before insert on profiles for each row execute function max3();
create table settings(id int primary key check(id=1), budget_mad numeric not null default 3500 check(budget_mad>=0), rate numeric check(rate>0));
insert into settings(id) values(1);
create table products(
 id uuid primary key default gen_random_uuid(), created_at timestamptz not null default now(),
 added_by uuid not null default auth.uid() references profiles,
 title text not null, brand text not null, category text not null, gender text not null,
 size text not null, condition text not null,
 price numeric(8,2) not null check(price>=0), delivery numeric(8,2) not null check(delivery>=0),
 fee numeric(8,2) not null default 0 check(fee>=0),
 total numeric(9,2) generated always as (price+delivery+fee) stored,
 url text check(url ~ '^https://'), photos text[] not null default '{}', seller text, notes text,
 state text not null default 'none' check(state in('none','purchased','received')),
 removed_reason text);
create table votes(product_id uuid references products on delete cascade, user_id uuid default auth.uid() references profiles,
 choice text not null check(choice in('yes','no','wait')), comment text, updated_at timestamptz not null default now(),
 primary key(product_id,user_id));
create function member() returns boolean language sql stable security definer set search_path=public as
 $$select exists(select 1 from profiles where id=auth.uid())$$;
create function lock_vote() returns trigger language plpgsql security definer set search_path=public as $$begin
 perform 1 from products where id=new.product_id and state='none' for update;
 if not found then raise exception 'Vote verrouillé : article acheté'; end if;
 new.updated_at=now(); return new; end$$;
create trigger lock_vote before insert or update on votes for each row execute function lock_vote();
create function check_buy() returns trigger language plpgsql security definer set search_path=public as $$begin
 if old.state='none' and new.state<>'none' and (new.removed_reason is not null or
   (select count(*) from votes where product_id=new.id and choice='yes')<3)
 then raise exception 'Achat impossible sans 3 validations'; end if;
 if old.state<>'none' and (new.state='none' or new.removed_reason is not null)
 then raise exception 'Article déjà acheté'; end if; return new; end$$;
create trigger check_buy before update on products for each row execute function check_buy();
alter table profiles enable row level security; alter table settings enable row level security;
alter table products enable row level security; alter table votes enable row level security;
create policy r on profiles for select to authenticated using(member());
create policy r on settings for select to authenticated using(member());
create policy u on settings for update to authenticated using(member());
create policy r on products for select to authenticated using(member());
create policy i on products for insert to authenticated with check(member() and added_by=auth.uid() and state='none' and removed_reason is null);
create policy u on products for update to authenticated using(member());
create policy d on products for delete to authenticated using(added_by=auth.uid() and state='none');
create policy r on votes for select to authenticated using(member());
create policy i on votes for insert to authenticated with check(member() and user_id=auth.uid());
create policy u on votes for update to authenticated using(user_id=auth.uid()) with check(user_id=auth.uid());
revoke update on products from authenticated, anon;
grant update(state,removed_reason) on products to authenticated;
insert into storage.buckets(id,name,public) values('photos','photos',true);
create policy up on storage.objects for insert to authenticated with check(bucket_id='photos' and public.member());
alter publication supabase_realtime add table products, votes, settings;
create policy u on profiles for update to authenticated using(id=auth.uid()) with check(id=auth.uid());
