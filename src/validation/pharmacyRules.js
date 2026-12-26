import { commonRules } from './commonRules';
import { getMsg } from './translations';

export const MEDICINE_CATEGORIES = ['Antibiotic', 'Analgesic', 'Antipyretic', 'Antihistamine', 'Cardiovascular', 'Vitamin', 'Other'];

export const pharmacySchema = {
  medicineName: (v, _all, lang) => commonRules.required(v, lang),
  category: (v, _all, lang) => commonRules.selectOption(v, lang, MEDICINE_CATEGORIES, true),
  batchNumber: (v, all, lang, ctx) => {
    const req = commonRules.required(v, lang);
    if (req) return req;
    const dup = ctx?.existing?.some((m) => m.id !== all.id && m.batchNumber.toLowerCase() === String(v).trim().toLowerCase());
    return dup ? getMsg(lang, 'duplicate') : null;
  },
  stockQuantity: (v, _all, lang) => commonRules.numberRange(v, lang, { required: true, min: 0, max: 1000000, precision: 0 }),
  purchasePrice: (v, _all, lang) => commonRules.numberRange(v, lang, { required: true, min: 0, max: 100000, precision: 2 }),
  sellingPrice: (v, all, lang) => {
    const err = commonRules.numberRange(v, lang, { required: true, min: 0, max: 100000, precision: 2 });
    if (err) return err;
    if (Number(v) < Number(all.purchasePrice || 0)) return getMsg(lang, 'sellingBelowPurchase');
    return null;
  },
  expiryDate: (v, _all, lang) => commonRules.validDate(v, lang, { required: true, allowPast: false, allowFuture: true }),
};
