# Account Membership Mapping Audit — 2026-12-13

- Added a read-only Admin → Account Mapping Audit page.
- It compares active teacher/student records with active academy membership roles and lists unlinked active teacher/student memberships.
- The page deliberately does not create, delete, reassign or change roles. An account may legitimately have multiple duties or may be an inactive record; identities must be confirmed before repair.
- Current academy read-only audit: all 5 active teacher records have teacher memberships; 2 of 3 active student records have matching student memberships; 1 active student record has no matching membership. There are also active student memberships that do not match a current student record; these may be unlinked accounts or another account type and were left untouched.
