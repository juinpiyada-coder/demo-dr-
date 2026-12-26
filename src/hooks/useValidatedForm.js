import { useState, useRef, useEffect, useCallback } from 'react';
import { validateField, validateForm, focusFirstInvalidField } from '../validation/validationEngine';

export function useValidatedForm({ initialValues, schema, lang = 'en', context = {}, onSubmit }) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const formRef = useRef(null);

  // Re-translate active errors if language changes
  useEffect(() => {
    setErrors((prev) => {
      const next = {};
      for (const key of Object.keys(prev)) {
        const err = validateField(schema, key, values[key], values, lang, context);
        if (err) next[key] = err;
      }
      return next;
    });
  }, [lang]);

  const handleChange = useCallback(
    (name, value) => {
      setValues((prev) => {
        const updated = { ...prev, [name]: value };
        if (touched[name] || errors[name]) {
          const err = validateField(schema, name, value, updated, lang, context);
          setErrors((e) => {
            const copy = { ...e };
            if (err) copy[name] = err;
            else delete copy[name];
            return copy;
          });
        }
        return updated;
      });
    },
    [schema, lang, context, touched, errors]
  );

  const handleBlur = useCallback(
    (name) => {
      setTouched((t) => ({ ...t, [name]: true }));
      const err = validateField(schema, name, values[name], values, lang, context);
      setErrors((e) => {
        const copy = { ...e };
        if (err) copy[name] = err;
        else delete copy[name];
        return copy;
      });
    },
    [schema, values, lang, context]
  );

  const handleSubmit = useCallback(
    (e) => {
      if (e && e.preventDefault) e.preventDefault();
      const allTouched = Object.keys(schema).reduce((acc, k) => ({ ...acc, [k]: true }), {});
      setTouched(allTouched);
      const { isValid, errors: newErrors } = validateForm(schema, values, lang, context);
      setErrors(newErrors);
      if (!isValid) {
        focusFirstInvalidField(newErrors, formRef);
        return false;
      }
      if (onSubmit) onSubmit(values);
      return true;
    },
    [schema, values, lang, context, onSubmit]
  );

  const resetForm = useCallback(
    (nextValues = initialValues) => {
      setValues(nextValues);
      setErrors({});
      setTouched({});
    },
    [initialValues]
  );

  return {
    values,
    setValues,
    errors,
    touched,
    formRef,
    handleChange,
    handleBlur,
    handleSubmit,
    resetForm,
  };
}
