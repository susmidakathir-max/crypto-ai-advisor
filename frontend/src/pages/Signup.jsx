import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { authService } from '../services/auth.service';

const Signup = () => {
  const { login } = useAuth();
  const navigate  = useNavigate();
  const [form, setForm]          = useState({ name:'', email:'', password:'' });
  const [errors, setErrors]      = useState({});
  const [serverError, setServer] = useState('');
  const [loading, setLoading]    = useState(false);

  const validate = () => {
    const e = {};
    if (!form.name.trim())             e.name = 'Name is required';
    else if (form.name.trim().length < 2) e.name = 'Min 2 characters';
    if (!form.email.trim())            e.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Enter a valid email';
    if (!form.password)                e.password = 'Password is required';
    else if (form.password.length < 6) e.password = 'Min 6 characters';
    return e;
  };
  const onChange = (e) => {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }));
    if (errors[e.target.name]) setErrors(ev => ({ ...ev, [e.target.name]:'' }));
  };
  const onSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setLoading(true); setServer('');
    try {
      const data = await authService.signup(form);
      login(data.user, data.token);
      navigate('/dashboard');
    } catch (err) { setServer(err.response?.data?.message || 'Something went wrong'); }
    finally { setLoading(false); }
  };

  return (
    <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center',
                  background:'var(--bg-page)', padding:'1rem', position:'relative', overflow:'hidden' }}>
      <div style={{ position:'absolute', top:'-80px', right:'5%',
                    width:'500px', height:'400px', borderRadius:'50%',
                    background:'radial-gradient(ellipse,rgba(139,92,246,.07) 0%,transparent 70%)',
                    pointerEvents:'none' }} />
      <div style={{ position:'absolute', bottom:'-80px', left:'5%',
                    width:'400px', height:'400px', borderRadius:'50%',
                    background:'radial-gradient(ellipse,rgba(6,182,212,.06) 0%,transparent 70%)',
                    pointerEvents:'none' }} />

      <div className="animate-fade-in" style={{ width:'100%', maxWidth:'400px', position:'relative' }}>
        <div style={{ display:'flex', justifyContent:'center', marginBottom:'2rem' }}>
          <Link to="/" style={{ display:'flex', alignItems:'center', gap:'10px', textDecoration:'none' }}>
            <div style={{ width:'40px', height:'40px', borderRadius:'12px',
                          background:'var(--gradient-brand)',
                          display:'flex', alignItems:'center', justifyContent:'center',
                          fontSize:'20px', boxShadow:'0 0 20px rgba(59,130,246,.35)' }}>₿</div>
            <span style={{ fontSize:'20px', fontWeight:700, color:'var(--text-1)' }}>
              Crypto<span style={{ color:'var(--blue)' }}>AI</span>
            </span>
          </Link>
        </div>

        <div style={{ background:'var(--bg-card)', border:'.5px solid var(--border-md)',
                      borderRadius:'var(--radius-xl)', padding:'2rem',
                      boxShadow:'var(--shadow-modal)' }}>
          <h1 style={{ fontSize:'20px', fontWeight:700, color:'var(--text-1)', marginBottom:'4px' }}>Create account</h1>
          <p style={{ fontSize:'13px', color:'var(--text-3)', marginBottom:'1.5rem' }}>
            Start tracking your crypto portfolio with AI insights.
          </p>

          {serverError && (
            <div style={{ padding:'10px 14px', background:'var(--red-bg)',
                          border:'.5px solid var(--red-border)', borderRadius:'var(--radius-sm)',
                          color:'var(--red)', fontSize:'13px', marginBottom:'1.25rem' }}>
              {serverError}
            </div>
          )}

          <form onSubmit={onSubmit} noValidate style={{ display:'flex', flexDirection:'column', gap:'1rem' }}>
            <div>
              <label className="form-label" htmlFor="name">Full name</label>
              <input id="name" name="name" type="text" autoComplete="name"
                placeholder="Satoshi Nakamoto" value={form.name} onChange={onChange}
                className={`input-field ${errors.name ? 'error' : ''}`} />
              {errors.name && <p className="error-text">⚠ {errors.name}</p>}
            </div>
            <div>
              <label className="form-label" htmlFor="email">Email</label>
              <input id="email" name="email" type="email" autoComplete="email"
                placeholder="satoshi@bitcoin.org" value={form.email} onChange={onChange}
                className={`input-field ${errors.email ? 'error' : ''}`} />
              {errors.email && <p className="error-text">⚠ {errors.email}</p>}
            </div>
            <div>
              <label className="form-label" htmlFor="password">Password</label>
              <input id="password" name="password" type="password" autoComplete="new-password"
                placeholder="Min 6 characters" value={form.password} onChange={onChange}
                className={`input-field ${errors.password ? 'error' : ''}`} />
              {errors.password && <p className="error-text">⚠ {errors.password}</p>}
            </div>
            <button type="submit" className="btn-primary" disabled={loading} style={{ marginTop:'4px' }}>
              {loading ? <><span className="spinner" />Creating account…</> : 'Create account →'}
            </button>
          </form>

          <p style={{ textAlign:'center', fontSize:'13px', color:'var(--text-3)', marginTop:'1.5rem' }}>
            Already have an account?{' '}
            <Link to="/login" style={{ color:'var(--blue)', textDecoration:'none', fontWeight:500 }}>
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};
export default Signup;
