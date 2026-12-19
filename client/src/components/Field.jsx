// A label + input + red error text under it.
export default function Field({ label, error, ...inputProps }) {
  return (
    <label className="field">
      <span>{label}</span>
      <input className={error ? 'invalid' : ''} {...inputProps} />
      {error && <small className="error-text">{error}</small>}
    </label>
  );
}
