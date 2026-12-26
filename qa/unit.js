/* Pure validation-rule / calculation unit tests, executed inside the browser through Vite. */
import { commonRules, normalizeEmail, getPasswordStrength } from '/src/validation/commonRules.js';
import { getMsg, validationMessages } from '/src/validation/translations.js';
import { patientSchema } from '/src/validation/patientRules.js';
import { billingSchema, computeBillingTotals } from '/src/validation/billingRules.js';
import { appointmentSchema } from '/src/validation/appointmentRules.js';
import { prescriptionSchema } from '/src/validation/prescriptionRules.js';
import { pharmacySchema } from '/src/validation/pharmacyRules.js';
import { doctorSchema } from '/src/validation/doctorRules.js';
import { staffSchema } from '/src/validation/staffRules.js';
import { expenseSchema } from '/src/validation/expenseRules.js';
import { inventorySchema } from '/src/validation/inventoryRules.js';
import { authSchema } from '/src/validation/authRules.js';
import { laboratorySchema } from '/src/validation/laboratoryRules.js';

const results = [];
function ok(cond, msg) { if (!cond) throw new Error(msg); }
function isErr(v) { return typeof v === 'string' && v.length > 0; }
function noErr(v) { return v === null || v === undefined; }
function rule(schema, field, value, all = {}, lang = 'en', ctx = {}) {
  return schema[field](value, all, lang, ctx);
}
function ut(id, module, desc, expected, fn) {
  try {
    const actual = fn();
    results.push({ id, module, desc, expected, actual: actual || 'Observed behaviour matched expectation', status: 'PASS', notes: '' });
  } catch (e) {
    results.push({ id, module, desc, expected, actual: 'Assertion failed: ' + e.message, status: 'FAIL', notes: e.message });
  }
}

