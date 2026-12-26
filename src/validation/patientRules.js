import { commonRules, normalizeEmail, normalizePhone } from './commonRules';
import { getMsg } from './translations';

export const GENDER_OPTIONS = ['Male', 'Female', 'Other', 'Prefer not to say'];
export const BLOOD_GROUP_OPTIONS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

export const patientSchema = {
  name: (v, _all, lang) => commonRules.fullName(v, lang),
  email: (v, all, lang, ctx) => {
    const err = commonRules.email(v, lang);
    if (err) return err;
    const norm = normalizeEmail(v);
    const dup = ctx?.existing?.some((p) => p.id !== all.id && normalizeEmail(p.email) === norm);
    return dup ? getMsg(lang, 'duplicate') : null;
  },
  phone: (v, all, lang, ctx) => {
    const err = commonRules.indianPhone(v, lang);
    if (err) return err;
    const norm = normalizePhone(v);
    const dup = ctx?.existing?.some((p) => p.id !== all.id && normalizePhone(p.phone) === norm);
    return dup ? getMsg(lang, 'duplicate') : null;
  },
  dob: (v, _all, lang) => commonRules.dateOfBirth(v, lang),
  gender: (v, _all, lang) => commonRules.selectOption(v, lang, GENDER_OPTIONS, true),
  bloodGroup: (v, _all, lang) => commonRules.selectOption(v, lang, BLOOD_GROUP_OPTIONS, true),
  address: (v, _all, lang) => commonRules.address(v, lang, true),
  pinCode: (v, _all, lang) => commonRules.pinCode(v, lang, false),
  emergencyContact: (v, _all, lang) => commonRules.indianPhone(v, lang),
  medicalHistory: (v, _all, lang) => commonRules.textarea(v, lang, { required: false, max: 500 }),
};
