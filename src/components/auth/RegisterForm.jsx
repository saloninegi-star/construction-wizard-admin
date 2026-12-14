import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight } from "lucide-react";
import Input from '../common/Input.jsx';
import Button from '../common/Button.jsx';
import { useAuth } from '../../context/AuthContext.jsx';

export default function RegisterForm() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register(form);
      navigate('/admin');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={submit} className="auth-form">
      <Input id="reg-name" label="Full name" name="name" value={form.name} onChange={change} placeholder="Your name" required />
      <Input id="reg-email" label="Email" type="email" name="email" value={form.email} onChange={change} placeholder="name@example.com" required />
      <Input id="reg-pass" label="Password" type="password" name="password" value={form.password} onChange={change} placeholder="At least 6 characters" required />
      {error && <p className="form-error" role="alert">{error}</p>}
      <Button type="submit" block loading={loading}>Create account <ArrowRight size={16} /></Button>
    </form>
  );
}
