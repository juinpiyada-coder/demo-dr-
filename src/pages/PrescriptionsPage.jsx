import CrudModule from '../components/common/CrudModule';
import FormInput from '../components/forms/FormInput';
import FormSelect from '../components/forms/FormSelect';
import FormTextarea from '../components/forms/FormTextarea';
import FormDatePicker from '../components/forms/FormDatePicker';
import FormSubmitButton from '../components/forms/FormSubmitButton';
import { useClinic } from '../context/ClinicContext';
import { useValidatedForm } from '../hooks/useValidatedForm';
import { prescriptionSchema, FREQUENCY_OPTIONS } from '../validation/prescriptionRules';

function PrescriptionForm({ initialData, onClose }) {
  const { data, lang, addRecord, updateRecord } = useClinic();
  const patientOpts = (data.patients || []).map((p) => ({ value: p.id, label: `${p.name} (${p.id})` }));
  const doctorOpts = (data.doctors || []).map((d) => ({ value: d.id, label: d.name }));

  const { values, errors, touched, formRef, handleChange, handleBlur, handleSubmit } = useValidatedForm({
    initialValues: initialData || {
      patientId: '',
      doctorId: '',
      diagnosis: '',
      medicineName: '',
      dosage: '',
      frequency: '',
      duration: '',
      instructions: '',
      followUpDate: '',
    },
    schema: prescriptionSchema,
    lang,
    onSubmit: (vals) => {
      if (initialData?.id) updateRecord('prescriptions', initialData.id, vals);
      else addRecord('prescriptions', vals, 'RX');
      onClose();
    },
  });

  return (
    <form ref={formRef} onSubmit={handleSubmit} noValidate className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormSelect label="Patient" name="patientId" value={values.patientId} onChange={handleChange} onBlur={handleBlur} options={patientOpts} error={errors.patientId} touched={touched.patientId} required />
        <FormSelect label="Doctor" name="doctorId" value={values.doctorId} onChange={handleChange} onBlur={handleBlur} options={doctorOpts} error={errors.doctorId} touched={touched.doctorId} required />
        <FormInput label="Medicine Name" name="medicineName" value={values.medicineName} onChange={handleChange} onBlur={handleBlur} error={errors.medicineName} touched={touched.medicineName} required />
        <FormInput label="Dosage" name="dosage" value={values.dosage} onChange={handleChange} onBlur={handleBlur} error={errors.dosage} touched={touched.dosage} required placeholder="e.g. 500mg" />
        <FormSelect label="Frequency" name="frequency" value={values.frequency} onChange={handleChange} onBlur={handleBlur} options={FREQUENCY_OPTIONS} error={errors.frequency} touched={touched.frequency} required />
        <FormInput label="Duration (Days)" name="duration" type="number" value={values.duration} onChange={handleChange} onBlur={handleBlur} error={errors.duration} touched={touched.duration} required />
        <FormDatePicker label="Follow-Up Date" name="followUpDate" value={values.followUpDate} onChange={handleChange} onBlur={handleBlur} error={errors.followUpDate} touched={touched.followUpDate} />
      </div>
      <FormTextarea label="Diagnosis" name="diagnosis" value={values.diagnosis} onChange={handleChange} onBlur={handleBlur} error={errors.diagnosis} touched={touched.diagnosis} required maxLength={300} />
      <FormTextarea label="Instructions" name="instructions" value={values.instructions} onChange={handleChange} onBlur={handleBlur} error={errors.instructions} touched={touched.instructions} maxLength={400} />
      <div className="flex justify-end gap-3 pt-2">
        <button type="button" onClick={onClose} className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">Cancel</button>
        <FormSubmitButton label={initialData ? 'Update Prescription' : 'Create Prescription'} />
      </div>
    </form>
  );
}

export default function PrescriptionsPage() {
  const { data, deleteRecord } = useClinic();
  return (
    <CrudModule
      title="Prescriptions"
      subtitle="Manage clinical diagnoses and medication prescriptions"
      items={data.prescriptions}
      searchKeys={['medicineName', 'diagnosis', 'patientId']}
      onDelete={(id) => deleteRecord('prescriptions', id)}
      addButtonLabel="New Prescription"
      columns={[
        { key: 'id', label: 'Rx ID' },
        { key: 'patientId', label: 'Patient' },
        { key: 'medicineName', label: 'Medicine' },
        { key: 'dosage', label: 'Dosage' },
        { key: 'frequency', label: 'Frequency' },
      ]}
      renderForm={(props) => <PrescriptionForm {...props} />}
    />
  );
}