/* ---------------- commonRules ---------------- */
ut('U-EMAIL-01', 'Common Rules', 'Valid email formats accepted and normalized', 'null for valid emails; normalizeEmail lowercases and trims', () => {
  for (const v of ['user@example.com', 'USER@Example.COM', ' first.last@sub.example.co.in ']) ok(noErr(commonRules.email(v, 'en')), `rejected valid email ${v}`);
  ok(normalizeEmail(' User@Example.COM ') === 'user@example.com', 'normalizeEmail mismatch');
  return 'user@example.com, USER@Example.COM, padded address accepted; normalization verified';
});
ut('U-EMAIL-02', 'Common Rules', 'Invalid email formats rejected', 'Non-empty error for each malformed email', () => {
  const bad = ['user@', 'user.example.com', 'user name@example.com', '@example.com', 'a@b', 'x'.repeat(95) + '@example.com'];
  bad.forEach((v) => ok(isErr(commonRules.email(v, 'en')), `accepted invalid email ${v}`));
  return `${bad.length} malformed addresses rejected with "Please enter a valid email address."`;
});
ut('U-EMAIL-03', 'Common Rules', 'Empty / whitespace-only email rejected', 'Required message returned', () => {
  ok(commonRules.email('', 'en') === getMsg('en', 'required'), 'empty email not required');
  ok(commonRules.email('   ', 'en') === getMsg('en', 'required'), 'spaces email not required');
  return 'Required error returned for empty and spaces-only values';
});
ut('U-PHONE-01', 'Common Rules', 'Valid Indian mobile formats accepted', 'null for 10-digit numbers starting 6-9, with +91/spacing/punctuation', () => {
  for (const v of ['9876543210', '+91 98765 43210', '(987) 654-3210', '919876543210']) ok(noErr(commonRules.indianPhone(v, 'en')), `rejected valid phone ${v}`);
  return '10-digit, +91, hyphen, parenthesis and 91-prefixed formats accepted';
});
ut('U-PHONE-02', 'Common Rules', 'Invalid phone values rejected', 'Non-empty error for short, wrong prefix, alphabetic, 11-digit, empty values', () => {
  for (const v of ['12345', '5876543210', '98765abc10', '98765432101', '']) ok(isErr(commonRules.indianPhone(v, 'en')), `accepted invalid phone "${v}"`);
  return '5 invalid phone patterns rejected';
});
ut('U-NAME-01', 'Common Rules', 'Name length boundaries', '1 char rejected; 2 and 100 chars accepted; 101 chars rejected; padded name accepted', () => {
  ok(isErr(commonRules.fullName('A', 'en')), '1-char name accepted');
  ok(noErr(commonRules.fullName('Aarav', 'en')), 'valid name rejected');
  ok(noErr(commonRules.fullName('A'.repeat(100), 'en')), '100-char name rejected');
  ok(isErr(commonRules.fullName('A'.repeat(101), 'en')), '101-char name accepted');
  ok(noErr(commonRules.fullName('  Aarav  ', 'en')), 'padded name rejected');
  return 'min/max boundaries verified (1 rejected, 2/100 accepted, 101 rejected)';
});
ut('U-NAME-02', 'Common Rules', 'Bengali and Hindi names accepted', 'null for Bengali and Devanagari names', () => {
  ok(noErr(commonRules.fullName('রাহুল দাস', 'bn')), 'Bengali name rejected');
  ok(noErr(commonRules.fullName('रोहित वर्मा', 'hi')), 'Hindi name rejected');
  return 'Names in Bengali and Hindi scripts accepted';
});
ut('U-NAME-03', 'Common Rules', 'HTML / script / SQL-like / emoji names rejected', 'Non-empty error returned', () => {
  for (const v of ['<script>alert(1)</script>', "Robert'); DROP TABLE patients;--", '😀😀', 'Aarav123']) ok(isErr(commonRules.fullName(v, 'en')), `accepted unsafe name ${v}`);
  return 'Script-like, SQL-like, emoji and digit-containing names rejected';
});
ut('U-NAME-04', 'Common Rules', 'Whitespace-only name rejected', 'Required message', () => {
  ok(commonRules.fullName('   ', 'en') === getMsg('en', 'required'), 'spaces-only name not treated as required');
  return 'Spaces-only input returns required error';
});
ut('U-PIN-01', 'Common Rules', 'PIN code validation', '6 digits, first digit non-zero accepted; otherwise rejected; optional empty allowed', () => {
  ok(noErr(commonRules.pinCode('700016', 'en', false)), 'valid PIN rejected');
  for (const v of ['012345', '70001', '7000167', '70001A']) ok(isErr(commonRules.pinCode(v, 'en', false)), `accepted invalid PIN ${v}`);
  ok(noErr(commonRules.pinCode('', 'en', false)), 'optional empty PIN rejected');
  return 'Valid 700016 accepted; 5 malformed PINs rejected; empty optional allowed';
});
ut('U-DOB-01', 'Common Rules', 'Date of birth: valid, future and age limits', 'Valid past date accepted; future and >120 years rejected', () => {
  ok(noErr(commonRules.dateOfBirth('1990-05-15', 'en')), 'valid DOB rejected');
  ok(isErr(commonRules.dateOfBirth('2030-01-01', 'en')), 'future DOB accepted');
  ok(isErr(commonRules.dateOfBirth('1850-01-01', 'en')), 'age >120 accepted');
  return '1990-05-15 accepted; future and 176-year-old DOB rejected';
});
ut('U-DOB-02', 'Common Rules', 'Impossible calendar dates rejected for DOB', 'Error for 2026-02-30 and 2025-02-29', () => {
  ok(isErr(commonRules.dateOfBirth('2026-02-30', 'en')), 'accepted impossible date 2026-02-30');
  ok(isErr(commonRules.dateOfBirth('2025-02-29', 'en')), 'accepted impossible date 2025-02-29');
  ok(isErr(commonRules.dateOfBirth('2026-13-01', 'en')), 'accepted impossible month 2026-13-01');
  return 'Impossible calendar dates rejected';
});
ut('U-DOB-03', 'Common Rules', 'Leap day accepted', 'null for 2024-02-29', () => {
  ok(noErr(commonRules.dateOfBirth('2024-02-29', 'en')), 'valid leap day rejected');
  return '2024-02-29 accepted';
});
ut('U-DATE-01', 'Common Rules', 'Generic date rules (past/future flags, malformed dates)', 'Flags honoured; malformed/impossible dates rejected', () => {
  ok(isErr(commonRules.validDate('2020-01-01', 'en', { allowPast: false })), 'past allowed when allowPast=false');
  ok(noErr(commonRules.validDate('2020-01-01', 'en', { allowPast: true })), 'past rejected when allowPast=true');
  ok(isErr(commonRules.validDate('2030-01-01', 'en', { allowFuture: false })), 'future allowed when allowFuture=false');
  ok(noErr(commonRules.validDate('2030-01-01', 'en', { allowFuture: true })), 'future rejected when allowFuture=true');
  ok(isErr(commonRules.validDate('not-a-date', 'en')), 'malformed date accepted');
  ok(isErr(commonRules.validDate('2026-02-30', 'en')), 'impossible date 2026-02-30 accepted');
  return 'Past/future flags and malformed/impossible date rejection verified';
});
ut('U-NUM-01', 'Common Rules', 'Numeric rules: bounds, negatives, NaN, empty', 'Zero allowed at min 0; negatives/max overflow/non-numeric rejected', () => {
  ok(noErr(commonRules.numberRange('0', 'en', { min: 0 })), 'zero rejected at min 0');
  ok(isErr(commonRules.numberRange('-1', 'en', { min: 0 })), 'negative accepted');
  ok(isErr(commonRules.numberRange('1001', 'en', { min: 0, max: 1000 })), 'value above max accepted');
  ok(isErr(commonRules.numberRange('1e15', 'en', { min: 0, max: 1000000 })), 'huge value accepted');
  ok(isErr(commonRules.numberRange('Infinity', 'en', { min: 0 })), 'Infinity accepted');
  ok(isErr(commonRules.numberRange('abc', 'en', { min: 0 })), 'text accepted as number');
  ok(isErr(commonRules.numberRange('   ', 'en', { min: 0 })), 'whitespace accepted as number');
  return '0 accepted; -1, overflow, Infinity, text and whitespace rejected';
});
ut('U-NUM-02', 'Common Rules', 'Decimal precision enforcement', '2 decimals accepted, 3 rejected; precision 0 rejects decimals', () => {
  ok(noErr(commonRules.numberRange('10.12', 'en', { precision: 2 })), '2 decimals rejected');
  ok(isErr(commonRules.numberRange('10.123', 'en', { precision: 2 })), '3 decimals accepted at precision 2');
  ok(noErr(commonRules.numberRange('2', 'en', { precision: 0 })), 'integer rejected at precision 0');
  ok(isErr(commonRules.numberRange('1.5', 'en', { precision: 0 })), 'decimal accepted at precision 0');
  return 'Precision limits enforced (10.12 ok, 10.123 rejected, 1.5 rejected at precision 0)';
});
ut('U-TEXT-01', 'Common Rules', 'Textarea length and whitespace rules', 'Required, min/max enforced; valid text accepted', () => {
  ok(commonRules.textarea('', 'en', { required: true, min: 3, max: 300 }) === getMsg('en', 'required'), 'empty required textarea accepted');
  ok(commonRules.textarea('   ', 'en', { required: true }) === getMsg('en', 'required'), 'spaces-only required textarea accepted');
  ok(isErr(commonRules.textarea('ab', 'en', { required: true, min: 3 })), 'too-short text accepted');
  ok(isErr(commonRules.textarea('a'.repeat(301), 'en', { max: 300 })), 'too-long text accepted');
  ok(noErr(commonRules.textarea('Acute viral fever', 'en', { required: true, min: 3, max: 300 })), 'valid text rejected');
  ok(isErr(commonRules.textarea('a'.repeat(401), 'en', { max: 400 })), 'over-limit optional text accepted');
  return 'Required, whitespace, min and max textarea rules verified';
});
ut('U-SELECT-01', 'Common Rules', 'Dropdown option whitelist', 'Value outside allowed options rejected; allowed and optional-empty accepted', () => {
  ok(noErr(commonRules.selectOption('Male', 'en', ['Male', 'Female'], true)), 'allowed option rejected');
  ok(isErr(commonRules.selectOption('Robot', 'en', ['Male', 'Female'], true)), 'unsupported option accepted');
  ok(isErr(commonRules.selectOption('', 'en', ['Male', 'Female'], true)), 'required empty option accepted');
  ok(noErr(commonRules.selectOption('', 'en', ['Male', 'Female'], false)), 'optional empty option rejected');
  return 'Unsupported option "Robot" and empty required selection rejected';
});
ut('U-PWD-01', 'Common Rules', 'Password strength rule', 'Weak password rejected; strong password accepted; score 5 for strong input', () => {
  ok(isErr(commonRules.password('weak', 'en')), 'weak password accepted');
  ok(noErr(commonRules.password('Strong@123', 'en')), 'strong password rejected');
  ok(getPasswordStrength('Strong@123') === 5, 'strength score for Strong@123 is not 5');
  ok(getPasswordStrength('abc') === 1, 'strength score for abc is not 1 (lowercase only)');
  return 'Weak rejected, Strong@123 accepted with strength score 5';
});

