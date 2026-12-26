import CrudModule from '../components/common/CrudModule';
import FormInput from '../components/forms/FormInput';
import FormSelect from '../components/forms/FormSelect';
import FormDatePicker from '../components/forms/FormDatePicker';
import FormSubmitButton from '../components/forms/FormSubmitButton';
import { useClinic } from '../context/ClinicContext';
import { useValidatedForm } from '../hooks/useValidatedForm';
import { pharmacySchema, MEDICINE_CATEGORIES } from '../validation/pharmacyRules';

function PharmacyForm({ initialData, onClose }) {
  const { data, lang, addRecord, updateRecord } = useClinic();
  const { values, errors, touched, formRef, handleChange, handleBlur, handleSubmit } = useValidatedForm({
    initialValues: initialData || {
      medicineName: '',
      category: '',
      batchNumber: '',
      stockQuantity: '',
      purchasePrice: '',
      sellingPrice: '',
      expiryDate: '',
    },
    schema: pharmacySchema,
    lang,
    context: { existing: data.pharmacy },
    onSubmit: (vals) => {
      if (initialData?.id) updateRecord('pharmacy', initialData.id, vals);
      else addRecord('pharmacy', vals, 'MED');
      onClose();
    },
  });

  return (
    <form ref={formRef} onSubmit={handleSubmit} noValidate className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormInput label="Medicine Name" name="medicineName" value={values.medicineName} onChange={handleChange} onBlur={handleBlur} error={errors.medicineName} touched={touched.medicineName} required />
        <FormSelect label="Category" name="category" value={values.category} onChange={handleChange} onBlur={handleBlur} options={MEDICINE_CATEGORIES} error={errors.category} touched={touched.category} required />
        <FormInput label="Batch Number" name="batchNumber" value={values.batchNumber} onChange={handleChange} onBlur={handleBlur} error={errors.batchNumber} touched={touched.batchNumber} required />
        <FormInput label="Stock Quantity" name="stockQuantity" type="number" value={values.stockQuantity} onChange={handleChange} onBlur={handleBlur} error={errors.stockQuantity} touched={touched.stockQuantity} required />
        <FormInput label="Purchase Price (₹)" name="purchasePrice" type="number" step="0.01" value={values.purchasePrice} onChange={handleChange} onBlur={handleBlur} error={errors.purchasePrice} touched={touched.purchasePrice} required />
        <FormInput label="Selling Price (₹)" name="sellingPrice" type="number" step="0.01" value={values.sellingPrice} onChange={handleChange} onBlur={handleBlur} error={errors.sellingPrice} touched={touched.sellingPrice} required />
        <FormDatePicker label="Expiry Date" name="expiryDate" value={values.expiryDate} onChange={handleChange} onBlur={handleBlur} error={errors.expiryDate} touched={touched.expiryDate} required />
      </div>
      <div className="flex justify-end gap-3 pt-2">
        <button type="button" onClick={onClose} className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">Cancel</button>
        <FormSubmitButton label={initialData ? 'Update Medicine' : 'Add Medicine'} />
      </div>
    </form>
  );
}

export default function PharmacyPage() {
  const { data, deleteRecord } = useClinic();
  return (
    <CrudModule
      title="Pharmacy"
      entityName="Medicine"
      subtitle="Manage medicine stock, batch numbers, pricing, and expiry dates"
      items={data.pharmacy}
      searchKeys={['medicineName', 'category', 'batchNumber']}
      onDelete={(id) => deleteRecord('pharmacy', id)}
      addButtonLabel="Add Medicine"
      columns={[
        { key: 'medicineName', label: 'Medicine' },
        { key: 'category', label: 'Category' },
        { key: 'batchNumber', label: 'Batch #' },
        { key: 'stockQuantity', label: 'Stock' },
        { key: 'sellingPrice', label: 'Price (₹)', render: (m) => `₹${m.sellingPrice}` },
        { key: 'expiryDate', label: 'Expiry' },
      ]}
      renderForm={(props) => <PharmacyForm {...props} />}
    />
  );
}
