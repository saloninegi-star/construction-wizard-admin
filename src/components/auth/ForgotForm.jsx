import { useState } from 'react';
import Input from '../common/Input.jsx';
import Button from '../common/Button.jsx';
       
export default function ForgotForm({ onBack }) {
  const [sent, setSent] = useState(false);
  const [email, setEmail] = useState('');
  if (sent) {
    return (
      <div className="auth-form">
        <p>If an account exists for <strong>{email}</strong>, a reset link will arrive shortly.</p>
        <Button variant="ghost" block onClick={onBack}>Back to log in</Button>
      </div>
    );
  }
  return (
    <form className="auth-form" onSubmit={(e) => { e.preventDefault(); setSent(true); }}>
      <Input id="fp-email" label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@example.com" required />
      <Button type="submit" block>Send reset link</Button>
      <button type="button" className="link-btn" onClick={onBack}>Back to log in</button>
    </form>
  );
}
