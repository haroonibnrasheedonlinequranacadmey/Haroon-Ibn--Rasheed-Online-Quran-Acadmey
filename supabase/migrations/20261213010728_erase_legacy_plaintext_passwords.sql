-- Permanently erase legacy plaintext passwords while preserving credential metadata rows.
-- Browser/API access to this legacy table remains revoked for anon and authenticated roles.
ALTER TABLE public.account_credentials
  ALTER COLUMN password DROP NOT NULL;

UPDATE public.account_credentials
SET password = NULL
WHERE password IS NOT NULL;
