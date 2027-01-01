# Application rules
- Use the additive decimal columns as the authoritative persisted quantities; legacy integer columns are compatibility mirrors to keep existing clients working.
- Use shared thousandth-unit helpers and a draft-preserving quantity input for measured quantities so decimal entry and arithmetic stay consistent across online and offline paths.
- Store the unit on sale and purchase items so historical receipts retain the measurement unit.
- Expose completed sales for totals and all sales for the invoice ledger; cancelled invoices must remain auditable without contributing to revenue.
- Reverse sales only through the role-checked cancel_sale transaction with persisted loyalty and cash snapshots; never infer historic points from current settings or silently clamp paid debts/spent points.

- Load product and expense categories through the shared per-user CategoriesProvider; retain stable legacy keys so renames never rewrite historical records.
- Protect category management with owner-scoped manager/admin RLS and composite references; register unknown import keys automatically to keep existing ingestion clients compatible.
- Cache category dictionaries by authenticated user; inactive categories remain available for historical labels and totals but are omitted from new-entry selectors.

- Persist financial-service principal and commission on sale items, use operation-specific cart IDs, validate service identity server-side, and deduct the service principal from the service product's stock balance on sale and restore it on cancellation; historical profit and receipts must not depend on current product cost or category.
- Read all confirmed profit totals from the owner-filtered security-invoker v_profit_by_day through useProfitView; reconcile frozen sale-item detail totals with a separate expense deduction and clearly label disconnected cached figures, so no report silently substitutes purchases or catalogue costs for realized profit.