/* ---------------- translations ---------------- */
ut('U-I18N-01', 'Translations', 'All translation keys present in English, Bengali and Hindi', 'Same key set in all three dictionaries; every message non-empty', () => {
  const en = Object.keys(validationMessages.en);
  for (const lang of ['bn', 'hi']) {
    for (const k of en) {
      ok(k in validationMessages[lang], `${lang} missing key ${k}`);
      const msg = getMsg(lang, k, 1);
      ok(typeof msg === 'string' && msg.trim().length > 0, `${lang}.${k} returned empty`);
    }
  }
  const bnExtra = Object.keys(validationMessages.bn).filter((k) => !en.includes(k));
  ok(bnExtra.length === 0, `bn has extra keys: ${bnExtra.join(',')}`);
  return `${en.length} keys verified across en/bn/hi; no missing or empty messages`;
});
ut('U-I18N-02', 'Translations', 'Unknown language/key fallback', 'Unknown language falls back to English; unknown key returns default', () => {
  ok(getMsg('xx', 'required') === validationMessages.en.required, 'unknown language did not fall back to English');
  ok(getMsg('en', 'noSuchKey') === 'Invalid value.', 'unknown key fallback mismatch');
  return 'Fallbacks verified (unknown language -> English, unknown key -> "Invalid value.")';
});
ut('U-I18N-03', 'Translations', 'Bengali and Hindi messages use native scripts', 'bn email message contains Bengali characters; hi email message contains Devanagari', () => {
  ok(/[\u0980-\u09FF]/.test(getMsg('bn', 'email')), 'bn email message is not Bengali');
  ok(/[\u0900-\u097F]/.test(getMsg('hi', 'email')), 'hi email message is not Hindi');
  return 'Native-script rendering verified for bn and hi';
});

