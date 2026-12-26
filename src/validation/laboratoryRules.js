import { commonRules } from './commonRules';

export const TEST_CATEGORIES = ['Hematology', 'Biochemistry', 'Microbiology', 'Radiology', 'Pathology'];
export const SAMPLE_STATUSES = ['Collected', 'Pending', 'In Lab', 'Rejected'];
export const RESULT_STATUSES = ['Pending', 'In Progress', 'Completed', 'Verified'];

export const laboratorySchema = {
  testName: (v, _all, lang) => commonRules.required(v, lang),
  testCategory: (v, _all, lang) => commonRules.selectOption(v, lang, TEST_CATEGORIES, true),
  patientId: (v, _all, lang) => commonRules.required(v, lang),
  testPrice: (v, _all, lang) => commonRules.numberRange(v, lang, { required: true, min: 0, max: 100000, precision: 2 }),
  sampleStatus: (v, _all, lang) => commonRules.selectOption(v, lang, SAMPLE_STATUSES, true),
  resultStatus: (v, _all, lang) => commonRules.selectOption(v, lang, RESULT_STATUSES, true),
};
