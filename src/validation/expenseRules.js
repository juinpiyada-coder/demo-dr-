import { commonRules } from './commonRules';
import { PAYMENT_METHODS } from './billingRules';

export const EXPENSE_CATEGORIES = ['Utilities', 'Salaries', 'Equipment', 'Maintenance', 'Supplies', 'Rent', 'Other'];

export const expenseSchema = {
  title: (v, _all, lang) => commonRules.required(v, lang),
  category: (v, _all, lang) => commonRules.selectOption(v, lang, EXPENSE_CATEGORIES, true),
  amount: (v, _all, lang) => commonRules.numberRange(v, lang, { required: true, min: 0.01, max: 10000000, precision: 2 }),
  date: (v, _all, lang) => commonRules.validDate(v, lang, { required: true, allowPast: true, allowFuture: false }),
  paymentMethod: (v, _all, lang) => commonRules.selectOption(v, lang, PAYMENT_METHODS, true),
  description: (v, _all, lang) => commonRules.textarea(v, lang, { required: false, max: 400 }),
};
