import CrudModule from '../components/common/CrudModule';
import FormInput from '../components/forms/FormInput';
import FormSelect from '../components/forms/FormSelect';
import FormSubmitButton from '../components/forms/FormSubmitButton';
import { useClinic } from '../context/ClinicContext';
import { useValidatedForm } from '../hooks/useValidatedForm';
import { laboratorySchema, TEST_CATEGORIES, SAMPLE_STATUSES, RESULT_STATUSES } from '../validation/laboratoryRules';

function LaboratoryForm({ initialData, onClose }) {
  const { data, lang, addRecord, updateRecord } = useClinic();
  const patientOpts = (data.patients || []).map((p) => ({ value: p.id, label: `${p.name} (${p.id})` }));

  const { values, errors, touched, formRef, handleChange, handleBlur, handleSubmit } = useValidatedForm({
    initialValues: initialData || {
      testName: '',
      testCategory: '',
      patientId: '',
      testPrice: '',
      sampleStatus: 'Pending',
      resultStatus: 'Pending',
    },
    schema: laboratorySchema,
    lang,
    onSubmit: (vals) => {
      if (initialData?.id) updateRecord('laboratory', initialData.id, vals);
      else addRecord('laboratory', vals, 'LAB');
      onClose();
    },
  });

  return (
    <form ref={formRef} onSubmit={handleSubmit} noValidate className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormInput label="Test Name" name="testName" value={values.testName} onChange={handleChange} onBlur={handleBlur} error={errors.testName} touched={touched.testName} required />
        <FormSelect label="Test Category" name="testCategory" value={values.testCategory} onChange={handleChange} onBlur={handleBlur} options={TEST_CATEGORIES} error={errors.testCategory} touched={touched.testCategory} required />
        <FormSelect label="Patient" name="patientId" value={values.patientId} onChange={handleChange} onBlur={handleBlur} options={patientOpts} error={errors.patientId} touched={touched.patientId} required />
        <FormInput label="Test Price (₹)" name="testPrice" type="number" step="0.01" value={values.testPrice} onChange={handleChange} onBlur={handleBlur} error={errors.testPrice} touched={touched.testPrice} required />
        <FormSelect label="Sample Status" name="sampleStatus" value={values.sampleStatus} onChange={handleChange} onBlur={handleBlur} options={SAMPLE_STATUSES} error={errors.sampleStatus} touched={touched.sampleStatus} required />
        <FormSelect label="Result Status" name="resultStatus" value={values.resultStatus} onChange={handleChange} onBlur={handleBlur} options={RESULT_STATUSES} error={errors.resultStatus} touched={touched.resultStatus} required />
      </div>
      <div className="flex justify-end gap-3 pt-2">
        <button type="button" onClick={onClose} className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">Cancel</button>
        <FormSubmitButton label={initialData ? 'Update Test' : 'Order Lab Test'} />
      </div>
    </form>
  );
}

export default function LaboratoryPage() {
  const { data, deleteRecord } = useClinic();
  return (
    <CrudModule
      title="Laboratory"
      entityName="Lab Test"
      subtitle="Manage diagnostic lab tests, sample collection, and results"
      items={data.laboratory}
      searchKeys={['testName', 'testCategory', 'sampleStatus', 'resultStatus']}
      onDelete={(id) => deleteRecord('laboratory', id)}
      addButtonLabel="Order Lab Test"
      columns={[
        { key: 'id', label: 'Lab ID' },
        { key: 'testName', label: 'Test Name' },
        { key: 'testCategory', label: 'Category' },
        { key: 'testPrice', label: 'Price (₹)', render: (l) => `₹${l.testPrice}` },
        { key: 'sampleStatus', label: 'Sample' },
        { key: 'resultStatus', label: 'Result' },
      ]}
      renderForm={(props) => <LaboratoryForm {...props} />}
    />
  );
}
