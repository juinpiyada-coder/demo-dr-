import { commonRules } from './commonRules';
import { getMsg } from './translations';

export const PAYMENT_METHODS = ['Cash', 'UPI', 'Card', 'Net Banking', 'Insurance'];
export const PAYMENT_STATUSES = ['Paid', 'Partial', 'Pending'];

export function computeBillingTotals(values) {
  const fee = Math.max(0, Number(values.consultationFee) || 0);
  const extra = Math.max(0, Number(values.additionalCharges) || 0);
  const subtotal = fee + extra;
  const discount = Math.max(0, Number(values.discount) || 0);
  const taxPct = Math.max(0, Number(values.taxPercent) || 0);
  const taxable = Math.max(0, subtotal - discount);
  const taxAmount = +(taxable * (taxPct / 100)).toFixed(2);
  const total = +(taxable + taxAmount).toFixed(2);
  const paid = Math.max(0, Number(values.paidAmount) || 0);
  const due = +Math.max(0, total - paid).toFixed(2);
  return { subtotal, taxAmount, total, due };
}

export const billingSchema = {
  patientId: (v, _all, lang) => commonRules.required(v, lang),
  invoiceNumber: (v, all, lang, ctx) => {
    const req = commonRules.required(v, lang);
    if (req) return req;
    const dup = ctx?.existing?.some((b) => b.id !== all.id && b.invoiceNumber.toLowerCase() === String(v).trim().toLowerCase());
    return dup ? getMsg(lang, 'duplicate') : null;
  },
  consultationFee: (v, _all, lang) => commonRules.numberRange(v, lang, { required: true, min: 0, max: 500000, precision: 2 }),
  additionalCharges: (v, _all, lang) => commonRules.numberRange(v, lang, { required: false, min: 0, max: 500000, precision: 2 }),
  discount: (v, all, lang) => {
    const err = commonRules.numberRange(v, lang, { required: false, min: 0, max: 500000, precision: 2 });
    if (err) return err;
    const subtotal = (Number(all.consultationFee) || 0) + (Number(all.additionalCharges) || 0);
    if (Number(v) > subtotal) return getMsg(lang, 'discountExceedsTotal');
    return null;
  },
  taxPercent: (v, _all, lang) => commonRules.numberRange(v, lang, { required: false, min: 0, max: 100, precision: 2 }),
  paidAmount: (v, all, lang) => {
    const err = commonRules.numberRange(v, lang, { required: true, min: 0, max: 1000000, precision: 2 });
    if (err) return err;
    const { total } = computeBillingTotals(all);
    if (Number(v) > total) return getMsg(lang, 'paidExceedsTotal');
    return null;
  },
  paymentMethod: (v, _all, lang) => commonRules.selectOption(v, lang, PAYMENT_METHODS, true),
  paymentStatus: (v, _all, lang) => commonRules.selectOption(v, lang, PAYMENT_STATUSES, true),
};
