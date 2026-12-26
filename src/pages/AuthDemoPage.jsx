import FormInput from '../components/forms/FormInput';
import FormSubmitButton from '../components/forms/FormSubmitButton';
import { useClinic } from '../context/ClinicContext';
import { useValidatedForm } from '../hooks/useValidatedForm';
import { authSchema } from '../validation/authRules';
import { getPasswordStrength, normalizeEmail } from '../validation/commonRules';

export default function AuthDemoPage() {
  const { lang, setDemoUser, showToast } = useClinic();
  const { values, errors, touched, formRef, handleChange, handleBlur, handleSubmit } = useValidatedForm({
    initialValues: { email: '', password: '', confirmPassword: '' },
    schema: authSchema,
    lang,
    onSubmit: (vals) => {
      const user = { email: normalizeEmail(vals.email), role: 'Clinic Admin (Demo)' };
      localStorage.setItem('clinic_erp_demo_user', JSON.stringify(user));
      setDemoUser(user);
      showToast('Demo account updated!');
    },
  });

  const strength = getPasswordStrength(values.password);
  const strengthLabels = ['Very Weak', 'Weak', 'Fair', 'Good', 'Strong', 'Very Strong'];
  const strengthColors = ['bg-slate-200', 'bg-red-500', 'bg-orange-500', 'bg-amber-500', 'bg-lime-500', 'bg-emerald-500'];

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">Demo Authentication</h2>
        <p className="mt-1 text-sm text-slate-500">
          Frontend-only demonstration. Do not use real credentials or claim production security.
        </p>
      </div>

      <form ref={formRef} onSubmit={handleSubmit} noValidate className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <FormInput label="Email Address" name="email" type="email" value={values.email} onChange={handleChange} onBlur={handleBlur} error={errors.email} touched={touched.email} required placeholder="admin@clinic.in" />
        <FormInput label="Password" name="password" type="password" value={values.password} onChange={handleChange} onBlur={handleBlur} error={errors.password} touched={touched.password} required />

        {/* Password Strength Meter */}
        <div className="space-y-1">
          <div className="flex gap-1.5">
            {[1, 2, 3, 4, 5].map((level) => (
              <div
                key={level}
                className={`h-1.5 flex-1 rounded-full transition-colors ${
                  strength >= level ? strengthColors[strength] : 'bg-slate-200'
                }`}
              />
            ))}
          </div>
          <p className="text-xs text-slate-500">Strength: {strengthLabels[strength]}</p>
        </div>

        <FormInput label="Confirm Password" name="confirmPassword" type="password" value={values.confirmPassword} onChange={handleChange} onBlur={handleBlur} error={errors.confirmPassword} touched={touched.confirmPassword} required />

        <div className="pt-2">
          <FormSubmitButton label="Save Demo Credentials" />
        </div>
      </form>
    </div>
  );
}
