import { commonRules } from './commonRules';
import { getMsg } from './translations';

export const authSchema = {
  email: (v, _all, lang) => commonRules.email(v, lang),
  password: (v, _all, lang) => commonRules.password(v, lang),
  confirmPassword: (v, all, lang) => {
    const req = commonRules.required(v, lang);
    if (req) return req;
    if (v !== all.password) return getMsg(lang, 'passwordMatch');
    return null;
  },
};