/* ---------------- billing calculations & schema ---------------- */
ut('U-BILL-01', 'Billing', 'Seed invoice totals: fee 1200 + extra 300 - discount 100 + 5% tax', 'subtotal 1500, tax 70, total 1470, due 0 for paid 1470', () => {
  const t = computeBillingTotals({ consultationFee: '1200', additionalCharges: '300', discount: '100', taxPercent: '5', paidAmount: '1470' });
  ok(t.subtotal === 1500, `subtotal ${t.subtotal}`); ok(t.taxAmount === 70, `tax ${t.taxAmount}`);
  ok(t.total === 1470, `total ${t.total}`); ok(t.due === 0, `due ${t.due}`);
  return 'subtotal 1500, tax 70, total 1470, due 0';
});
ut('U-BILL-02', 'Billing', 'Totals with empty values and with 18% tax', 'Empty values -> 0; fee 1000, discount 100, tax 18 -> total 1062, due 1062', () => {
  const z = computeBillingTotals({});
  ok(z.total === 0 && z.due === 0, 'empty values did not produce zero totals');
  const t = computeBillingTotals({ consultationFee: '1000', discount: '100', taxPercent: '18', paidAmount: '0' });
  ok(t.total === 1062, `expected total 1062, got ${t.total}`);
  ok(t.due === 1062, `expected due 1062, got ${t.due}`);
  return 'Empty -> 0; 900 taxable + 18% = 1062 total, due 1062';
});
ut('U-BILL-03', 'Billing', 'Rounding of tax and total to 2 decimal places', 'fee 999.99, tax 18 -> tax 180, total 1179.99', () => {
  const t = computeBillingTotals({ consultationFee: '999.99', taxPercent: '18' });
  ok(t.taxAmount === 180, `tax ${t.taxAmount}`); ok(t.total === 1179.99, `total ${t.total}`);
  return 'tax 180, total 1179.99';
});
ut('U-BILL-04', 'Billing', 'Billing schema rejects negative fee/additional charges and tax > 100', 'Errors returned for each invalid value', () => {
  const base = { consultationFee: '1000', additionalCharges: '0', discount: '0', taxPercent: '5', paidAmount: '0', invoiceNumber: 'X', patientId: 'P', paymentMethod: 'UPI', paymentStatus: 'Paid' };
  const val = (over) => { const v = { ...base, ...over }; return { fee: rule(billingSchema, 'consultationFee', v.consultationFee, v), extra: rule(billingSchema, 'additionalCharges', v.additionalCharges, v), tax: rule(billingSchema, 'taxPercent', v.taxPercent, v) }; };
  ok(isErr(val({ consultationFee: '-1' }).fee), 'negative consultation fee accepted');
  ok(isErr(val({ additionalCharges: '-5' }).extra), 'negative additional charge accepted');
  ok(isErr(val({ taxPercent: '101' }).tax), 'tax > 100 accepted');
  ok(noErr(val({}).fee) && noErr(val({}).extra) && noErr(val({}).tax), 'valid baseline values rejected');
  return 'Negative fee, negative additional charge and 101% tax rejected';
});
ut('U-BILL-05', 'Billing', 'Discount cannot exceed subtotal; paid cannot exceed net payable', 'Both cross-field checks return errors', () => {
  const v = { consultationFee: '1000', additionalCharges: '200', discount: '1300', taxPercent: '5', paidAmount: '0', patientId: 'P', invoiceNumber: 'X', paymentMethod: 'UPI', paymentStatus: 'Paid' };
  ok(isErr(rule(billingSchema, 'discount', '1300', v)), 'discount 1300 > subtotal 1200 accepted');
  ok(noErr(rule(billingSchema, 'discount', '1200', v)), 'discount equal to subtotal rejected');
  const v2 = { ...v, discount: '100', paidAmount: '1200' };
  ok(isErr(rule(billingSchema, 'paidAmount', '1200', v2)), 'paid 1200 > total 1155 accepted');
  ok(noErr(rule(billingSchema, 'paidAmount', '1155', v2)), 'paid equal to total rejected');
  return 'Discount 1300 rejected, 1200 accepted; paid 1200 rejected, 1155 accepted (total 1155)';
});
ut('U-BILL-06', 'Billing', 'Duplicate invoice number rejected on create, allowed for self on edit', 'Duplicate error for new record and for other record; null when editing same id', () => {
  const existing = [{ id: 'INV-1', invoiceNumber: 'INV-2026-001' }, { id: 'INV-2', invoiceNumber: 'INV-2026-002' }];
  ok(isErr(rule(billingSchema, 'invoiceNumber', 'inv-2026-001', {}, 'en', { existing })), 'duplicate invoice number accepted on create');
  ok(noErr(rule(billingSchema, 'invoiceNumber', 'INV-2026-001', { id: 'INV-1' }, 'en', { existing })), 'editing invoice with unchanged number rejected');
  ok(isErr(rule(billingSchema, 'invoiceNumber', 'INV-2026-002', { id: 'INV-1' }, 'en', { existing })), 'editing invoice to another invoice number accepted');
  return 'Duplicate create rejected; self-edit allowed; collision with another invoice rejected';
});
ut('U-BILL-07', 'Billing', 'Invalid payment method and payment status rejected', 'Errors for unsupported method/status values', () => {
  const v = { consultationFee: '100', additionalCharges: '0', discount: '0', taxPercent: '0', paidAmount: '0', patientId: 'P', invoiceNumber: 'X' };
  ok(isErr(rule(billingSchema, 'paymentMethod', 'Bitcoin', v)), 'unsupported payment method accepted');
  ok(isErr(rule(billingSchema, 'paymentStatus', 'Settled', v)), 'unsupported payment status accepted');
  ok(noErr(rule(billingSchema, 'paymentMethod', 'UPI', v)) && noErr(rule(billingSchema, 'paymentStatus', 'Partial', v)), 'valid method/status rejected');
  return 'Unsupported method "Bitcoin" and status "Settled" rejected';
});

