-- Add email column to users for email + password authentication
ALTER TABLE users ADD COLUMN IF NOT EXISTS email VARCHAR(255);

UPDATE users
SET email = 'admin@shieldops.gov'
WHERE username = 'admin' AND email IS NULL;

UPDATE users
SET email = username || '@shieldops.local'
WHERE email IS NULL;

ALTER TABLE users ALTER COLUMN email SET NOT NULL;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'uq_users_email'
    ) THEN
        ALTER TABLE users ADD CONSTRAINT uq_users_email UNIQUE (email);
    END IF;
END $$;
