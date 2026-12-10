// Sample terms for this prototype. RBI requires issuers to disclose their approved
// APR and fee schedule; it does not prescribe one universal credit-card APR/late fee.
export const demoBillingTerms = {
  annualInterestRatePercent: 36,
  latePaymentFee: 500,
  gstRatePercent: 18,
  lateFeeAfterDays: 3,
};

const monthIndex = new Map(['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'].map((month, index) => [month, index]));

export function parseStatementDueDate(value) {
  const match = /^(\d{1,2})\s+([a-z]{3})[a-z]*\s+(\d{4})$/i.exec(value?.trim() ?? '');
  if (!match) return null;
  const month = monthIndex.get(match[2].slice(0, 3).toLowerCase());
  if (month === undefined) return null;
  const date = new Date(Number(match[3]), month, Number(match[1]));
  return Number.isNaN(date.getTime()) ? null : date;
}

export function calculateOverdueCharges({ account, principalOutstanding, minimumDueRemaining, lateFeeAssessed = false, now = new Date() }) {
  const dueDate = parseStatementDueDate(account.dueDate);
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const dueDay = dueDate ? new Date(dueDate.getFullYear(), dueDate.getMonth(), dueDate.getDate()) : null;
  const daysPastDue = dueDay ? Math.max(0, Math.floor((today - dueDay) / 86400000)) : 0;
  const principal = Math.max(0, Number(principalOutstanding) || 0);
  const hasOverdueStatement = Boolean(account.hasStatement && principal > 0 && daysPastDue > 0);
  const interest = hasOverdueStatement
    ? Math.round(principal * (demoBillingTerms.annualInterestRatePercent / 100) * daysPastDue / 365 * 100) / 100
    : 0;
  const lateFee = hasOverdueStatement && daysPastDue > demoBillingTerms.lateFeeAfterDays && (minimumDueRemaining > 0 || lateFeeAssessed)
    ? demoBillingTerms.latePaymentFee
    : 0;
  const gst = Math.round((interest + lateFee) * demoBillingTerms.gstRatePercent) / 100;

  return {
    daysPastDue,
    interest,
    lateFee,
    gst,
    totalCharges: Math.round((interest + lateFee + gst) * 100) / 100,
    totalAmountDue: Math.round((principal + interest + lateFee + gst) * 100) / 100,
    isOverdue: hasOverdueStatement,
    lateFeeEligible: lateFee > 0,
    terms: demoBillingTerms,
  };
}