/* ---------------- patient / appointment schemas ---------------- */
ut('U-PAT-01', 'Patients', 'Duplicate patient email and phone rejected; self-edit allowed', 'Duplicate error for existing email/phone on create; null when id matches', () => {
  const existing = [{ id: 'PAT-1', email: 'a@example.com', phone: '9876543210' }];
  const ctx = { existing };
  ok(isErr(rule(patientSchema, 'email', 'A@Example.com', {}, 'en', ctx)), 'duplicate email accepted');
  ok(isErr(rule(patientSchema, 'phone', '+91 98765 43210', {}, 'en', ctx)), 'duplicate phone accepted');
  ok(noErr(rule(patientSchema, 'email', 'new@example.com', {}, 'en', ctx)), 'unique email rejected');
  ok(noErr(rule(patientSchema, 'email', 'a@example.com', { id: 'PAT-1' }, 'en', ctx)), 'self email rejected on edit');
  ok(noErr(rule(patientSchema, 'phone', '9876543210', { id: 'PAT-1' }, 'en', ctx)), 'self phone rejected on edit');
  return 'Cross-record duplicates rejected; unique and self-edit values accepted';
});
ut('U-PAT-02', 'Patients', 'Unsupported gender / blood group rejected by schema', 'Errors returned for invalid values', () => {
  ok(isErr(rule(patientSchema, 'gender', 'Robot', {})), 'invalid gender accepted');
  ok(isErr(rule(patientSchema, 'bloodGroup', 'ZZ+', {})), 'unsupported blood group ZZ+ accepted');
  ok(noErr(rule(patientSchema, 'gender', 'Female', {})) && noErr(rule(patientSchema, 'bloodGroup', 'AB-', {})), 'valid option rejected');
  return 'Unsupported gender and blood group ZZ+ rejected';
});
ut('U-APT-01', 'Appointments', 'End time must be after start time; past dates restricted by status', 'Errors for end<=start and past date when Scheduled; past allowed when Completed/Cancelled', () => {
  const base = { patientId: 'P', doctorId: 'D', department: 'Cardiology', date: '2027-01-05', startTime: '10:00', endTime: '10:30', consultationType: 'In-Person', status: 'Scheduled' };
  ok(isErr(rule(appointmentSchema, 'endTime', '10:00', base)), 'end == start accepted');
  ok(isErr(rule(appointmentSchema, 'endTime', '09:30', base)), 'end < start accepted');
  ok(noErr(rule(appointmentSchema, 'endTime', '10:30', base)), 'valid end time rejected');
  ok(isErr(rule(appointmentSchema, 'date', '2020-01-01', base)), 'past date accepted for Scheduled');
  ok(noErr(rule(appointmentSchema, 'date', '2020-01-01', { ...base, status: 'Completed' })), 'past date rejected for Completed');
  ok(noErr(rule(appointmentSchema, 'date', '2020-01-01', { ...base, status: 'Cancelled' })), 'past date rejected for Cancelled');
  ok(noErr(rule(appointmentSchema, 'date', '2027-12-31', base)), 'future date rejected');
  return 'endTime 10:00/09:30 rejected, 10:30 accepted; past date rejected for Scheduled, allowed for Completed/Cancelled';
});
ut('U-APT-02', 'Appointments', 'Required selections and whitelisted options enforced', 'Errors for missing patient/doctor, wrong department, invalid status/type', () => {
  const base = { patientId: 'P', doctorId: 'D', department: 'Cardiology', date: '2027-01-05', startTime: '10:00', endTime: '10:30', consultationType: 'In-Person', status: 'Scheduled' };
  ok(isErr(rule(appointmentSchema, 'patientId', '', base)), 'empty patient accepted');
  ok(isErr(rule(appointmentSchema, 'doctorId', '', base)), 'empty doctor accepted');
  ok(isErr(rule(appointmentSchema, 'department', 'Astrology', base)), 'invalid department accepted');
  ok(isErr(rule(appointmentSchema, 'status', 'Teleported', base)), 'invalid status accepted');
  ok(isErr(rule(appointmentSchema, 'consultationType', 'Hologram', base)), 'invalid consultation type accepted');
  ok(noErr(rule(appointmentSchema, 'status', 'Rescheduled', base)), 'valid status Rescheduled rejected');
  return 'Missing patient/doctor and invalid department/status/type rejected';
});

