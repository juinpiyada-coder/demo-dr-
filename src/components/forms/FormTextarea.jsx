import FormField from './FormField';

export default function FormTextarea({
  label,
  name,
  value,
  onChange,
  onBlur,
  error,
  touched,
  required,
  placeholder,
  rows = 3,
  maxLength = 500,
}) {
  const hasError = Boolean(error);
  const len = (value ?? '').length;

  return (
    <FormField label={label} name={name} required={required} error={error}>
      <div className="relative">
        <textarea
          id={name}
          name={name}
          rows={rows}
          value={value ?? ''}
          onChange={(e) => onChange(name, e.target.value)}
          onBlur={() => onBlur && onBlur(name)}
          placeholder={placeholder}
          aria-invalid={hasError}
          aria-describedby={hasError ? `${name}-error` : undefined}
          className={`w-full rounded-lg border bg-white px-3.5 py-2 text-sm text-slate-900 transition-colors focus:outline-none focus:ring-2 ${
            hasError
              ? 'border-red-500 focus:border-red-500 focus:ring-red-200'
              : touched && !hasError && len > 0
              ? 'border-emerald-500 focus:border-emerald-500 focus:ring-emerald-100'
              : 'border-slate-300 focus:border-sky-500 focus:ring-sky-100'
          }`}
        />
        <span className="mt-0.5 block text-right text-[11px] text-slate-400">
          {len}/{maxLength}
        </span>
      </div>
    </FormField>
  );
}
