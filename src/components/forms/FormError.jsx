import { AlertCircle } from 'lucide-react';

export default function FormError({ error, id }) {
  if (!error) return null;
  return (
    <p id={id} role="alert" className="mt-1 flex items-center gap-1.5 text-xs font-medium text-red-600">
      <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{error}</span>
    </p>
  );
}