/* ---------------- prescription / pharmacy schemas ---------------- */
ut('U-PRES-01', 'Prescriptions', 'Duration boundaries and follow-up date rules', 'Duration 0, 366 and 1.5 rejected, 5 accepted; past follow-up rejected, empty accepted', () => {
  for (const d of ['0', '366', '1.5', '-3']) ok(isErr(rule(prescriptionSchema, 'duration', d, {})), `duration ${d} accepted`);
  ok(noErr(rule(prescriptionSchema, 'duration', '5', {})), 'duration 5 rejected');
  ok(isErr(rule(prescriptionSchema, 'followUpDate', '2020-01-01', {})), 'past follow-up accepted');
  ok(noErr(rule(prescriptionSchema, 'followUpDate', '', {})), 'empty follow-up rejected');
  const today = new Date().toISOString().slice(0, 10);
  ok(noErr(rule(prescriptionSchema, 'followUpDate', today, {})), 'today follow-up rejected');
  return 'duration 0/366/1.5/-3 rejected, 5 accepted; past follow-up rejected; empty and today accepted';
});
ut('U-PRES-02', 'Prescriptions', 'Diagnosis, medicine, dosage and frequency validation', 'Whitespace-only/short diagnosis rejected; 1-char medicine rejected; missing dosage/frequency rejected', () => {
  ok(rule(prescriptionSchema, 'diagnosis', '   ', {}) === getMsg('en', 'required'), 'spaces-only diagnosis accepted');
  ok(isErr(rule(prescriptionSchema, 'diagnosis', 'ab', {})), '2-char diagnosis accepted');
  ok(isErr(rule(prescriptionSchema, 'diagnosis', 'a'.repeat(301), {})), '301-char diagnosis accepted');
  ok(isErr(rule(prescriptionSchema, 'medicineName', 'A', {})), '1-char medicine name accepted');
  ok(isErr(rule(prescriptionSchema, 'dosage', '', {})), 'empty dosage accepted');
  ok(isErr(rule(prescriptionSchema, 'frequency', '', {})), 'empty frequency accepted');
  ok(isErr(rule(prescriptionSchema, 'frequency', 'Hourly-ish', {})), 'invalid frequency accepted');
  ok(noErr(rule(prescriptionSchema, 'diagnosis', 'Acute viral fever', {})) && noErr(rule(prescriptionSchema, 'medicineName', 'Paracetamol', {})) && noErr(rule(prescriptionSchema, 'frequency', 'Twice daily', {})), 'valid values rejected');
  return 'Invalid diagnosis/medicineName/dosage/frequency rejected; valid values accepted';
});
ut('U-PHM-01', 'Pharmacy', 'Selling price below purchase price rejected; selling equal allowed', 'Errors for selling<purchase; null when equal', () => {
  ok(isErr(rule(pharmacySchema, 'sellingPrice', '40', { purchasePrice: '50' })), 'selling 40 < purchase 50 accepted');
  ok(noErr(rule(pharmacySchema, 'sellingPrice', '50', { purchasePrice: '50' })), 'selling equal to purchase rejected');
  ok(noErr(rule(pharmacySchema, 'sellingPrice', '60', { purchasePrice: '50' })), 'selling above purchase rejected');
  return 'selling 40 rejected; 50 and 60 accepted (purchase 50)';
});
ut('U-PHM-02', 'Pharmacy', 'Expiry date, stock quantity and batch rules', 'Past expiry rejected; decimal/negative stock rejected; duplicate batch rejected', () => {
  ok(isErr(rule(pharmacySchema, 'expiryDate', '2020-01-01', {})), 'past expiry accepted');
  ok(noErr(rule(pharmacySchema, 'expiryDate', '2030-01-01', {})), 'future expiry rejected');
  ok(isErr(rule(pharmacySchema, 'expiryDate', '2026-02-30', {})), 'impossible expiry date accepted');
  ok(isErr(rule(pharmacySchema, 'stockQuantity', '1.5', {})), 'decimal stock accepted');
  ok(isErr(rule(pharmacySchema, 'stockQuantity', '-1', {})), 'negative stock accepted');
  const ctx = { existing: [{ id: 'MED-1', batchNumber: 'B-01' }] };
  ok(isErr(rule(pharmacySchema, 'batchNumber', 'b-01', {}, 'en', ctx)), 'duplicate batch accepted');
  ok(noErr(rule(pharmacySchema, 'batchNumber', 'B-01', { id: 'MED-1' }, 'en', ctx)), 'self-edit batch rejected');
  return 'Past/impossible expiry, decimal/negative stock and duplicate batch rejected';
});

