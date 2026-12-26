import { commonRules, normalizeEmail, normalizePhone } from './commonRules';
import { DEPARTMENT_OPTIONS } from './doctorRules';
import { getMsg } from './translations';

export const DESIGNATION_OPTIONS = ['Nurse', 'Receptionist', 'Lab Technician', 'Pharmacist', 'Accountant', 'Admin', 'Ward Boy'];

export const staffSchema = {
  name: (v, _all, lang) => commonRules.fullName(v, lang),
  email: (v, all, lang, ctx) => {
    const err = commonRules.email(v, lang);
    if (err) return err;
    const norm = normalizeEmail(v);
    const dup = ctx?.existing?.some((s) => s.id !== all.id && normalizeEmail(s.email) === norm);
    return dup ? getMsg(lang, 'duplicate') : null;
  },
  phone: (v, all, lang, ctx) => {
    const err = commonRules.indianPhone(v, lang);
    if (err) return err;
    const norm = normalizePhone(v);
    const dup = ctx?.existing?.some((s) => s.id !== all.id && normalizePhone(s.phone) === norm);
    return dup ? getMsg(lang, 'duplicate') : null;
  },
  designation: (v, _all, lang) => commonRules.selectOption(v, lang, DESIGNATION_OPTIONS, true),
  department: (v, _all, lang) => commonRules.selectOption(v, lang, DEPARTMENT_OPTIONS, true),
  joiningDate: (v, _all, lang) => commonRules.validDate(v, lang, { required: true, allowPast: true, allowFuture: false }),
  salary: (v, _all, lang) => commonRules.numberRange(v, lang, { required: true, min: 0, max: 10000000, precision: 2 }),
};
