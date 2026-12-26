import { commonRules } from './commonRules';

export const INVENTORY_CATEGORIES = ['Medical Equipment', 'Consumables', 'Surgical', 'Office Supplies', 'Sanitation'];
export const UNIT_OPTIONS = ['Pieces', 'Boxes', 'Packs', 'Bottles', 'Litres', 'Kg'];

export const inventorySchema = {
  itemName: (v, _all, lang) => commonRules.required(v, lang),
  category: (v, _all, lang) => commonRules.selectOption(v, lang, INVENTORY_CATEGORIES, true),
  quantity: (v, _all, lang) => commonRules.numberRange(v, lang, { required: true, min: 0, max: 1000000, precision: 0 }),
  unit: (v, _all, lang) => commonRules.selectOption(v, lang, UNIT_OPTIONS, true),
  purchasePrice: (v, _all, lang) => commonRules.numberRange(v, lang, { required: true, min: 0, max: 10000000, precision: 2 }),
  supplier: (v, _all, lang) => commonRules.required(v, lang),
};