/* ---------------- doctor / staff schemas ---------------- */
ut('U-DOC-01', 'Doctors', 'Experience, fee, availability and duplicate contact rules', 'Experience 0/70 accepted, 71 and -1 rejected; fee -1 rejected; invalid availability and duplicates rejected', () => {
  ok(noErr(rule(doctorSchema, 'experience', '0', {})) && noErr(rule(doctorSchema, 'experience', '70', {})), 'valid experience 0/70 rejected');
  ok(isErr(rule(doctorSchema, 'experience', '71', {})) && isErr(rule(doctorSchema, 'experience', '-1', {})), 'invalid experience accepted');
  ok(isErr(rule(doctorSchema, 'consultationFee', '-1', {})), 'negative fee accepted');
  ok(isErr(rule(doctorSchema, 'availability', 'Sleeping', {})), 'invalid availability accepted');
  const ctx = { existing: [{ id: 'DOC-1', email: 'a@clinic.in', phone: '9811122334' }] };
  ok(isErr(rule(doctorSchema, 'email', 'A@clinic.in', {}, 'en', ctx)), 'duplicate doctor email accepted');
  ok(isErr(rule(doctorSchema, 'phone', '9811122334', {}, 'en', ctx)), 'duplicate doctor phone accepted');
  return 'Experience/fee/availability bounds and duplicate email/phone checks verified';
});
ut('U-STF-01', 'Staff', 'Joining date, salary, designation and duplicate email rules', 'Future joining rejected; negative salary rejected; invalid designation rejected; duplicate email rejected', () => {
  ok(isErr(rule(staffSchema, 'joiningDate', '2030-01-01', {})), 'future joining date accepted');
  ok(noErr(rule(staffSchema, 'joiningDate', '2024-01-15', {})), 'past joining date rejected');
  ok(isErr(rule(staffSchema, 'salary', '-1', {})), 'negative salary accepted');
  ok(noErr(rule(staffSchema, 'salary', '30000', {})), 'valid salary rejected');
  ok(isErr(rule(staffSchema, 'designation', 'Wizard', {})), 'invalid designation accepted');
  const ctx = { existing: [{ id: 'STF-1', email: 'a@clinic.in' }] };
  ok(isErr(rule(staffSchema, 'email', 'a@clinic.in', {}, 'en', ctx)), 'duplicate staff email accepted');
  return 'Future joining, negative salary, invalid designation and duplicate email rejected';
});

