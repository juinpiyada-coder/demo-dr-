import CrudModule from '../components/common/CrudModule';
import FormInput from '../components/forms/FormInput';
import FormSelect from '../components/forms/FormSelect';
import FormSubmitButton from '../components/forms/FormSubmitButton';
import { useClinic } from '../context/ClinicContext';
import { useValidatedForm } from '../hooks/useValidatedForm';
import { doctorSchema, DEPARTMENT_OPTIONS, AVAILABILITY_OPTIONS } from '../validation/doctorRules';
import { normalizeEmail, normalizePhone } from '../validation/commonRules';

function DoctorForm({ initialData, onClose }) {
  const { data, lang, addRecord, updateRecord } = useClinic();
  const { values, errors, touched, formRef, handleChange, handleBlur, handleSubmit } = useValidatedForm({
    initialValues: initialData || {
      name: '',
      email: '',
      phone: '',
      qualification: '',
      specialization: '',
      department: '',
      experience: '',
      consultationFee: '',
      availability: 'Available',
    },
    schema: doctorSchema,
    lang,
    context: { existing: data.doctors },
    onSubmit: (vals) => {
      const normalized = {
        ...vals,
        name: vals.name.trim(),
        email: normalizeEmail(vals.email),
        phone: normalizePhone(vals.phone),
        experience: Number(vals.experience),
        consultationFee: Number(vals.consultationFee),
      };
      if (initialData?.id) updateRecord('doctors', initialData.id, normalized);
      else addRecord('doctors', normalized, 'DOC');
      onClose();
    },
  });

  return (
    <form ref={formRef} onSubmit={handleSubmit} noValidate className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormInput label="Doctor Name" name="name" value={values.name} onChange={handleChange} onBlur={handleBlur} error={errors.name} touched={touched.name} required />
        <FormInput label="Email" name="email" type="email" value={values.email} onChange={handleChange} onBlur={handleBlur} error={errors.email} touched={touched.email} required />
        <FormInput label="Phone (+91)" name="phone" value={values.phone} onChange={handleChange} onBlur={handleBlur} error={errors.phone} touched={touched.phone} required />
        <FormInput label="Qualification" name="qualification" value={values.qualification} onChange={handleChange} onBlur={handleBlur} error={errors.qualification} touched={touched.qualification} required placeholder="MBBS, MD" />
        <FormInput label="Specialization" name="specialization" value={values.specialization} onChange={handleChange} onBlur={handleBlur} error={errors.specialization} touched={touched.specialization} required />
        <FormSelect label="Department" name="department" value={values.department} onChange={handleChange} onBlur={handleBlur} options={DEPARTMENT_OPTIONS} error={errors.department} touched={touched.department} required />
        <FormInput label="Experience (Years)" name="experience" type="number" step="0.5" value={values.experience} onChange={handleChange} onBlur={handleBlur} error={errors.experience} touched={touched.experience} required />
        <FormInput label="Consultation Fee (₹)" name="consultationFee" type="number" step="0.01" value={values.consultationFee} onChange={handleChange} onBlur={handleBlur} error={errors.consultationFee} touched={touched.consultationFee} required />
        <FormSelect label="Availability" name="availability" value={values.availability} onChange={handleChange} onBlur={handleBlur} options={AVAILABILITY_OPTIONS} error={errors.availability} touched={touched.availability} required />
      </div>
      <div className="flex justify-end gap-3 pt-2">
        <button type="button" onClick={onClose} className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">Cancel</button>
        <FormSubmitButton label={initialData ? 'Update Doctor' : 'Add Doctor'} />
      </div>
    </form>
  );
}

export default function DoctorsPage() {
  const { data, deleteRecord } = useClinic();
  return (
    <CrudModule
      title="Doctors"
      subtitle="Manage clinic physicians, departments, and consultation fees"
      items={data.doctors}
      searchKeys={['name', 'department', 'specialization']}
      onDelete={(id) => deleteRecord('doctors', id)}
      addButtonLabel="Add Doctor"
      columns={[
        { key: 'id', label: 'ID' },
        { key: 'name', label: 'Name' },
        { key: 'department', label: 'Department' },
        { key: 'consultationFee', label: 'Fee (₹)', render: (d) => `₹${d.consultationFee}` },
        { key: 'availability', label: 'Status' },
      ]}
      renderForm={(props) => <DoctorForm {...props} />}
    />
  );
}
