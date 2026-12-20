-- 오이마켓 초기 구조. docs/04-데이터-구조-설계서.md 를 그대로 옮김
CREATE EXTENSION IF NOT EXISTS citext;
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- ───────── 회원 ─────────
CREATE TABLE workplaces (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name text NOT NULL UNIQUE,
  sort int NOT NULL DEFAULT 0,
  active boolean NOT NULL DEFAULT true
);

CREATE TABLE users (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  email citext UNIQUE,
  email_hash text NOT NULL,
  password_hash text,
  real_name text,
  nickname citext NOT NULL UNIQUE,
  workplace_id bigint REFERENCES workplaces(id),
  department text,
  avatar_path text,
  role text NOT NULL DEFAULT 'member' CHECK (role IN ('member','admin')),
  is_founder boolean NOT NULL DEFAULT false,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active','banned','withdrawn')),
  points_net int NOT NULL DEFAULT 0,
  points_earned int NOT NULL DEFAULT 0,
  grade smallint NOT NULL DEFAULT 0 CHECK (grade BETWEEN 0 AND 5),
  give_count int NOT NULL DEFAULT 0,
  receive_count int NOT NULL DEFAULT 0,
  thanks_count int NOT NULL DEFAULT 0,
  kept_count int NOT NULL DEFAULT 0,
  agreed_count int NOT NULL DEFAULT 0,
  frame_code text NOT NULL DEFAULT 'basic',
  title_code text,
  rank_hidden boolean NOT NULL DEFAULT false,
  notify_push boolean NOT NULL DEFAULT true,
  notify_mail boolean NOT NULL DEFAULT true,
  verified_at timestamptz,
  withdrawn_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX users_email_hash_idx ON users (email_hash);

CREATE TABLE email_verifications (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  email citext NOT NULL,
  purpose text NOT NULL CHECK (purpose IN ('signup','reset','reverify')),
  code_hash text NOT NULL,
  expires_at timestamptz NOT NULL,
  attempts smallint NOT NULL DEFAULT 0,
  locked_until timestamptz,
  consumed_at timestamptz,
  -- 인증 뒤 가입 완료까지 쓰는 일회용 값(30분)
  token_hash text UNIQUE,
  token_expires_at timestamptz,
  token_used_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX email_verifications_email_idx ON email_verifications (email, created_at DESC);

CREATE TABLE consents (
  user_id bigint NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  kind text NOT NULL CHECK (kind IN ('rules','privacy','disclosure','news')),
  version text NOT NULL,
  agreed_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, kind, version)
);

CREATE TABLE sessions (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id bigint NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash text NOT NULL UNIQUE,
  expires_at timestamptz NOT NULL,
  user_agent text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX sessions_user_idx ON sessions (user_id);

CREATE TABLE push_subscriptions (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id bigint NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  endpoint text NOT NULL UNIQUE,
  p256dh text NOT NULL,
  auth text NOT NULL,
  failed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- ───────── 글 ─────────
CREATE TABLE categories (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name text NOT NULL UNIQUE,
  caution text,
  sort int NOT NULL DEFAULT 0,
  active boolean NOT NULL DEFAULT true
);

CREATE TABLE posts (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  code text NOT NULL UNIQUE,
  author_id bigint NOT NULL REFERENCES users(id),
  title text,
  category_id bigint REFERENCES categories(id),
  condition text CHECK (condition IN ('new','like_new','used','flawed')),
  flaw_note text,
  size text CHECK (size IN ('small','medium','large')),
  quantity int NOT NULL DEFAULT 1 CHECK (quantity >= 1),
  per_person_limit int NOT NULL DEFAULT 1 CHECK (per_person_limit >= 1),
  remaining int NOT NULL DEFAULT 1,
  description text,
  method text CHECK (method IN ('draw','nth','guess','quiz','mission','first')),
  method_config jsonb NOT NULL DEFAULT '{}',
  apply_deadline timestamptz,
  round int NOT NULL DEFAULT 1,
  place_text text,
  method_negotiable boolean NOT NULL DEFAULT true,
  time_negotiable boolean NOT NULL DEFAULT true,
  place_negotiable boolean NOT NULL DEFAULT true,
  fee_payer text NOT NULL DEFAULT 'receiver' CHECK (fee_payer IN ('receiver','giver')),
  fee_estimate int,
  status text NOT NULL DEFAULT 'draft'
    CHECK (status IN ('draft','open','selecting','reserved','done','expired','cancelled')),
  published_at timestamptz,
  expires_at timestamptz,
  closed_at timestamptz,
  close_reason text,
  hidden_at timestamptz,
  hidden_by bigint REFERENCES users(id),
  last_activity_at timestamptz NOT NULL DEFAULT now(),
  deleted_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (remaining BETWEEN 0 AND quantity),
  CHECK (status = 'draft' OR method = 'first' OR apply_deadline IS NOT NULL),
  CHECK (status = 'draft' OR condition <> 'flawed' OR flaw_note IS NOT NULL),
  CHECK (status = 'draft' OR (title IS NOT NULL AND category_id IS NOT NULL
         AND condition IS NOT NULL AND size IS NOT NULL AND method IS NOT NULL))
);
CREATE INDEX posts_feed_idx ON posts (status, published_at DESC) WHERE hidden_at IS NULL;
CREATE INDEX posts_category_idx ON posts (category_id, published_at DESC);
CREATE INDEX posts_deadline_idx ON posts (apply_deadline) WHERE status = 'open';
CREATE INDEX posts_expires_idx ON posts (expires_at) WHERE status = 'open';
CREATE INDEX posts_author_idx ON posts (author_id, status);
CREATE INDEX posts_title_trgm ON posts USING gin (title gin_trgm_ops);
CREATE INDEX posts_desc_trgm ON posts USING gin (description gin_trgm_ops);

CREATE TABLE post_secrets (
  post_id bigint PRIMARY KEY REFERENCES posts(id) ON DELETE CASCADE,
  secret_number int,
  quiz_answer smallint,
  revealed_at timestamptz
);

CREATE TABLE post_photos (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  post_id bigint REFERENCES posts(id) ON DELETE CASCADE,
  uploader_id bigint NOT NULL REFERENCES users(id),
  sort smallint NOT NULL DEFAULT 0,
  original_path text NOT NULL,
  thumb_path text NOT NULL,
  width int,
  height int,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX post_photos_post_idx ON post_photos (post_id, sort);

CREATE TABLE post_receive_options (
  post_id bigint NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  kind text NOT NULL CHECK (kind IN ('direct','dropoff','cvs','parcel')),
  PRIMARY KEY (post_id, kind)
);

CREATE TABLE post_time_slots (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  post_id bigint NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  label text NOT NULL,
  sort smallint NOT NULL DEFAULT 0
);
CREATE INDEX post_time_slots_post_idx ON post_time_slots (post_id, sort);

CREATE TABLE favorites (
  user_id bigint NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  post_id bigint NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, post_id)
);

CREATE TABLE category_subscriptions (
  user_id bigint NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  category_id bigint NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
  PRIMARY KEY (user_id, category_id)
);

CREATE TABLE comments (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  post_id bigint NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  author_id bigint NOT NULL REFERENCES users(id),
  parent_id bigint REFERENCES comments(id),
  body text NOT NULL CHECK (char_length(body) <= 300),
  hidden_at timestamptz,
  deleted_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX comments_post_idx ON comments (post_id, id);

CREATE TABLE banned_words (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  word text NOT NULL UNIQUE,
  note text
);

-- ───────── 신청·선정 ─────────
CREATE TABLE applications (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  post_id bigint NOT NULL REFERENCES posts(id),
  round int NOT NULL,
  applicant_id bigint NOT NULL REFERENCES users(id),
  seq int NOT NULL,
  receive_kind text NOT NULL CHECK (receive_kind IN ('direct','dropoff','cvs','parcel')),
  time_slot_id bigint REFERENCES post_time_slots(id) ON DELETE SET NULL,
  is_alt boolean NOT NULL DEFAULT false,
  alt_note text,
  quantity int NOT NULL DEFAULT 1 CHECK (quantity >= 1),
  message text,
  guess_number int,
  quiz_choice smallint,
  mission_answer text,
  pledged_at timestamptz NOT NULL,
  status text NOT NULL DEFAULT 'applied' CHECK (status IN
    ('applied','standby','selected','accepted','agreed','handed',
     'done','rejected','cancelled','no_deal','no_show')),
  standby_rank smallint,
  appointment_id bigint,
  selected_at timestamptz,
  accepted_at timestamptz,
  agreed_at timestamptz,
  giver_done_at timestamptz,
  receiver_done_at timestamptz,
  auto_done boolean NOT NULL DEFAULT false,
  ended_at timestamptz,
  end_reason text,
  last_activity_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (post_id, round, seq),
  UNIQUE (post_id, round, applicant_id)
);
CREATE INDEX applications_applicant_idx ON applications (applicant_id, status);
CREATE INDEX applications_post_idx ON applications (post_id, round, status);
CREATE INDEX applications_idle_idx ON applications (last_activity_at)
  WHERE status IN ('applied','standby','selected','accepted','agreed','handed');

CREATE TABLE selection_runs (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  post_id bigint NOT NULL REFERENCES posts(id),
  round int NOT NULL,
  method text NOT NULL,
  trigger text NOT NULL CHECK (trigger IN ('deadline','giver_pick','auto_switch','first_come')),
  seed text,
  pool jsonb NOT NULL DEFAULT '[]',
  result jsonb NOT NULL DEFAULT '{}',
  run_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (post_id, round)
);

-- ───────── 약속·전달 ─────────
CREATE TABLE appointments (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  application_id bigint NOT NULL REFERENCES applications(id) ON DELETE CASCADE,
  proposer_id bigint REFERENCES users(id),
  receive_kind text NOT NULL CHECK (receive_kind IN ('direct','dropoff','cvs','parcel')),
  meet_at timestamptz,
  place_text text,
  fee_payer text CHECK (fee_payer IN ('receiver','giver')),
  note text,
  status text NOT NULL DEFAULT 'proposed'
    CHECK (status IN ('draft','proposed','accepted','superseded','declined')),
  is_change boolean NOT NULL DEFAULT false,
  responded_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX appointments_app_idx ON appointments (application_id, status);
ALTER TABLE applications
  ADD CONSTRAINT applications_appointment_fk FOREIGN KEY (appointment_id) REFERENCES appointments(id);

CREATE TABLE deliveries (
  application_id bigint PRIMARY KEY REFERENCES applications(id) ON DELETE CASCADE,
  dropoff_photo_path text,
  carrier text,
  tracking_no text,
  shipped_at timestamptz,
  returned_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE shipping_infos (
  application_id bigint PRIMARY KEY REFERENCES applications(id) ON DELETE CASCADE,
  kind text NOT NULL CHECK (kind IN ('cvs','parcel')),
  payload_enc bytea NOT NULL,
  consented_at timestamptz NOT NULL,
  purge_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX shipping_infos_purge_idx ON shipping_infos (purge_at);

-- ───────── 대화·알림 ─────────
CREATE TABLE chat_rooms (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  application_id bigint NOT NULL UNIQUE REFERENCES applications(id) ON DELETE CASCADE,
  giver_id bigint NOT NULL REFERENCES users(id),
  receiver_id bigint NOT NULL REFERENCES users(id),
  giver_read_id bigint NOT NULL DEFAULT 0,
  receiver_read_id bigint NOT NULL DEFAULT 0,
  purge_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX chat_rooms_giver_idx ON chat_rooms (giver_id);
CREATE INDEX chat_rooms_receiver_idx ON chat_rooms (receiver_id);

CREATE TABLE chat_messages (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  room_id bigint NOT NULL REFERENCES chat_rooms(id) ON DELETE CASCADE,
  sender_id bigint REFERENCES users(id),
  kind text NOT NULL DEFAULT 'text' CHECK (kind IN ('text','photo','system','appointment')),
  body text,
  photo_path text,
  appointment_id bigint REFERENCES appointments(id) ON DELETE SET NULL,
  contact_warned boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX chat_messages_room_idx ON chat_messages (room_id, id);

CREATE TABLE notifications (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id bigint NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  kind text NOT NULL,
  title text NOT NULL,
  body text,
  target_type text,
  target_id text,
  read_at timestamptz,
  pushed_at timestamptz,
  mailed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX notifications_user_idx ON notifications (user_id, read_at, created_at DESC);

-- ───────── 신뢰·제재 ─────────
CREATE TABLE thanks (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  application_id bigint NOT NULL UNIQUE REFERENCES applications(id),
  from_user_id bigint NOT NULL REFERENCES users(id),
  to_user_id bigint NOT NULL REFERENCES users(id),
  body text NOT NULL,
  compliments text[] NOT NULL DEFAULT '{}',
  hidden_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX thanks_to_idx ON thanks (to_user_id, created_at DESC);

CREATE TABLE no_show_claims (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  application_id bigint NOT NULL REFERENCES applications(id),
  claimant_id bigint NOT NULL REFERENCES users(id),
  accused_id bigint NOT NULL REFERENCES users(id),
  accused_role text NOT NULL CHECK (accused_role IN ('giver','receiver')),
  explain_due_at timestamptz NOT NULL,
  explanation text,
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open','explained','settled','confirmed')),
  decided_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX no_show_claims_due_idx ON no_show_claims (explain_due_at) WHERE status = 'open';

CREATE TABLE strikes (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id bigint REFERENCES users(id),
  email_hash text NOT NULL,
  role text NOT NULL CHECK (role IN ('giver','receiver')),
  claim_id bigint REFERENCES no_show_claims(id),
  confirmed_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL,
  voided_at timestamptz,
  voided_by bigint REFERENCES users(id)
);
CREATE INDEX strikes_user_idx ON strikes (user_id, expires_at);
CREATE INDEX strikes_hash_idx ON strikes (email_hash);

CREATE TABLE restrictions (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id bigint NOT NULL REFERENCES users(id),
  kind text NOT NULL CHECK (kind IN ('apply','post','ban')),
  source_type text NOT NULL CHECK (source_type IN ('strike','report')),
  source_id bigint,
  starts_at timestamptz NOT NULL DEFAULT now(),
  ends_at timestamptz,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('pending','active','lifted')),
  decided_by bigint REFERENCES users(id),
  note text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX restrictions_active_idx ON restrictions (user_id, kind, ends_at) WHERE status = 'active';

CREATE TABLE reports (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  reporter_id bigint NOT NULL REFERENCES users(id),
  target_type text NOT NULL CHECK (target_type IN ('post','comment','user','thanks')),
  target_id bigint NOT NULL,
  reason text NOT NULL CHECK (reason IN ('banned_item','payment','false_info','abuse','other')),
  body text,
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open','asking','resolved')),
  handler_id bigint REFERENCES users(id),
  action text CHECK (action IN ('none','hide','warn','restrict','ban')),
  action_note text,
  resolved_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (reporter_id, target_type, target_id)
);
CREATE INDEX reports_status_idx ON reports (status, created_at);

CREATE TABLE appeals (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id bigint NOT NULL REFERENCES users(id),
  subject_type text NOT NULL CHECK (subject_type IN ('strike','report')),
  subject_id bigint NOT NULL,
  body text NOT NULL,
  reviewer_id bigint REFERENCES users(id),
  result text NOT NULL DEFAULT 'pending' CHECK (result IN ('pending','upheld','overturned')),
  decided_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (subject_type, subject_id)
);

CREATE TABLE admin_logs (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  admin_id bigint NOT NULL REFERENCES users(id),
  action text NOT NULL,
  target_type text,
  target_id text,
  detail jsonb NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now()
);

-- ───────── 포인트·랭킹 ─────────
CREATE TABLE point_ledger (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id bigint NOT NULL REFERENCES users(id),
  delta int NOT NULL,
  reason text NOT NULL CHECK (reason IN
    ('give_done','first_give','cross_site','thanks_received','thanks_written',
     'receive_done','no_show','revoke')),
  application_id bigint REFERENCES applications(id),
  counterpart_id bigint REFERENCES users(id),
  month date NOT NULL,
  reverses_id bigint REFERENCES point_ledger(id),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX point_ledger_once_idx ON point_ledger (user_id, reason, application_id)
  WHERE reason <> 'revoke';
CREATE INDEX point_ledger_month_idx ON point_ledger (month, user_id);
CREATE INDEX point_ledger_pair_idx ON point_ledger (user_id, counterpart_id, month)
  WHERE reason = 'give_done';

CREATE TABLE monthly_rankings (
  month date NOT NULL,
  user_id bigint NOT NULL REFERENCES users(id),
  points int NOT NULL,
  rank int NOT NULL,
  PRIMARY KEY (month, user_id)
);

CREATE TABLE workplace_rankings (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  month date NOT NULL,
  workplace_id bigint REFERENCES workplaces(id),
  members int NOT NULL,
  points int NOT NULL,
  average numeric(8,2) NOT NULL,
  rank int NOT NULL
);
CREATE UNIQUE INDEX workplace_rankings_once_idx
  ON workplace_rankings (month, COALESCE(workplace_id, 0));

CREATE TABLE user_badges (
  user_id bigint NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  badge_code text NOT NULL,
  earned_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, badge_code)
);

-- ───────── 운영 ─────────
CREATE TABLE settings (
  key text PRIMARY KEY,
  value jsonb NOT NULL
);

CREATE TABLE notices (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  author_id bigint NOT NULL REFERENCES users(id),
  title text NOT NULL,
  body text NOT NULL,
  pinned boolean NOT NULL DEFAULT false,
  published_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
