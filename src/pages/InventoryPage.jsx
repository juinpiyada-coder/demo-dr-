import CrudModule from '../components/common/CrudModule';
import FormInput from '../components/forms/FormInput';
import FormSelect from '../components/forms/FormSelect';
import FormSubmitButton from '../components/forms/FormSubmitButton';
import { useClinic } from '../context/ClinicContext';
import { useValidatedForm } from '../hooks/useValidatedForm';
import { inventorySchema, INVENTORY_CATEGORIES, UNIT_OPTIONS } from '../validation/inventoryRules';

function InventoryForm({ initialData, onClose }) {
  const { lang, addRecord, updateRecord } = useClinic();
  const { values, errors, touched, formRef, handleChange, handleBlur, handleSubmit } = useValidatedForm({
    initialValues: initialData || {
      itemName: '',
      category: '',
      quantity: '',
      unit: '',
      purchasePrice: '',
      supplier: '',
    },
    schema: inventorySchema,
    lang,
    onSubmit: (vals) => {
      if (initialData?.id) updateRecord('inventory', initialData.id, vals);
      else addRecord('inventory', vals, 'ITM');
      onClose();
    },
  });

  return (
    <form ref={formRef} onSubmit={handleSubmit} noValidate className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormInput label="Item Name" name="itemName" value={values.itemName} onChange={handleChange} onBlur={handleBlur} error={errors.itemName} touched={touched.itemName} required />
        <FormSelect label="Category" name="category" value={values.category} onChange={handleChange} onBlur={handleBlur} options={INVENTORY_CATEGORIES} error={errors.category} touched={touched.category} required />
        <FormInput label="Quantity" name="quantity" type="number" value={values.quantity} onChange={handleChange} onBlur={handleBlur} error={errors.quantity} touched={touched.quantity} required />
        <FormSelect label="Unit" name="unit" value={values.unit} onChange={handleChange} onBlur={handleBlur} options={UNIT_OPTIONS} error={errors.unit} touched={touched.unit} required />
        <FormInput label="Purchase Price (₹)" name="purchasePrice" type="number" step="0.01" value={values.purchasePrice} onChange={handleChange} onBlur={handleBlur} error={errors.purchasePrice} touched={touched.purchasePrice} required />
        <FormInput label="Supplier" name="supplier" value={values.supplier} onChange={handleChange} onBlur={handleBlur} error={errors.supplier} touched={touched.supplier} required />
      </div>
      <div className="flex justify-end gap-3 pt-2">
        <button type="button" onClick={onClose} className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">Cancel</button>
        <FormSubmitButton label={initialData ? 'Update Item' : 'Add Item'} />
      </div>
    </form>
  );
}

export default function InventoryPage() {
  const { data, deleteRecord } = useClinic();
  return (
    <CrudModule
      title="Inventory"
      entityName="Item"
      subtitle="Track clinic equipment, consumables, and suppliers"
      items={data.inventory}
      searchKeys={['itemName', 'category', 'supplier']}
      onDelete={(id) => deleteRecord('inventory', id)}
      addButtonLabel="Add Item"
      columns={[
        { key: 'itemName', label: 'Item' },
        { key: 'category', label: 'Category' },
        { key: 'quantity', label: 'Qty', render: (i) => `${i.quantity} ${i.unit}` },
        { key: 'purchasePrice', label: 'Price (₹)', render: (i) => `₹${i.purchasePrice}` },
        { key: 'supplier', label: 'Supplier' },
      ]}
      renderForm={(props) => <InventoryForm {...props} />}
    />
  );
}
