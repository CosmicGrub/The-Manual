// Re-exported for existing call sites — the Supplementary Foundations
// localStorage mode/viewed-state logic now lives in
// packages/core/src/supplementaryMode.ts, shared with mobile/.
export {
  SUPPLEMENTARY_CHANGE_EVENT,
  isSupplementaryModeEnabled,
  setSupplementaryModeEnabled,
  getViewedSupplementaryIds,
  markSupplementaryViewed,
} from '@the-manual/core'
