export default function Button({ variant = 'primary', block, loading, children, ...props }) {
  return (
    <button className={`btn btn-${variant} ${block ? 'btn-block' : ''}`} disabled={loading || props.disabled} {...props}>
      {loading ? 'Please wait…' : children}
    </button>
  );
}
