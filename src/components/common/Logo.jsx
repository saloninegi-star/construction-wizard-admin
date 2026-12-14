export default function Logo({ size = 40, text = true, light }) {
  return (
    <div className="logo">
      <img src="/logo.png" alt="Construction Wizards" width={size} height={size} />
      {text && <span className={light ? 'logo-text light' : 'logo-text'}>Construction Wizards</span>}
    </div>
  );
}
