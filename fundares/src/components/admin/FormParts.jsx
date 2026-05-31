import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

/**
 * Shell estándar para páginas de formulario.
 * Provee header con back button, título, y wrapper consistente.
 */
export function FormShell({ title, subtitle, backTo, children }) {
  const navigate = useNavigate();
  return (
    <div className="page">
      <header className="page-head form-head">
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <button
            type="button"
            className="form-back"
            aria-label="Volver"
            onClick={() => navigate(backTo || -1)}
          >
            <ArrowLeft size={18} />
          </button>
          <div>
            <h1 className="page-title">{title}</h1>
            {subtitle && <p className="page-sub">{subtitle}</p>}
          </div>
        </div>
      </header>
      {children}
    </div>
  );
}

/**
 * Campo de formulario controlado. Soporta:
 *   <FormField label="Nombre" name="nombre" value={x} onChange={...} error={...} />
 *   <FormField type="textarea" rows={5} ... />
 *   <FormField type="select" options={[{value, label}]} ... />
 *   <FormField type="number" step="0.01" min="0" ... />
 */
export function FormField({
  label,
  name,
  value,
  onChange,
  error,
  hint,
  type = "text",
  required = false,
  disabled = false,
  options = [],
  rows = 3,
  placeholder,
  monospace = false,
  ...rest
}) {
  const id = `f-${name}`;
  const handleChange = (e) => onChange(e.target.value);

  return (
    <div className={`form-field${error ? " has-error" : ""}`}>
      <label htmlFor={id}>
        {label}
        {required && (
          <span className="form-required" aria-label="requerido">
            *
          </span>
        )}
      </label>

      {type === "textarea" ? (
        <textarea
          id={id}
          name={name}
          value={value || ""}
          onChange={handleChange}
          rows={rows}
          disabled={disabled}
          placeholder={placeholder}
          style={
            monospace
              ? { fontFamily: "ui-monospace, monospace", fontSize: ".88rem" }
              : undefined
          }
          {...rest}
        />
      ) : type === "select" ? (
        <select
          id={id}
          name={name}
          value={value || ""}
          onChange={handleChange}
          disabled={disabled}
          {...rest}
        >
          <option value="">{placeholder || "— Elegir —"}</option>
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      ) : type === "checkbox" ? (
        <label className="form-check">
          <input
            type="checkbox"
            id={id}
            name={name}
            checked={!!value}
            onChange={(e) => onChange(e.target.checked)}
            disabled={disabled}
          />
          <span>{hint || ""}</span>
        </label>
      ) : (
        <input
          id={id}
          name={name}
          type={type}
          value={value ?? ""}
          onChange={handleChange}
          disabled={disabled}
          placeholder={placeholder}
          required={required}
          style={
            monospace
              ? { fontFamily: "ui-monospace, monospace", fontSize: ".88rem" }
              : undefined
          }
          {...rest}
        />
      )}

      {hint && type !== "checkbox" && !error && (
        <span className="form-hint">{hint}</span>
      )}
      {error && <span className="form-error">{error}</span>}
    </div>
  );
}

/**
 * Fila de campos lado a lado. <FormRow>{ <FormField/> <FormField/> }</FormRow>
 */
export function FormRow({ children }) {
  return <div className="form-row">{children}</div>;
}

/**
 * Sección visual dentro del form. Para agrupar campos relacionados.
 */
export function FormSection({ title, children, hint }) {
  return (
    <section className="form-section">
      {title && <h2 className="form-section-title">{title}</h2>}
      {hint && <p className="form-section-hint">{hint}</p>}
      <div className="form-section-body">{children}</div>
    </section>
  );
}

/**
 * Acciones del formulario (botones).
 */
export function FormActions({
  onCancel,
  submitLabel = "Guardar",
  loading = false,
  canSubmit = true,
}) {
  return (
    <div className="form-actions">
      <button
        type="button"
        className="btn btn--ghost"
        onClick={onCancel}
        disabled={loading}
      >
        Cancelar
      </button>
      <button
        type="submit"
        className="btn btn--primary"
        disabled={loading || !canSubmit}
      >
        {loading ? "Guardando…" : submitLabel}
      </button>
    </div>
  );
}
