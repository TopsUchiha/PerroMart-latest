-- Uploaded pictures are kept in the database. Existing website pictures have no data, only a path.
ALTER TABLE media ADD COLUMN data bytea;

CREATE TABLE password_resets (
  token_hash text PRIMARY KEY,
  admin_id   text NOT NULL REFERENCES admins(id) ON DELETE CASCADE,
  expires_at timestamptz NOT NULL
);

ALTER TABLE orders ADD COLUMN payment_method text NOT NULL DEFAULT 'card';
CREATE SEQUENCE order_reference START 1001;
