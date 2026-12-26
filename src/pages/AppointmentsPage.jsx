import CrudModule from '../components/common/CrudModule';
import FormInput from '../components/forms/FormInput';
import FormSelect from '../components/forms/FormSelect';
import FormDatePicker from '../components/forms/FormDatePicker';
import FormSubmitButton from '../components/forms/FormSubmitButton';
import { useClinic } from '../context/ClinicContext';
import { useValidatedForm } from '../hooks/useValidatedForm';
import { appointmentSchema, CONSULTATION_TYPES, APPOINTMENT_STATUSES } from '../validation/appointmentRules';
import { DEPARTMENT_OPTIONS } from '../validation/doctorRules';

function AppointmentForm({ initialData, onClose }) {
  const { data, lang, addRecord, updateRecord } = useClinic();
  const patientOpts = (data.patients || []).map((p) => ({ value: p.id, label: `${p.name} (${p.id})` }));
  const doctorOpts = (data.doctors || []).map((d) => ({ value: d.id, label: `${d.name} - ${d.department}` }));

  const { values, errors, touched, formRef, handleChange, handleBlur, handleSubmit } = useValidatedForm({
    initialValues: initialData || {
      patientId: '',
      doctorId: '',
      department: '',
      date: '',
      startTime: '10:00',
      endTime: '10:30',
      consultationType: 'In-Person',
      status: 'Scheduled',
    },
    schema: appointmentSchema,
    lang,
    onSubmit: (vals) => {
      if (initialData?.id) updateRecord('appointments', initialData.id, vals);
      else addRecord('appointments', vals, 'APT');
      onClose();
    },
  });

  return (
    <form ref={formRef} onSubmit={handleSubmit} noValidate className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormSelect label="Patient" name="patientId" value={values.patientId} onChange={handleChange} onBlur={handleBlur} options={patientOpts} error={errors.patientId} touched={touched.patientId} required />
        <FormSelect label="Doctor" name="doctorId" value={values.doctorId} onChange={handleChange} onBlur={handleBlur} options={doctorOpts} error={errors.doctorId} touched={touched.doctorId} required />
        <FormSelect label="Department" name="department" value={values.department} onChange={handleChange} onBlur={handleBlur} options={DEPARTMENT_OPTIONS} error={errors.department} touched={touched.department} required />
        <FormDatePicker label="Appointment Date" name="date" value={values.date} onChange={handleChange} onBlur={handleBlur} error={errors.date} touched={touched.date} required />
        <FormInput label="Start Time" name="startTime" type="time" value={values.startTime} onChange={handleChange} onBlur={handleBlur} error={errors.startTime} touched={touched.startTime} required />
        <FormInput label="End Time" name="endTime" type="time" value={values.endTime} onChange={handleChange} onBlur={handleBlur} error={errors.endTime} touched={touched.endTime} required />
        <FormSelect label="Consultation Type" name="consultationType" value={values.consultationType} onChange={handleChange} onBlur={handleBlur} options={CONSULTATION_TYPES} error={errors.consultationType} touched={touched.consultationType} required />
        <FormSelect label="Status" name="status" value={values.status} onChange={handleChange} onBlur={handleBlur} options={APPOINTMENT_STATUSES} error={errors.status} touched={touched.status} required />
      </div>
      <div className="flex justify-end gap-3 pt-2">
        <button type="button" onClick={onClose} className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">Cancel</button>
        <FormSubmitButton label={initialData ? 'Update Appointment' : 'Book Appointment'} />
      </div>
    </form>
  );
}

export default function AppointmentsPage() {
  const { data, deleteRecord } = useClinic();
  return (
    <CrudModule
      title="Appointments"
      subtitle="Schedule and manage patient-doctor consultations"
      items={data.appointments}
      searchKeys={['department', 'date', 'status', 'consultationType']}
      onDelete={(id) => deleteRecord('appointments', id)}
      addButtonLabel="Book Appointment"
      columns={[
        { key: 'id', label: 'ID' },
        { key: 'patientId', label: 'Patient' },
        { key: 'doctorId', label: 'Doctor' },
        { key: 'date', label: 'Date' },
        { key: 'time', label: 'Time', render: (a) => `${a.startTime} - ${a.endTime}` },
        { key: 'status', label: 'Status' },
      ]}
      renderForm={(props) => <AppointmentForm {...props} />}
    />
  );
}
