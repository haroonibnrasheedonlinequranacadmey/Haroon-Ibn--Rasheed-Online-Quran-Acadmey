# Financial Operations Implementation — 2026-12-13

## Implemented

- Added academy-scoped student invoices with a unique student + billing-period key, due date, amount, currency, paid amount and status.
- New invoices are created manually from the actual amount/currency entered by an academy owner/admin. The existing `fees` configuration table is currently empty, and student profiles do not have a country field suitable for safely auto-matching the existing country/course fee matrix. No fee prices or currency conversions are invented.
- Added optional invoice allocation to student payment records. The database validates that payment student, academy and currency match the invoice, rejects overpayment, and recalculates invoice balance/status from payments marked paid.
- Invoice paid amount and paid/partially-paid status are derived from payment records; direct manual edits are blocked. An unpaid invoice may be voided without deleting its audit record.
- Added an academy-scoped operating expense ledger. Expenses can be recorded and voided; voided records remain in the ledger and are excluded from financial reports.
- Added owner/admin financial reporting for collected student revenue, pending payment submissions, invoice totals and outstanding balances, teacher payroll, operating expenses, and net cash flow. Results are grouped by currency; no FX conversion is assumed.
- Parent portal now shows invoice amounts, paid amounts and remaining balances only after the parent has accepted the child-link consent request.
- Corrected payment form mapping to use the student's linked auth profile ID for `student_payments`, while invoices continue to reference the student record ID.
- Corrected recurring session generation to use linked teacher/student profile IDs required by the session table foreign keys.

## Database safety and validation

- Invoice and expense tables use academy-scoped RLS.
- Financial report RPC is executable by authenticated users but enforces academy owner/admin membership; anon execution is revoked.
- Invoice payment trigger functions are not directly executable by anon/authenticated users.
- Rollback-only tests verified:
  - Owner/admin can create an invoice and expense and read the report.
  - Invoice balance changes from unpaid to paid when a payment is approved, and reopens if that payment is rejected.
  - Invoice payment over-allocation is prevented.
  - Recurring session generation produced 54 candidate sessions in a 2099 test window; the transaction was rolled back.
- No test invoice, expense or payment rows were retained. Current counts remain zero for invoices, expenses and student payments.

## Still dependent on academy/provider setup

- Actual monthly invoice amounts require the academy to enter real fees or create invoices manually. No automatic invoice batch is enabled while fee configuration is empty.
- Online card/wallet gateway integration requires the academy to choose a provider and supply its merchant/API credentials. Existing manual payment methods remain available.
- Current finance reports will show no financial totals until real invoices, payments, salaries and expenses are entered.
