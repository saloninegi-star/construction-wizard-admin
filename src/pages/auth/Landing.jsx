import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { BadgeCheck, Award, ClipboardCheck, ShieldCheck } from 'lucide-react';
import Logo from '../../components/common/Logo.jsx';
import LoginForm from '../../components/auth/LoginForm.jsx';
import RegisterForm from '../../components/auth/RegisterForm.jsx';
import ForgotForm from '../../components/auth/ForgotForm.jsx';
import { useAuth } from '../../context/AuthContext.jsx';

const TITLES = { login: 'Welcome back', register: 'Create admin account', forgot: 'Reset your password' };
const SUBS = {
  login: 'Sign in to manage courses, webinars, classes and learners.',
  register: 'Set up access to the Construction Wizards admin panel.',
  forgot: 'Enter your email and we will send you a reset link.',
};

export default function Landing() {
  const { isAuth } = useAuth();
  const [view, setView] = useState('login');
  if (isAuth) return <Navigate to="/admin" replace />;

  return (
    <main className="landing">
      <section className="landing-hero">
        <div className="hero-top">
          <span className="chip-dark">EDTECH ADMIN</span>
          <span className="chip-dark"><ShieldCheck size={14} /> ISO 9001:2015</span>
        </div>
        <div className="hero-body">
          <div className="hero-logo"><img src="/logo.png" alt="Construction Wizards" /></div>
          <h1>Your space to learn, create and share construction knowledge.</h1>
          <p className="hero-sub">Review content, manage mentors and learners, and keep every accredited module on track.</p>
          <div className="hero-points">
            <div><BadgeCheck size={20} /> Accredited modules</div>
            <div><Award size={20} /> Site badges</div>
            <div><ClipboardCheck size={20} /> CPD hours</div>
          </div>
        </div>
        <small>© {new Date().getFullYear()} Construction Wizards</small>
      </section>

      <section className="landing-panel">
        <div className="auth-box">
          <Logo size={44} />
          {view !== 'forgot' && (
            <div className="tabs" role="tablist">
              <button role="tab" aria-selected={view === 'login'} className={view === 'login' ? 'tab active' : 'tab'} onClick={() => setView('login')}>Log in</button>
              <button role="tab" aria-selected={view === 'register'} className={view === 'register' ? 'tab active' : 'tab'} onClick={() => setView('register')}>Create account</button>
            </div>
          )}
          <div>
            <h2>{TITLES[view]}</h2>
            <p className="page-sub">{SUBS[view]}</p>
          </div>
          {view === 'login' && <LoginForm onForgot={() => setView('forgot')} />}
          {view === 'register' && <RegisterForm />}
          {view === 'forgot' && <ForgotForm onBack={() => setView('login')} />}
        </div>
      </section>
    </main>
  );
}
