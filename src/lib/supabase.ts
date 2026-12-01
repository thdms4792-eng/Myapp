import { createClient } from '@supabase/supabase-js';

export const SUPABASE_URL = 'https://ttmtxtogtirzqcsrbuep.supabase.co';
export const SUPABASE_ANON_KEY = 'sb_publishable_IjxMACyTIy9zruKX5sqS2g_glQQsVNh';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
  realtime: {
    params: {
      eventsPerSecond: 10,
    },
  },
});

export const INHA_MARKET_SCHEMA_SQL = `-- 인하공전 마켓 (InhaTC Market) Supabase 테이블 및 실시간 연동 스키마
create table if not exists public.student_profiles (
  id text primary key,
  email text not null,
  nickname text not null,
  department text not null,
  student_year text not null,
  avatar_url text,
  is_verified boolean default true,
  is_student_id_verified boolean default true,
  manner_gpa numeric(3,2) default 4.45,
  manner_grade text default 'A+',
  total_trades integer default 0,
  created_at timestamptz default now()
);

create table if not exists public.products (
  id text primary key,
  seller_id text not null,
  seller_name text not null,
  seller_department text not null,
  seller_year text not null,
  seller_gpa numeric(3,2) default 4.45,
  seller_grade text default 'A+',
  seller_avatar text,
  title text not null,
  description text not null,
  category text not null,
  department_tag text not null,
  price integer not null,
  original_price integer,
  discount_percent integer,
  is_time_deal boolean default false,
  time_deal_minutes_left integer,
  allow_price_offer boolean default true,
  condition_label text default '상태: 최상',
  image_urls jsonb default '[]'::jsonb,
  preferred_zone_ids jsonb default '["building7"]'::jsonb,
  preferred_time_slots jsonb default '[]'::jsonb,
  likes_count integer default 0,
  chats_count integer default 0,
  status text default 'selling',
  created_at timestamptz default now()
);

create table if not exists public.chat_rooms (
  id text primary key,
  product_id text not null,
  product_title text not null,
  product_price integer not null,
  product_image text,
  product_status text default 'selling',
  partner_id text not null,
  partner_name text not null,
  partner_department text not null,
  partner_year text not null,
  partner_avatar text,
  last_message text,
  preferred_zone_id text default 'building7',
  created_at timestamptz default now()
);

create table if not exists public.chat_messages (
  id text primary key,
  room_id text not null,
  sender_id text not null,
  sender_name text not null,
  sender_department text,
  content text not null,
  message_type text default 'text',
  proposal jsonb,
  is_read boolean default true,
  created_at timestamptz default now()
);

create table if not exists public.meetup_reservations (
  id text primary key,
  room_id text not null,
  product_id text not null,
  time_slot_label text not null,
  zone_id text not null,
  zone_detail text not null,
  deposit_amount integer default 3000,
  status text default 'confirmed',
  checkin_code text,
  created_at timestamptz default now()
);

create table if not exists public.wishlists (
  id text primary key,
  student_id text not null,
  product_id text not null,
  created_at timestamptz default now()
);

alter publication supabase_realtime add table public.products;
alter publication supabase_realtime add table public.chat_messages;
alter publication supabase_realtime add table public.meetup_reservations;`;
