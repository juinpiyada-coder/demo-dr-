import { commonRules } from './commonRules';
import { getMsg } from './translations';

export const FREQUENCY_OPTIONS = ['Once daily', 'Twice daily', 'Thrice daily', 'Every 6 hours', 'As needed'];

export const prescriptionSchema = {
  patientId: (v, _all, lang) => commonRules.required(v, lang),
  doctorId: (v, _all, lang) => commonRules.required(v, lang),
  diagnosis: (v, _all, lang) => commonRules.textarea(v, lang, { required: true, min: 3, max: 300 }),
  medicineName: (v, _all, lang) => {
    const req = commonRules.required(v, lang);
    if (req) return req;
    if (v.trim().length < 2) return getMsg(lang, 'minLength', 2);
    return null;
  },
  dosage: (v, _all, lang) => commonRules.required(v, lang),
  frequency: (v, _all, lang) => commonRules.selectOption(v, lang, FREQUENCY_OPTIONS, true),
  duration: (v, _all, lang) => commonRules.numberRange(v, lang, { required: true, min: 1, max: 365, precision: 0 }),
  instructions: (v, _all, lang) => commonRules.textarea(v, lang, { required: false, max: 400 }),
  followUpDate: (v, _all, lang) => commonRules.validDate(v, lang, { required: false, allowPast: false, allowFuture: true }),
};
