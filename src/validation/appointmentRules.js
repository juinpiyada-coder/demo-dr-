import { commonRules, isEmpty } from './commonRules';
import { DEPARTMENT_OPTIONS } from './doctorRules';
import { getMsg } from './translations';

export const CONSULTATION_TYPES = ['In-Person', 'Video', 'Follow-Up', 'Emergency'];
export const APPOINTMENT_STATUSES = ['Scheduled', 'Completed', 'Cancelled', 'Rescheduled'];

export const appointmentSchema = {
  patientId: (v, _all, lang) => commonRules.required(v, lang),
  doctorId: (v, _all, lang) => commonRules.required(v, lang),
  department: (v, _all, lang) => commonRules.selectOption(v, lang, DEPARTMENT_OPTIONS, true),
  date: (v, all, lang) => {
    const allowPast = all.status === 'Completed' || all.status === 'Cancelled';
    return commonRules.validDate(v, lang, { required: true, allowPast, allowFuture: true });
  },
  startTime: (v, _all, lang) => commonRules.required(v, lang),
  endTime: (v, all, lang) => {
    if (isEmpty(v)) return getMsg(lang, 'required');
    if (all.startTime && v <= all.startTime) return getMsg(lang, 'endTimeBeforeStart');
    return null;
  },
  consultationType: (v, _all, lang) => commonRules.selectOption(v, lang, CONSULTATION_TYPES, true),
  status: (v, _all, lang) => commonRules.selectOption(v, lang, APPOINTMENT_STATUSES, true),
};
