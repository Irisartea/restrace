import { useState, useCallback } from "react";

/**
 * Hook para manejar un formulario con validación zod.
 *
 *   const { values, errors, setField, validate, isDirty } = useFormState({
 *     initialValues: { nombre: "", rubro: "" },
 *     schema: MiSchema, // opcional, zod schema
 *   });
 *
 *   const onSubmit = async (e) => {
 *     e.preventDefault();
 *     const valid = validate();
 *     if (!valid) return;
 *     await guardar(values);
 *   };
 */
export function useFormState({ initialValues, schema = null }) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [isDirty, setDirty] = useState(false);

  const setField = useCallback((name, value) => {
    setValues((prev) => ({ ...prev, [name]: value }));
    setDirty(true);
    // limpiar error de ese campo al editar
    setErrors((prev) => {
      if (!prev[name]) return prev;
      const { [name]: _, ...rest } = prev;
      return rest;
    });
  }, []);

  const setMany = useCallback((updates) => {
    setValues((prev) => ({ ...prev, ...updates }));
    setDirty(true);
  }, []);

  const reset = useCallback(
    (newValues) => {
      setValues(newValues ?? initialValues);
      setErrors({});
      setDirty(false);
    },
    [initialValues],
  );

  const validate = useCallback(() => {
    if (!schema) return true;
    const result = schema.safeParse(values);
    if (result.success) {
      setErrors({});
      return true;
    }
    const newErrors = {};
    for (const issue of result.error.issues) {
      const path = issue.path[0];
      if (path && !newErrors[path]) {
        newErrors[path] = issue.message;
      }
    }
    setErrors(newErrors);
    return false;
  }, [schema, values]);

  return {
    values,
    errors,
    setField,
    setMany,
    reset,
    validate,
    isDirty,
    setErrors,
  };
}
