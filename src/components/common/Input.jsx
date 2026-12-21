export default function Input({ label, id, adornment, ...props }) {
  return (
    <label className="field" htmlFor={id}>
      <span className="field-label">{label}</span>
      <span className="field-box">
        <input id={id} className="field-input" {...props} />
        {adornment}
      </span>
    </label>     
  );
}
