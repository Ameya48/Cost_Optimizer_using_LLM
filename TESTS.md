# Tests

## How to Run

```bash
npm test
```

## Test Files

### `src/lib/workload-schema.test.ts` (4 tests)
- `workloadFormSchema > accepts a valid workload line`
- `workloadFormSchema > rejects non-positive requestsPerMonth`
- `getSavingsThresholdState > returns high for > $1,000, low for < $50, and moderate in between`
- `optimizeWorkloadLine > never double-counts lever savings`

### `src/lib/intake-schema.test.ts` (4 tests)
- `IntakeResultSchema > accepts a valid extracted workload including the brief's example`
- `IntakeResultSchema > rejects negative tokens`
- `IntakeResultSchema > rejects share above 1`
- `IntakeResultSchema > rejects unknown taskType and missing required fields`

## Completeness Check (`PRICING_SOURCES.md` & `MODEL_TIERS.md`)
- `PRICING_SOURCES.md`: **TODO** — not yet created; every price and cache/batch rate in `src/data/models.ts` still has `sourceUrl: "TODO"` and `checkedOn: null`.
- `MODEL_TIERS.md`: **TODO** — not yet created; tier placements in `src/data/tiers.ts` still have `sourceUrl: "TODO"`.
