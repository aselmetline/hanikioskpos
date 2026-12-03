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

# Dynamic categories
- [ ] Preserve existing product and expense categories with protected management and reference-safe deletion.
- [ ] Add bilingual settings management and integrate selectors, reports, offline category cache and backups.
- [ ] Test category rules and verify signed-in add/edit/delete flows on mobile and desktop.
