import { useState } from 'react';
import { Eye, EyeOff, AlertCircle } from 'lucide-react';
import FormField from './FormField';

export default function FormInput({
  label,
  name,
  type = 'text',
  value,
  onChange,
  onBlur,
  error,
  touched,
  required,
  placeholder,
  disabled,
  min,
  max,
  step,
  hint,
}) {
  const [showPwd, setShowPwd] = useState(false);
  const isPassword = type === 'password';
  const inputType = isPassword && showPwd ? 'text' : type;
  const hasError = Boolean(error);
  const isValid = touched && !hasError && value !== '' && value !== undefined && value !== null;

  return (
    <FormField label={label} name={name} required={required} error={error} hint={hint}>
      <div className="relative">
        <input
          id={name}
          name={name}
          type={inputType}
          value={value ?? ''}
          onChange={(e) => onChange(name, e.target.value)}
          onBlur={() => onBlur && onBlur(name)}
          placeholder={placeholder}
          disabled={disabled}
          min={min}
          max={max}
          step={step}
          aria-invalid={hasError}
          aria-describedby={hasError ? `${name}-error` : undefined}
          className={`w-full rounded-lg border bg-white px-3.5 py-2 text-sm text-slate-900 transition-colors focus:outline-none focus:ring-2 ${
            isPassword || hasError ? 'pr-10' : ''
          } ${
            hasError
              ? 'border-red-500 focus:border-red-500 focus:ring-red-200'
              : isValid
              ? 'border-emerald-500 focus:border-emerald-500 focus:ring-emerald-100'
              : 'border-slate-300 focus:border-sky-500 focus:ring-sky-100'
          } disabled:bg-slate-100 disabled:text-slate-500`}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPwd((s) => !s)}
            aria-label={showPwd ? 'Hide password' : 'Show password'}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
          >
            {showPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        )}
        {!isPassword && hasError && (
          <AlertCircle className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-red-500" />
        )}
      </div>
    </FormField>
  );
}