/* ---------------- expense / inventory / auth ---------------- */
ut('U-EXP-01', 'Expenses', 'Amount, date, category and payment method rules', 'Amount 0/-5/over max rejected, 0.01 accepted; future date rejected; invalid category/method rejected', () => {
  ok(isErr(rule(expenseSchema, 'amount', '0', {})), 'amount 0 accepted (min 0.01)');
  ok(isErr(rule(expenseSchema, 'amount', '-5', {})), 'negative amount accepted');
  ok(isErr(rule(expenseSchema, 'amount', '10000001', {})), 'amount above max accepted');
  ok(noErr(rule(expenseSchema, 'amount', '0.01', {})), 'amount 0.01 rejected');
  ok(noErr(rule(expenseSchema, 'amount', '1250.50', {})), 'amount 1250.50 rejected');
  ok(isErr(rule(expenseSchema, 'date', '2030-01-01', {})), 'future expense date accepted');
  ok(isErr(rule(expenseSchema, 'category', 'Bribes', {})), 'invalid category accepted');
  ok(isErr(rule(expenseSchema, 'paymentMethod', 'Gold', {})), 'invalid payment method accepted');
  return 'Amount/date/category/payment-method rules verified';
});
ut('U-INV-01', 'Inventory', 'Quantity, price, supplier and unit rules', 'Quantity 0 accepted; -1 and 1.5 rejected; negative price rejected; empty supplier rejected; invalid unit rejected', () => {
  ok(noErr(rule(inventorySchema, 'quantity', '0', {})), 'quantity 0 rejected');
  ok(isErr(rule(inventorySchema, 'quantity', '-1', {})), 'negative quantity accepted');
  ok(isErr(rule(inventorySchema, 'quantity', '1.5', {})), 'decimal quantity accepted');
  ok(isErr(rule(inventorySchema, 'purchasePrice', '-1', {})), 'negative purchase price accepted');
  ok(rule(inventorySchema, 'supplier', '   ', {}) === getMsg('en', 'required'), 'whitespace-only supplier accepted');
  ok(isErr(rule(inventorySchema, 'unit', 'Barrels', {})), 'invalid unit accepted');
  ok(noErr(rule(inventorySchema, 'quantity', '50', {})) && noErr(rule(inventorySchema, 'unit', 'Pieces', {})), 'valid quantity/unit rejected');
  return 'Inventory rules verified';
});
ut('U-AUTH-01', 'Demo Auth', 'Password confirmation, password strength and email rules', 'Mismatch and weak password rejected; valid combination accepted', () => {
  const vals = { email: 'admin@clinic.in', password: 'Strong@123', confirmPassword: 'Strong@123' };
  ok(isErr(rule(authSchema, 'confirmPassword', 'Different@1', vals)), 'mismatched confirm password accepted');
  ok(noErr(rule(authSchema, 'confirmPassword', 'Strong@123', vals)), 'matching confirm password rejected');
  ok(isErr(rule(authSchema, 'password', 'weak', vals)), 'weak password accepted');
  ok(isErr(rule(authSchema, 'email', 'bad', vals)), 'invalid email accepted');
  ok(noErr(rule(authSchema, 'email', 'admin@clinic.in', vals)) && noErr(rule(authSchema, 'password', 'Strong@123', vals)), 'valid credentials rejected');
  return 'Mismatch, weak password and invalid email rejected; valid combination accepted';
});
ut('U-LAB-01', 'Laboratory', 'Lab test required fields, price bounds and option whitelist', 'Missing name/category/patient rejected; negative/decimal price rejected; invalid statuses rejected', () => {
  const base = { testName: 'CBC', testCategory: 'Hematology', patientId: 'PAT-1', testPrice: '450', sampleStatus: 'Collected', resultStatus: 'Pending' };
  ok(rule(laboratorySchema, 'testName', '   ', base) === getMsg('en', 'required'), 'whitespace test name accepted');
  ok(isErr(rule(laboratorySchema, 'testCategory', 'Astrology', base)), 'invalid test category accepted');
  ok(isErr(rule(laboratorySchema, 'patientId', '', base)), 'missing patient accepted');
  ok(isErr(rule(laboratorySchema, 'testPrice', '-10', base)), 'negative test price accepted');
  ok(isErr(rule(laboratorySchema, 'testPrice', '10.999', base)), '3-decimal price accepted');
  ok(isErr(rule(laboratorySchema, 'sampleStatus', 'Lost', base)), 'invalid sample status accepted');
  ok(isErr(rule(laboratorySchema, 'resultStatus', 'Approved', base)), 'invalid result status accepted');
  ok(noErr(rule(laboratorySchema, 'testPrice', '450.50', base)) && noErr(rule(laboratorySchema, 'sampleStatus', 'In Lab', base)) && noErr(rule(laboratorySchema, 'resultStatus', 'Completed', base)), 'valid values rejected');
  return 'Lab test rules verified';
});

/*__END__*/

document.getElementById('out').textContent = `${results.length} unit tests finished (${results.filter((r) => r.status === 'FAIL').length} failed)`;
window.__unitResults = results;
window.__unitDone = true;
