import CrudModule from '../components/common/CrudModule';
import FormInput from '../components/forms/FormInput';
import FormSelect from '../components/forms/FormSelect';
import FormTextarea from '../components/forms/FormTextarea';
import FormDatePicker from '../components/forms/FormDatePicker';
import FormSubmitButton from '../components/forms/FormSubmitButton';
import { useClinic } from '../context/ClinicContext';
import { useValidatedForm } from '../hooks/useValidatedForm';
import { expenseSchema, EXPENSE_CATEGORIES } from '../validation/expenseRules';
import { PAYMENT_METHODS } from '../validation/billingRules';

function ExpenseForm({ initialData, onClose }) {
  const { lang, addRecord, updateRecord } = useClinic();
  const { values, errors, touched, formRef, handleChange, handleBlur, handleSubmit } = useValidatedForm({
    initialValues: initialData || {
      title: '',
      category: '',
      amount: '',
      date: '',
      paymentMethod: '',
      description: '',
    },
    schema: expenseSchema,
    lang,
    onSubmit: (vals) => {
      if (initialData?.id) updateRecord('expenses', initialData.id, vals);
      else addRecord('expenses', vals, 'EXP');
      onClose();
    },
  });

  return (
    <form ref={formRef} onSubmit={handleSubmit} noValidate className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormInput label="Expense Title" name="title" value={values.title} onChange={handleChange} onBlur={handleBlur} error={errors.title} touched={touched.title} required />
        <FormSelect label="Category" name="category" value={values.category} onChange={handleChange} onBlur={handleBlur} options={EXPENSE_CATEGORIES} error={errors.category} touched={touched.category} required />
        <FormInput label="Amount (₹)" name="amount" type="number" step="0.01" value={values.amount} onChange={handleChange} onBlur={handleBlur} error={errors.amount} touched={touched.amount} required />
        <FormDatePicker label="Date" name="date" value={values.date} onChange={handleChange} onBlur={handleBlur} error={errors.date} touched={touched.date} required />
        <FormSelect label="Payment Method" name="paymentMethod" value={values.paymentMethod} onChange={handleChange} onBlur={handleBlur} options={PAYMENT_METHODS} error={errors.paymentMethod} touched={touched.paymentMethod} required />
      </div>
      <FormTextarea label="Description" name="description" value={values.description} onChange={handleChange} onBlur={handleBlur} error={errors.description} touched={touched.description} maxLength={400} />
      <div className="flex justify-end gap-3 pt-2">
        <button type="button" onClick={onClose} className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">Cancel</button>
        <FormSubmitButton label={initialData ? 'Update Expense' : 'Record Expense'} />
      </div>
    </form>
  );
}

export default function ExpensesPage() {
  const { data, deleteRecord } = useClinic();
  return (
    <CrudModule
      title="Expenses"
      subtitle="Record and audit clinic operational expenses"
      items={data.expenses}
      searchKeys={['title', 'category', 'paymentMethod']}
      onDelete={(id) => deleteRecord('expenses', id)}
      addButtonLabel="Add Expense"
      columns={[
        { key: 'title', label: 'Title' },
        { key: 'category', label: 'Category' },
        { key: 'amount', label: 'Amount (₹)', render: (e) => `₹${Number(e.amount).toLocaleString('en-IN')}` },
        { key: 'date', label: 'Date' },
        { key: 'paymentMethod', label: 'Method' },
      ]}
      renderForm={(props) => <ExpenseForm {...props} />}
    />
  );
}
