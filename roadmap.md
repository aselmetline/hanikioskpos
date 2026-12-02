# Decimal quantities
- [ ] Migrate stock and quantities and update all writing RPCs.
- [ ] Update sale, inventory, purchase, transfer and offline calculations and inputs.
- [ ] Preserve fractional quantities and units in receipts, reports and backups.
- [ ] Test decimal rules and verify UI without posting a real sale.

# Sale cancellation
- [x] Atomic reversal with permission checks, exact quantities, points snapshots and repeat prevention.
- [x] Confirmation with required reason, cancelled badges, thermal cancellation receipt.
- [x] Exclude cancelled invoices from totals, profits and VAT; refresh balances.
- [ ] Test reversal in rolled-back fixtures and verify the signed-in report.
