import { useState, useEffect } from 'react';
import { CheckSquare, Square } from 'lucide-react';

const QA_ITEMS = [
  'Empty submission prevented on all forms',
  'Invalid email rejected (user@, user.example.com, spaces)',
  'Invalid Indian phone number rejected (+91 / 10-digit)',
  'Incorrect / impossible calendar dates rejected',
  'Future date of birth & future joining/expense dates rejected',
  'Negative numbers rejected for fees, prices, quantities',
  'Decimal values outside permitted precision rejected',
  'Extremely long text (> maxLength) rejected',
  'Invalid special characters rejected in names',
  'Invalid dropdown / placeholder values rejected',
  'Duplicate records (email, phone, invoice, batch) rejected',
  'Missing required fields highlighted & focused',
  'Incorrect date/time ranges (endTime <= startTime) rejected',
  'Incorrect financial calculations (discount > subtotal, paid > total) rejected',
  'Bengali input supported & validated',
  'Hindi input supported & validated',
  'English input supported & validated',
  'Valid submission updates state & shows toast',
  'Keyboard navigation & Tab order verified',
  'Enter-key submission & error focus management verified',
  'Mobile form layouts & Modal form validation verified',
  'Browser refresh & localStorage persistence verified',
];

export default function QaChecklistPage() {
  const [checked, setChecked] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('clinic_erp_qa_checks') || '{}');
    } catch {
      return {};
    }
  });

  useEffect(() => {
    localStorage.setItem('clinic_erp_qa_checks', JSON.stringify(checked));
  }, [checked]);

  const toggle = (idx) => setChecked((prev) => ({ ...prev, [idx]: !prev[idx] }));
  const completedCount = Object.values(checked).filter(Boolean).length;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">Validation QA Checklist</h2>
          <p className="mt-1 text-sm text-slate-500">
            Verify every form against all mandatory validation & UX criteria.
          </p>
        </div>
        <span className="rounded-full bg-sky-50 px-3.5 py-1 text-sm font-semibold text-sky-700">
          {completedCount} / {QA_ITEMS.length} Verified
        </span>
      </div>

      <div className="divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white shadow-xs">
        {QA_ITEMS.map((item, idx) => {
          const isDone = Boolean(checked[idx]);
          return (
            <button
              key={idx}
              type="button"
              onClick={() => toggle(idx)}
              className="flex w-full items-center gap-3 px-5 py-3.5 text-left text-sm transition hover:bg-slate-50"
            >
              {isDone ? (
                <CheckSquare className="h-5 w-5 shrink-0 text-emerald-600" />
              ) : (
                <Square className="h-5 w-5 shrink-0 text-slate-300" />
              )}
              <span className={isDone ? 'text-slate-400 line-through' : 'text-slate-800'}>{item}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
