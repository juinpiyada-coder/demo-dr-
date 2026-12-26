import CrudModule from '../components/common/CrudModule';
import FormInput from '../components/forms/FormInput';
import FormSelect from '../components/forms/FormSelect';
import FormSubmitButton from '../components/forms/FormSubmitButton';
import { useClinic } from '../context/ClinicContext';
import { useValidatedForm } from '../hooks/useValidatedForm';
import { billingSchema, computeBillingTotals, PAYMENT_METHODS, PAYMENT_STATUSES } from '../validation/billingRules';

// Sequential invoice number (e.g. seed INV-2026-001 -> next INV-2026-002).
function generateInvoiceNumber(existing = []) {
  const year = new Date().getFullYear();
  const sequences = existing.map((b) => {
    const match = /^INV-\d{4}-(\d+)$/.exec(String(b.invoiceNumber || ''));
    return match ? Number(match[1]) : 0;
  });
  const next = Math.max(0, ...sequences) + 1;
  return `INV-${year}-${String(next).padStart(3, '0')}`;
}

function BillingForm({ initialData, onClose }) {
  const { data, lang, addRecord, updateRecord } = useClinic();
  const patientOpts = (data.patients || []).map((p) => ({ value: p.id, label: `${p.name} (${p.id})` }));

  const { values, errors, touched, formRef, handleChange, handleBlur, handleSubmit } = useValidatedForm({
    initialValues: initialData || {
      patientId: '',
      invoiceNumber: generateInvoiceNumber(data.billing),
      consultationFee: 0,
      additionalCharges: 0,
      discount: 0,
      taxPercent: 5,
      paidAmount: 0,
      paymentMethod: 'UPI',
      paymentStatus: 'Paid',
    },
    schema: billingSchema,
    lang,
    context: { existing: data.billing },
    onSubmit: (vals) => {
      if (initialData?.id) updateRecord('billing', initialData.id, vals);
      else addRecord('billing', vals, 'INV');
      onClose();
    },
  });

  const { total, due } = computeBillingTotals(values);

  return (
    <form ref={formRef} onSubmit={handleSubmit} noValidate className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormSelect label="Patient" name="patientId" value={values.patientId} onChange={handleChange} onBlur={handleBlur} options={patientOpts} error={errors.patientId} touched={touched.patientId} required />
        <FormInput label="Invoice Number" name="invoiceNumber" value={values.invoiceNumber} onChange={handleChange} onBlur={handleBlur} error={errors.invoiceNumber} touched={touched.invoiceNumber} required />
        <FormInput label="Consultation Fee (₹)" name="consultationFee" type="number" step="0.01" value={values.consultationFee} onChange={handleChange} onBlur={handleBlur} error={errors.consultationFee} touched={touched.consultationFee} required />
        <FormInput label="Additional Charges (₹)" name="additionalCharges" type="number" step="0.01" value={values.additionalCharges} onChange={handleChange} onBlur={handleBlur} error={errors.additionalCharges} touched={touched.additionalCharges} />
        <FormInput label="Discount (₹)" name="discount" type="number" step="0.01" value={values.discount} onChange={handleChange} onBlur={handleBlur} error={errors.discount} touched={touched.discount} />
        <FormInput label="Tax (%)" name="taxPercent" type="number" step="0.01" value={values.taxPercent} onChange={handleChange} onBlur={handleBlur} error={errors.taxPercent} touched={touched.taxPercent} />
        <FormInput label="Paid Amount (₹)" name="paidAmount" type="number" step="0.01" value={values.paidAmount} onChange={handleChange} onBlur={handleBlur} error={errors.paidAmount} touched={touched.paidAmount} required />
        <FormSelect label="Payment Method" name="paymentMethod" value={values.paymentMethod} onChange={handleChange} onBlur={handleBlur} options={PAYMENT_METHODS} error={errors.paymentMethod} touched={touched.paymentMethod} required />
        <FormSelect label="Payment Status" name="paymentStatus" value={values.paymentStatus} onChange={handleChange} onBlur={handleBlur} options={PAYMENT_STATUSES} error={errors.paymentStatus} touched={touched.paymentStatus} required />
      </div>

      <div className="flex items-center justify-between rounded-xl bg-slate-50 p-4 text-sm">
        <div>
          <span className="text-slate-500">Net Payable:</span>{' '}
          <strong className="text-slate-900">₹{total.toFixed(2)}</strong>
        </div>
        <div>
          <span className="text-slate-500">Due Amount:</span>{' '}
          <strong className={due > 0 ? 'text-amber-600' : 'text-emerald-600'}>₹{due.toFixed(2)}</strong>
        </div>
      </div>

      <div className="flex justify-end gap-3 pt-2">
        <button type="button" onClick={onClose} className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">Cancel</button>
        <FormSubmitButton label={initialData ? 'Update Invoice' : 'Generate Invoice'} />
      </div>
    </form>
  );
}

export default function BillingPage() {
  const { data, deleteRecord } = useClinic();
  return (
    <CrudModule
      title="Billing"
      entityName="Invoice"
      subtitle="Generate invoices, calculate taxes, discounts, and track payments"
      items={data.billing}
      searchKeys={['invoiceNumber', 'paymentMethod', 'paymentStatus']}
      onDelete={(id) => deleteRecord('billing', id)}
      addButtonLabel="New Invoice"
      columns={[
        { key: 'invoiceNumber', label: 'Invoice #' },
        { key: 'patientId', label: 'Patient' },
        { key: 'paidAmount', label: 'Paid (₹)', render: (b) => `₹${b.paidAmount}` },
        { key: 'paymentMethod', label: 'Method' },
        { key: 'paymentStatus', label: 'Status' },
      ]}
      renderForm={(props) => <BillingForm {...props} />}
    />
  );
}
