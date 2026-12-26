import { getMsg } from './translations';

// Supports English, Bengali (\u0980-\u09FF), Hindi (\u0900-\u097F), spaces, hyphens, apostrophes
const NAME_REGEX = /^[A-Za-z\u0980-\u09FF\u0900-\u097F\s'-]{2,100}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PIN_REGEX = /^[1-9][0-9]{5}$/;

export function normalizePhone(raw) {
  if (typeof raw !== 'string') return '';
  let cleaned = raw.replace(/[\s\-()]/g, '');
  if (cleaned.startsWith('+91')) cleaned = cleaned.slice(3);
  else if (cleaned.startsWith('91') && cleaned.length === 12) cleaned = cleaned.slice(2);
  return cleaned;
}

export function normalizeEmail(raw) {
  if (typeof raw !== 'string') return '';
  return raw.trim().toLowerCase();
}

export function isEmpty(val) {
  if (val === null || val === undefined) return true;
  if (typeof val === 'string') return val.trim().length === 0;
  return false;
}

// Reject impossible calendar dates such as 2026-02-30 (native Date rolls them over).
function parseDateStrict(value) {
  const str = String(value).trim();
  const iso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(str);
  if (iso) {
    const year = Number(iso[1]);
    const month = Number(iso[2]);
    const day = Number(iso[3]);
    const d = new Date(0);
    d.setFullYear(year, month - 1, day);
    d.setHours(0, 0, 0, 0);
    if (d.getFullYear() !== year || d.getMonth() !== month - 1 || d.getDate() !== day) return null;
    return d;
  }
  const parsed = new Date(str);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

export const commonRules = {
  required: (val, lang) => (isEmpty(val) ? getMsg(lang, 'required') : null),

  fullName: (val, lang) => {
    if (isEmpty(val)) return getMsg(lang, 'required');
    const trimmed = val.trim();
    if (trimmed.length < 2) return getMsg(lang, 'minLength', 2);
    if (trimmed.length > 100) return getMsg(lang, 'maxLength', 100);
    if (!NAME_REGEX.test(trimmed)) return getMsg(lang, 'name');
    return null;
  },

  email: (val, lang) => {
    if (isEmpty(val)) return getMsg(lang, 'required');
    const raw = String(val);
    if (/\s/.test(raw.trim())) return getMsg(lang, 'email');
    const normalized = normalizeEmail(raw);
    if (normalized.length > 100 || !EMAIL_REGEX.test(normalized)) {
      return getMsg(lang, 'email');
    }
    return null;
  },

  indianPhone: (val, lang) => {
    if (isEmpty(val)) return getMsg(lang, 'required');
    if (/[^0-9+\s\-()]/.test(String(val))) return getMsg(lang, 'phone');
    const normalized = normalizePhone(String(val));
    if (!/^[6-9][0-9]{9}$/.test(normalized)) return getMsg(lang, 'phone');
    return null;
  },

  pinCode: (val, lang, required = false) => {
    if (isEmpty(val)) return required ? getMsg(lang, 'required') : null;
    if (!PIN_REGEX.test(String(val).trim())) return getMsg(lang, 'pinCode');
    return null;
  },

  address: (val, lang, required = true) => {
    if (isEmpty(val)) return required ? getMsg(lang, 'required') : null;
    const trimmed = String(val).trim();
    if (trimmed.length < 5) return getMsg(lang, 'minLength', 5);
    if (trimmed.length > 250) return getMsg(lang, 'maxLength', 250);
    return null;
  },

  textarea: (val, lang, { required = false, min = 0, max = 500 } = {}) => {
    if (isEmpty(val)) return required ? getMsg(lang, 'required') : null;
    const trimmed = String(val).trim();
    if (trimmed.length === 0) return getMsg(lang, 'whitespaceOnly');
    if (min > 0 && trimmed.length < min) return getMsg(lang, 'minLength', min);
    if (trimmed.length > max) return getMsg(lang, 'maxLength', max);
    return null;
  },

  dateOfBirth: (val, lang) => {
    if (isEmpty(val)) return getMsg(lang, 'required');
    const d = parseDateStrict(val);
    if (!d) return getMsg(lang, 'date');
    const today = new Date();
    today.setHours(23, 59, 59, 999);
    if (d > today) return getMsg(lang, 'futureDateForbidden');
    const age = today.getFullYear() - d.getFullYear();
    if (age < 0 || age > 120) return getMsg(lang, 'ageRange');
    return null;
  },

  validDate: (val, lang, { required = true, allowPast = true, allowFuture = true } = {}) => {
    if (isEmpty(val)) return required ? getMsg(lang, 'required') : null;
    const d = parseDateStrict(val);
    if (!d) return getMsg(lang, 'date');
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const target = new Date(d);
    target.setHours(0, 0, 0, 0);
    if (!allowPast && target < today) return getMsg(lang, 'pastDateForbidden');
    if (!allowFuture && target > today) return getMsg(lang, 'futureDateForbidden');
    return null;
  },

  numberRange: (val, lang, { required = true, min = 0, max = Infinity, precision = 2, nonNegative = true } = {}) => {
    if (isEmpty(val)) return required ? getMsg(lang, 'required') : null;
    const num = Number(val);
    if (Number.isNaN(num) || !Number.isFinite(num)) return getMsg(lang, 'numeric');
    if (nonNegative && num < 0) return getMsg(lang, 'nonNegative');
    if (num < min) return getMsg(lang, 'min', min);
    if (num > max) return getMsg(lang, 'max', max);
    const parts = String(val).split('.');
    if (parts[1] && parts[1].length > precision) return getMsg(lang, 'decimalPrecision', precision);
    return null;
  },

  selectOption: (val, lang, allowedValues = [], required = true) => {
    if (isEmpty(val)) return required ? getMsg(lang, 'required') : null;
    if (allowedValues.length > 0 && !allowedValues.includes(val)) {
      return getMsg(lang, 'selectInvalid');
    }
    return null;
  },

  password: (val, lang) => {
    if (isEmpty(val)) return getMsg(lang, 'required');
    const s = String(val);
    const strong = s.length >= 8 && /[A-Z]/.test(s) && /[a-z]/.test(s) && /[0-9]/.test(s) && /[^A-Za-z0-9]/.test(s);
    if (!strong) return getMsg(lang, 'passwordStrength');
    return null;
  },

  fileUpload: (file, lang, { allowedExtensions = ['pdf', 'png', 'jpg', 'jpeg'], maxSizeMB = 5 } = {}) => {
    if (!file) return null;
    const ext = file.name?.split('.').pop()?.toLowerCase();
    if (!ext || !allowedExtensions.includes(ext)) return getMsg(lang, 'fileType');
    if (file.size > maxSizeMB * 1024 * 1024) return getMsg(lang, 'fileSize', maxSizeMB);
    return null;
  },
};

export function getPasswordStrength(password = '') {
  let score = 0;
  if (password.length >= 8) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[a-z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;
  return score; // 0 to 5
}
