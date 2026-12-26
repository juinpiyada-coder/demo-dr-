import { commonRules, normalizeEmail, normalizePhone } from './commonRules';
import { getMsg } from './translations';

export const DEPARTMENT_OPTIONS = ['Cardiology', 'Neurology', 'Orthopedics', 'Pediatrics', 'General Medicine', 'Dermatology'];
export const AVAILABILITY_OPTIONS = ['Available', 'On Leave', 'In Surgery', 'Consulting'];

export const doctorSchema = {
  name: (v, _all, lang) => commonRules.fullName(v, lang),
  email: (v, all, lang, ctx) => {
    const err = commonRules.email(v, lang);
    if (err) return err;
    const norm = normalizeEmail(v);
    const dup = ctx?.existing?.some((d) => d.id !== all.id && normalizeEmail(d.email) === norm);
    return dup ? getMsg(lang, 'duplicate') : null;
  },
  phone: (v, all, lang, ctx) => {
    const err = commonRules.indianPhone(v, lang);
    if (err) return err;
    const norm = normalizePhone(v);
    const dup = ctx?.existing?.some((d) => d.id !== all.id && normalizePhone(d.phone) === norm);
    return dup ? getMsg(lang, 'duplicate') : null;
  },
  qualification: (v, _all, lang) => {
    const req = commonRules.required(v, lang);
    if (req) return req;
    if (v.trim().length < 2) return getMsg(lang, 'minLength', 2);
    if (v.trim().length > 100) return getMsg(lang, 'maxLength', 100);
    return null;
  },
  specialization: (v, _all, lang) => {
    const req = commonRules.required(v, lang);
    if (req) return req;
    if (v.trim().length < 2) return getMsg(lang, 'minLength', 2);
    return null;
  },
  department: (v, _all, lang) => commonRules.selectOption(v, lang, DEPARTMENT_OPTIONS, true),
  experience: (v, _all, lang) => commonRules.numberRange(v, lang, { required: true, min: 0, max: 70, precision: 1 }),
  consultationFee: (v, _all, lang) => commonRules.numberRange(v, lang, { required: true, min: 0, max: 100000, precision: 2 }),
  availability: (v, _all, lang) => commonRules.selectOption(v, lang, AVAILABILITY_OPTIONS, true),
};
