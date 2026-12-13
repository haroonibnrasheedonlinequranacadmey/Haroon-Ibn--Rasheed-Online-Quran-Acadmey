# Academy Storage Quota — 2026-12-13

## Enforcement

- The private `academy-private` bucket remains non-public and retains its 10 MB per-file limit.
- Allowed file types remain JPEG, PNG, WebP and PDF.
- A database BEFORE trigger validates the academy UUID folder, checks the caller's existing record-level storage permission, resolves the latest active/trial/grace-period subscription and enforces its `storage_limit_mb`.
- Uploads that would exceed the academy's total quota are rejected at the database/storage-object layer, not only by browser code.
- Per-academy advisory transaction locks serialize quota checks so simultaneous uploads cannot both spend the same remaining quota.
- AFTER insert/update/delete triggers refresh `academy_usage.storage_used_bytes` from stored object metadata.
- Legacy-unlimited subscriptions remain unlimited in total storage; the 10 MB per-file limit still applies.
- Parent access to private student files now requires an approved parent-child consent link.

## Usage reporting

- Added `get_academy_storage_usage(academy_id)` for academy owners/admins.
- Added the Admin → Storage Usage page with plan name, current used bytes/MB, quota, remaining storage, usage percentage and per-file limit.
- Existing academy currently uses **Founding Academy — Legacy** with no total storage limit. Current stored usage is 0 bytes.

## Rollback-only tests

- Inserted a temporary 1,234-byte storage object and verified usage tracking reflected the object; rolled back.
- Simulated a Free Trial subscription with a 250 MB quota and attempted 26 uploads of 10 MB each. The first 25 reached exactly 250 MB and the 26th was blocked with the quota-exceeded error.
- Rolled back all test storage objects and the temporary trial subscription. Verified storage object count, usage bytes and temporary trial subscription count returned to zero.
