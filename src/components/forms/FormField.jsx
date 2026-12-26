import FormError from './FormError';

export default function FormField({ label, name, required, error, hint, children }) {
  const errorId = `${name}-error`;
  return (
    <div className="flex flex-col">
      {label && (
        <label htmlFor={name} className="mb-1.5 text-sm font-medium text-slate-700">
          {label}
          {required && <span className="ml-1 text-red-500" aria-hidden="true">*</span>}
        </label>
      )}
      {children}
      <div className="min-h-[1.25rem]">
        {error ? (
          <FormError error={error} id={errorId} />
        ) : hint ? (
          <p className="mt-1 text-xs text-slate-500">{hint}</p>
        ) : null}
      </div>
    </div>
  );
}
