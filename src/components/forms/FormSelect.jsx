import FormField from './FormField';

export default function FormSelect({
  label,
  name,
  value,
  onChange,
  onBlur,
  options = [],
  error,
  touched,
  required,
  placeholder = 'Select an option...',
  disabled,
}) {
  const hasError = Boolean(error);
  const isValid = touched && !hasError && Boolean(value);

  return (
    <FormField label={label} name={name} required={required} error={error}>
      <select
        id={name}
        name={name}
        value={value ?? ''}
        onChange={(e) => onChange(name, e.target.value)}
        onBlur={() => onBlur && onBlur(name)}
        disabled={disabled}
        aria-invalid={hasError}
        aria-describedby={hasError ? `${name}-error` : undefined}
        className={`w-full rounded-lg border bg-white px-3.5 py-2 text-sm text-slate-900 transition-colors focus:outline-none focus:ring-2 ${
          hasError
            ? 'border-red-500 focus:border-red-500 focus:ring-red-200'
            : isValid
            ? 'border-emerald-500 focus:border-emerald-500 focus:ring-emerald-100'
            : 'border-slate-300 focus:border-sky-500 focus:ring-sky-100'
        } disabled:bg-slate-100`}
      >
        <option value="">{placeholder}</option>
        {options.map((opt) => {
          const val = typeof opt === 'object' ? opt.value : opt;
          const lbl = typeof opt === 'object' ? opt.label : opt;
          return (
            <option key={val} value={val}>
              {lbl}
            </option>
          );
        })}
      </select>
    </FormField>
  );
}
