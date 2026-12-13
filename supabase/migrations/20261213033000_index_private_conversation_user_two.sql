-- The existing unique (user_one, user_two) index does not cover lookups
-- by user_two alone. Add the reverse-side FK index.
CREATE INDEX IF NOT EXISTS idx_academy_private_conversations_user_two
ON public.academy_private_conversations (user_two);
