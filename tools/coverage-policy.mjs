/** @fileoverview Exact per-file coverage gate; rounded percentages never grant a pass. */
export function coverageViolations(rows){return rows.filter(row=>['lines','branches'].some(key=>!row[key]||!Number.isSafeInteger(row[key].total)||row[key].total<0||!Number.isSafeInteger(row[key].covered)||row[key].covered!==row[key].total));}
