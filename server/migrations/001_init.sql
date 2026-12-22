-- Money is stored in cents. Text ids keep the ids the storefront already uses.

CREATE TABLE admins (
  id            text PRIMARY KEY DEFAULT gen_random_uuid()::text,
  email         text NOT NULL,
  first_name    text NOT NULL,
  last_name     text NOT NULL,
  role          text NOT NULL CHECK (role IN ('super_admin','store_manager','product_manager','order_manager','customer_support')),
  password_hash text NOT NULL,
  status        text NOT NULL DEFAULT 'active' CHECK (status IN ('active','suspended')),
  failed_logins int  NOT NULL DEFAULT 0,
  locked_until  timestamptz,
  created_at    timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX admins_email_key ON admins (lower(email));

CREATE TABLE admin_sessions (
  token_hash text PRIMARY KEY,
  admin_id   text NOT NULL REFERENCES admins(id) ON DELETE CASCADE,
  expires_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ON admin_sessions (admin_id);

CREATE TABLE audit_log (
  id          bigserial PRIMARY KEY,
  admin_id    text,
  admin_email text,
  action      text NOT NULL,
  record      text,
  details     jsonb NOT NULL DEFAULT '{}',
  created_at  timestamptz NOT NULL DEFAULT now()
);
CREATE FUNCTION forbid_change() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN RAISE EXCEPTION 'activity log entries cannot be changed or removed'; END $$;
CREATE TRIGGER audit_log_immutable BEFORE UPDATE OR DELETE ON audit_log FOR EACH ROW EXECUTE FUNCTION forbid_change();

CREATE TABLE media (
  id         text PRIMARY KEY DEFAULT gen_random_uuid()::text,
  url        text NOT NULL UNIQUE,
  alt        text NOT NULL DEFAULT '',
  folder     text NOT NULL DEFAULT 'general',
  width      int,
  height     int,
  bytes      int,
  mime_type  text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE breeds (
  id              text PRIMARY KEY DEFAULT gen_random_uuid()::text,
  slug            text NOT NULL UNIQUE,
  name            text NOT NULL,
  tagline         text NOT NULL DEFAULT '',
  summary         text NOT NULL DEFAULT '',
  description     jsonb NOT NULL DEFAULT '[]',
  image           text NOT NULL DEFAULT '',
  gallery         jsonb NOT NULL DEFAULT '[]',
  characteristics jsonb NOT NULL DEFAULT '[]',
  size            jsonb NOT NULL DEFAULT '{}',
  coat            text NOT NULL DEFAULT '',
  grooming        jsonb NOT NULL DEFAULT '[]',
  featured        boolean NOT NULL DEFAULT false,
  sort_order      int NOT NULL DEFAULT 0,
  archived_at     timestamptz
);

CREATE TABLE puppies (
  id                   text PRIMARY KEY DEFAULT gen_random_uuid()::text,
  slug                 text NOT NULL UNIQUE,
  name                 text NOT NULL,
  breed_id             text NOT NULL REFERENCES breeds(id) ON DELETE RESTRICT,
  gender               text NOT NULL CHECK (gender IN ('male','female')),
  date_of_birth        date NOT NULL,
  price_cents          int CHECK (price_cents >= 0),
  status               text NOT NULL DEFAULT 'available' CHECK (status IN ('available','reserved','sold')),
  images               jsonb NOT NULL DEFAULT '[]',
  colour               text NOT NULL DEFAULT '',
  summary              text NOT NULL DEFAULT '',
  description          jsonb NOT NULL DEFAULT '[]',
  parents              jsonb NOT NULL DEFAULT '[]',
  verified_health_info jsonb NOT NULL DEFAULT '[]',
  collection           text NOT NULL DEFAULT '',
  published            boolean NOT NULL DEFAULT false,
  featured             boolean NOT NULL DEFAULT false,
  archived_at          timestamptz,
  created_at           timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE categories (
  id          text PRIMARY KEY DEFAULT gen_random_uuid()::text,
  slug        text NOT NULL UNIQUE,
  name        text NOT NULL,
  description text NOT NULL DEFAULT '',
  image       text NOT NULL DEFAULT '',
  sort_order  int NOT NULL DEFAULT 0
);

CREATE TABLE products (
  id                 text PRIMARY KEY DEFAULT gen_random_uuid()::text,
  slug               text NOT NULL UNIQUE,
  name               text NOT NULL,
  category_id        text NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
  summary            text NOT NULL DEFAULT '',
  description        jsonb NOT NULL DEFAULT '[]',
  images             jsonb NOT NULL DEFAULT '[]',
  variant_label      text NOT NULL DEFAULT '',
  specifications     jsonb NOT NULL DEFAULT '[]',
  suitable_breed_ids jsonb NOT NULL DEFAULT '[]',
  featured           boolean NOT NULL DEFAULT false,
  status             text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','published','archived')),
  created_at         timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE product_variants (
  id                text PRIMARY KEY DEFAULT gen_random_uuid()::text,
  product_id        text NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  label             text NOT NULL,
  price_cents       int NOT NULL CHECK (price_cents >= 0),
  compare_at_cents  int CHECK (compare_at_cents >= 0),
  stock             int NOT NULL DEFAULT 0 CHECK (stock >= 0),
  low_stock_at      int NOT NULL DEFAULT 5 CHECK (low_stock_at >= 0),
  sku               text NOT NULL UNIQUE,
  position          int NOT NULL DEFAULT 0
);

CREATE TABLE stock_movements (
  id         bigserial PRIMARY KEY,
  variant_id text NOT NULL REFERENCES product_variants(id) ON DELETE CASCADE,
  change     int NOT NULL,
  reason     text NOT NULL,
  admin_id   text REFERENCES admins(id),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE customers (
  id         text PRIMARY KEY DEFAULT gen_random_uuid()::text,
  email      text NOT NULL,
  first_name text NOT NULL,
  last_name  text NOT NULL DEFAULT '',
  phone      text,
  status     text NOT NULL DEFAULT 'active' CHECK (status IN ('active','suspended','pending_verification')),
  addresses  jsonb NOT NULL DEFAULT '[]',
  notes      text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX customers_email_key ON customers (lower(email));

CREATE TABLE orders (
  id               text PRIMARY KEY DEFAULT gen_random_uuid()::text,
  reference        text NOT NULL UNIQUE,
  customer_id      text NOT NULL REFERENCES customers(id),
  status           text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','confirmed','processing','shipped','delivered','cancelled')),
  subtotal_cents   int NOT NULL CHECK (subtotal_cents >= 0),
  delivery_cents   int NOT NULL CHECK (delivery_cents >= 0),
  total_cents      int NOT NULL CHECK (total_cents >= 0),
  delivery_method  text NOT NULL,
  shipping_address jsonb NOT NULL,
  notes            text NOT NULL DEFAULT '',
  created_at       timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE order_items (
  id               bigserial PRIMARY KEY,
  order_id         text NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id       text NOT NULL,
  variant_id       text NOT NULL,
  name             text NOT NULL,
  variant_label    text NOT NULL,
  unit_price_cents int NOT NULL,
  quantity         int NOT NULL CHECK (quantity > 0),
  image            text NOT NULL DEFAULT ''
);

-- Only a verified payment provider event may move a payment to "paid".
CREATE TABLE payments (
  id           text PRIMARY KEY DEFAULT gen_random_uuid()::text,
  order_id     text NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  provider     text NOT NULL,
  status       text NOT NULL DEFAULT 'awaiting' CHECK (status IN ('awaiting','authorised','paid','failed','refunded')),
  amount_cents int NOT NULL,
  currency     text NOT NULL DEFAULT 'USD',
  reference    text,
  updated_at   timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE enquiries (
  id         text PRIMARY KEY DEFAULT gen_random_uuid()::text,
  puppy_id   text NOT NULL REFERENCES puppies(id),
  name       text NOT NULL,
  email      text NOT NULL,
  phone      text NOT NULL,
  message    text NOT NULL,
  status     text NOT NULL DEFAULT 'new' CHECK (status IN ('new','in_progress','closed')),
  notes      text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE contact_messages (
  id         text PRIMARY KEY DEFAULT gen_random_uuid()::text,
  name       text NOT NULL,
  email      text NOT NULL,
  subject    text NOT NULL,
  message    text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE newsletter_subscribers (
  email      text PRIMARY KEY,
  confirmed  boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE reviews (
  id                text PRIMARY KEY DEFAULT gen_random_uuid()::text,
  product_id        text NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  customer_name     text NOT NULL,
  rating            int NOT NULL CHECK (rating BETWEEN 1 AND 5),
  title             text NOT NULL,
  body              text NOT NULL,
  verified_purchase boolean NOT NULL DEFAULT false,
  status            text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','published','hidden')),
  created_at        timestamptz NOT NULL DEFAULT now()
);

-- Website content, settings and social links, edited from the admin.
CREATE TABLE content (
  key        text PRIMARY KEY,
  published  jsonb,
  draft      jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE notifications (
  id         bigserial PRIMARY KEY,
  type       text NOT NULL,
  title      text NOT NULL,
  record     text,
  read_at    timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
