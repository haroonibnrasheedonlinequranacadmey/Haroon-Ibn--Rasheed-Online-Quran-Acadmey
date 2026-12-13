-- Add covering indexes for public foreign keys that currently have no
-- valid index with the FK columns as its leading columns.
-- This is additive: it does not change rows, constraints, or RLS policies.
DO $migration$
DECLARE
  r record;
  v_index_name text;
  v_columns text;
BEGIN
  FOR r IN
    SELECT c.conrelid,
           n.nspname AS schema_name,
           t.relname AS table_name,
           c.conname,
           c.conkey,
           array_agg(a.attname ORDER BY k.ord) AS column_names
    FROM pg_constraint c
    JOIN pg_class t ON t.oid = c.conrelid
    JOIN pg_namespace n ON n.oid = t.relnamespace
    JOIN unnest(c.conkey) WITH ORDINALITY k(attnum, ord) ON true
    JOIN pg_attribute a ON a.attrelid = c.conrelid AND a.attnum = k.attnum
    WHERE c.contype = 'f'
      AND n.nspname = 'public'
    GROUP BY c.conrelid, n.nspname, t.relname, c.conname, c.conkey
    HAVING NOT EXISTS (
      SELECT 1
      FROM pg_index i
      WHERE i.indrelid = c.conrelid
        AND i.indisvalid
        AND i.indisready
        AND (
          SELECT array_agg(x)
          FROM unnest(i.indkey::smallint[]) WITH ORDINALITY z(x, ord)
          WHERE ord <= cardinality(c.conkey)
        ) = c.conkey
    )
  LOOP
    v_index_name := left('idx_fk_' || r.table_name || '_' || r.conname, 63);
    SELECT string_agg(format('%I', x), ', ')
      INTO v_columns
      FROM unnest(r.column_names) AS x;

    EXECUTE format(
      'CREATE INDEX IF NOT EXISTS %I ON %I.%I (%s)',
      v_index_name,
      r.schema_name,
      r.table_name,
      v_columns
    );
  END LOOP;
END;
$migration$;
