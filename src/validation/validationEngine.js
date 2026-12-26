export function validateField(schema, fieldName, value, allValues, lang = 'en', context = {}) {
  const rule = schema[fieldName];
  if (!rule) return null;
  return rule(value, allValues, lang, context);
}

export function validateForm(schema, values, lang = 'en', context = {}) {
  const errors = {};
  let isValid = true;
  for (const fieldName of Object.keys(schema)) {
    const error = validateField(schema, fieldName, values[fieldName], values, lang, context);
    if (error) {
      errors[fieldName] = error;
      isValid = false;
    }
  }
  return { isValid, errors };
}

export function focusFirstInvalidField(errors, formRef) {
  const firstKey = Object.keys(errors)[0];
  if (!firstKey || !formRef?.current) return;
  const el = formRef.current.querySelector(`[name="${firstKey}"]`);
  if (el && typeof el.focus === 'function') {
    el.focus();
    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
}
