# Subscription & Billing Owner Overview — 2026-12-13

- The existing Academy Owner Workspace billing section now reads the most recently updated active/trial/grace-period subscription, shows period dates and effective student/teacher/admin/storage limits, and includes current storage usage.
- Academy owners/admins can read the details of a plan assigned to their academy; private plans remain hidden from unrelated academies and anonymous users.
- The payment-proof form is hidden when the assigned plan has no published non-zero monthly/yearly price. It remains available for an active paid plan and continues to submit bank-transfer proof as pending for platform-owner verification.
- Public paid plans are queried from the real plan table. No prices, upgrade tiers or payment gateway have been invented.
- Current database review found two active Founding Academy — Legacy subscription records for the existing academy, with differing custom-limit metadata. The owner workspace warns about this and uses the latest updated active record for display. Neither record was modified or deleted.
- There are currently no academy subscription payment records or lifecycle event rows, and no paid plans are published. The current Legacy plan is zero-priced; no payment is due.
