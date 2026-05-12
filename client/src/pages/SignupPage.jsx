import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { api } from '../api/client.js';
import AuthShell from '../components/AuthShell.jsx';

export default function SignupPage() {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');

  if (isAuthenticated) return <Navigate to="/" replace />;

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    try {
      const data = await api('/auth/signup', {
        method: 'POST',
        body: JSON.stringify({ email, password, name }),
      });
      login(data);
      navigate('/');
    } catch (err) {
      setError(err.body?.error || err.message);
    }
  }

  return (
    <AuthShell>
      <div className="auth-card">
        <h1 className="auth-form-title">Create account</h1>
        <p className="auth-teaser">Start building AI-generated sites for your business.</p>
        <form onSubmit={handleSubmit}>
          <div className="field">
            <label className="label" htmlFor="name">
              Name (optional)
            </label>
            <input id="name" className="input" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="field">
            <label className="label" htmlFor="email">
              Email
            </label>
            <input id="email" className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>
          <div className="field">
            <label className="label" htmlFor="password">
              Password
            </label>
            <input
              id="password"
              className="input"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
            />
          </div>
          {error ? <p className="error-text">{error}</p> : null}
          <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
            Sign up
          </button>
          <p style={{ marginTop: '1rem', color: 'inherit', fontSize: '0.95rem', opacity: 0.85 }}>
            Already have an account? <Link to="/login">Log in</Link>
          </p>
        </form>
      </div>
    </AuthShell>
  );
}
