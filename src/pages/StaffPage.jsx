import CrudModule from '../components/common/CrudModule';
import FormInput from '../components/forms/FormInput';
import FormSelect from '../components/forms/FormSelect';
import FormDatePicker from '../components/forms/FormDatePicker';
import FormSubmitButton from '../components/forms/FormSubmitButton';
import { useClinic } from '../context/ClinicContext';
import { useValidatedForm } from '../hooks/useValidatedForm';
import { staffSchema, DESIGNATION_OPTIONS } from '../validation/staffRules';
import { DEPARTMENT_OPTIONS } from '../validation/doctorRules';
import { normalizeEmail, normalizePhone } from '../validation/commonRules';

function StaffForm({ initialData, onClose }) {
  const { data, lang, addRecord, updateRecord } = useClinic();
  const { values, errors, touched, formRef, handleChange, handleBlur, handleSubmit } = useValidatedForm({
    initialValues: initialData || {
      name: '',
      email: '',
      phone: '',
      designation: '',
      department: '',
      joiningDate: '',
      salary: '',
    },
    schema: staffSchema,
    lang,
    context: { existing: data.staff },
    onSubmit: (vals) => {
      const normalized = {
        ...vals,
        name: vals.name.trim(),
        email: normalizeEmail(vals.email),
        phone: normalizePhone(vals.phone),
      };
      if (initialData?.id) updateRecord('staff', initialData.id, normalized);
      else addRecord('staff', normalized, 'STF');
      onClose();
    },
  });

  return (
    <form ref={formRef} onSubmit={handleSubmit} noValidate className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormInput label="Employee Name" name="name" value={values.name} onChange={handleChange} onBlur={handleBlur} error={errors.name} touched={touched.name} required />
        <FormInput label="Email" name="email" type="email" value={values.email} onChange={handleChange} onBlur={handleBlur} error={errors.email} touched={touched.email} required />
        <FormInput label="Phone (+91)" name="phone" value={values.phone} onChange={handleChange} onBlur={handleBlur} error={errors.phone} touched={touched.phone} required />
        <FormSelect label="Designation" name="designation" value={values.designation} onChange={handleChange} onBlur={handleBlur} options={DESIGNATION_OPTIONS} error={errors.designation} touched={touched.designation} required />
        <FormSelect label="Department" name="department" value={values.department} onChange={handleChange} onBlur={handleBlur} options={DEPARTMENT_OPTIONS} error={errors.department} touched={touched.department} required />
        <FormDatePicker label="Joining Date" name="joiningDate" value={values.joiningDate} onChange={handleChange} onBlur={handleBlur} error={errors.joiningDate} touched={touched.joiningDate} required />
        <FormInput label="Monthly Salary (₹)" name="salary" type="number" step="0.01" value={values.salary} onChange={handleChange} onBlur={handleBlur} error={errors.salary} touched={touched.salary} required />
      </div>
      <div className="flex justify-end gap-3 pt-2">
        <button type="button" onClick={onClose} className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">Cancel</button>
        <FormSubmitButton label={initialData ? 'Update Staff' : 'Add Staff'} />
      </div>
    </form>
  );
}

export default function StaffPage() {
  const { data, deleteRecord } = useClinic();
  return (
    <CrudModule
      title="Staff"
      entityName="Staff"
      subtitle="Manage clinic employees, designations, and payroll"
      items={data.staff}
      searchKeys={['name', 'designation', 'department']}
      onDelete={(id) => deleteRecord('staff', id)}
      addButtonLabel="Add Staff"
      columns={[
        { key: 'id', label: 'ID' },
        { key: 'name', label: 'Name' },
        { key: 'designation', label: 'Designation' },
        { key: 'department', label: 'Department' },
        { key: 'salary', label: 'Salary (₹)', render: (s) => `₹${Number(s.salary).toLocaleString('en-IN')}` },
      ]}
      renderForm={(props) => <StaffForm {...props} />}
    />
  );
}
