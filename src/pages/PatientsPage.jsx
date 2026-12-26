import CrudModule from '../components/common/CrudModule';
import FormInput from '../components/forms/FormInput';
import FormSelect from '../components/forms/FormSelect';
import FormTextarea from '../components/forms/FormTextarea';
import FormDatePicker from '../components/forms/FormDatePicker';
import FormSubmitButton from '../components/forms/FormSubmitButton';
import { useClinic } from '../context/ClinicContext';
import { useValidatedForm } from '../hooks/useValidatedForm';
import { patientSchema, GENDER_OPTIONS, BLOOD_GROUP_OPTIONS } from '../validation/patientRules';
import { normalizeEmail, normalizePhone } from '../validation/commonRules';

function PatientForm({ initialData, onClose }) {
  const { data, lang, addRecord, updateRecord } = useClinic();
  const { values, errors, touched, formRef, handleChange, handleBlur, handleSubmit } = useValidatedForm({
    initialValues: initialData || {
      name: '',
      email: '',
      phone: '',
      dob: '',
      gender: '',
      bloodGroup: '',
      address: '',
      pinCode: '',
      emergencyContact: '',
      medicalHistory: '',
    },
    schema: patientSchema,
    lang,
    context: { existing: data.patients },
    onSubmit: (vals) => {
      const normalized = {
        ...vals,
        name: vals.name.trim(),
        email: normalizeEmail(vals.email),
        phone: normalizePhone(vals.phone),
        emergencyContact: normalizePhone(vals.emergencyContact),
        address: vals.address.trim(),
      };
      if (initialData?.id) updateRecord('patients', initialData.id, normalized);
      else addRecord('patients', normalized, 'PAT');
      onClose();
    },
  });

  return (
    <form ref={formRef} onSubmit={handleSubmit} noValidate className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormInput label="Full Name" name="name" value={values.name} onChange={handleChange} onBlur={handleBlur} error={errors.name} touched={touched.name} required placeholder="e.g. Aarav Chatterjee / প্রিয়া / रोहित" />
        <FormInput label="Email Address" name="email" type="email" value={values.email} onChange={handleChange} onBlur={handleBlur} error={errors.email} touched={touched.email} required placeholder="user@example.com" />
        <FormInput label="Phone (+91)" name="phone" value={values.phone} onChange={handleChange} onBlur={handleBlur} error={errors.phone} touched={touched.phone} required placeholder="9830011223" />
        <FormDatePicker label="Date of Birth" name="dob" value={values.dob} onChange={handleChange} onBlur={handleBlur} error={errors.dob} touched={touched.dob} required />
        <FormSelect label="Gender" name="gender" value={values.gender} onChange={handleChange} onBlur={handleBlur} options={GENDER_OPTIONS} error={errors.gender} touched={touched.gender} required />
        <FormSelect label="Blood Group" name="bloodGroup" value={values.bloodGroup} onChange={handleChange} onBlur={handleBlur} options={BLOOD_GROUP_OPTIONS} error={errors.bloodGroup} touched={touched.bloodGroup} required />
        <FormInput label="Emergency Contact" name="emergencyContact" value={values.emergencyContact} onChange={handleChange} onBlur={handleBlur} error={errors.emergencyContact} touched={touched.emergencyContact} required placeholder="9830099887" />
        <FormInput label="PIN Code" name="pinCode" value={values.pinCode} onChange={handleChange} onBlur={handleBlur} error={errors.pinCode} touched={touched.pinCode} placeholder="700016" />
      </div>
      <FormInput label="Address" name="address" value={values.address} onChange={handleChange} onBlur={handleBlur} error={errors.address} touched={touched.address} required placeholder="Full residential address" />
      <FormTextarea label="Medical History" name="medicalHistory" value={values.medicalHistory} onChange={handleChange} onBlur={handleBlur} error={errors.medicalHistory} touched={touched.medicalHistory} maxLength={500} />
      <div className="flex justify-end gap-3 pt-2">
        <button type="button" onClick={onClose} className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">Cancel</button>
        <FormSubmitButton label={initialData ? 'Update Patient' : 'Register Patient'} />
      </div>
    </form>
  );
}

export default function PatientsPage() {
  const { data, deleteRecord } = useClinic();
  return (
    <CrudModule
      title="Patients"
      subtitle="Manage patient registrations, demographics, and medical history"
      items={data.patients}
      searchKeys={['name', 'email', 'phone', 'bloodGroup']}
      onDelete={(id) => deleteRecord('patients', id)}
      addButtonLabel="Register Patient"
      columns={[
        { key: 'id', label: 'ID' },
        { key: 'name', label: 'Name' },
        { key: 'phone', label: 'Phone' },
        { key: 'bloodGroup', label: 'Blood' },
        { key: 'gender', label: 'Gender' },
      ]}
      renderForm={(props) => <PatientForm {...props} />}
    />
  );
}
