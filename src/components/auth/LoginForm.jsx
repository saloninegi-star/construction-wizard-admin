import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff } from 'lucide-react';
import Input from '../common/Input.jsx';
import Button from '../common/Button.jsx';
import { useAuth } from '../../context/AuthContext.jsx';

export default function LoginForm({ onForgot }) {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    const email = form.email.trim();
    if (!email || !form.password) {
      setError('Email and password are required.');
      return;
    }
    setLoading(true);
    try {
      await login({ email, password: form.password });
      navigate('/admin');
    } catch (err) {
      setError(err.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={submit} className="auth-form">
      <Input
        id="login-email"
        label="Email"
        type="email"
        name="email"
        value={form.email}
        onChange={change}
        placeholder="admin@lms.local"
        required
      />
      <Input
        id="login-pass"
        label="Password"
        type={show ? 'text' : 'password'}
        name="password"
        value={form.password}
        onChange={change}
        placeholder="Enter your password"
        required
        adornment={
          <button
            type="button"
            className="icon-btn"
            onClick={() => setShow(!show)}
            aria-label={show ? 'Hide password' : 'Show password'}
          >
            {show ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        }
      />
      <div className="row-between">
        <label className="check">
          <input type="checkbox" /> Remember me
        </label>
        <button type="button" className="link-btn" onClick={onForgot}>
          Forgot password?
        </button>
      </div>
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      <Button type="submit" block loading={loading}>
        Log in <ArrowRight size={16} />
      </Button>
    </form>
  );
}
