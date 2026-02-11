import { useState } from 'react';
import { LogIn, Mail, Lock } from 'lucide-react';
import '../styles/Auth.css';

interface LoginProps {
  onLogin: (user: any) => void;
  onSwitchToSignup: () => void;
}

export function Login({ onLogin, onSwitchToSignup }: LoginProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!email.trim() || !password.trim()) {
      setError('All fields are required');
      setLoading(false);
      return;
    }

    try {
      console.log(import.meta.env.VITE_BACKEND_URL);
      
      const response = await fetch(`${import.meta.env.VITE_BACKEND_URL || 'http://localhost:5001/api/v1'}/users/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      
      if (!response.ok) {
        throw new Error('Invalid credentials');
      }
      
      const apiResponse = await response.json();
      console.log('Login API response:', apiResponse);
      
      // Extract user data and tokens from the nested response structure
      if (apiResponse.success && apiResponse.data) {
        const userData = {
          id: apiResponse.data.user._id,
          _id: apiResponse.data.user._id,
          username: apiResponse.data.user.username,
          email: apiResponse.data.user.email,
          accessToken: apiResponse.data.accessToken,
          refreshToken: apiResponse.data.refreshToken
        };
        onLogin(userData);
      } else {
        throw new Error('Invalid response format');
      }

    
    } catch (err: any) {
      setError(err.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          <div className="auth-icon">
            <LogIn size={40} />
          </div>
          <h1 className="auth-title">Welcome Back</h1>
          <p className="auth-subtitle">Log in to your account</p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          {error && <div className="auth-error">{error}</div>}

          <div className="form-group">
            <label htmlFor="email">Email</label>
            <div className="input-with-icon">
              <Mail className="input-icon" size={18} />
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                autoFocus
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <div className="input-with-icon">
              <Lock className="input-icon" size={18} />
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
              />
            </div>
          </div>

          <button 
            type="submit" 
            className="submit-button"
            disabled={loading}
          >
            {loading ? 'Logging in...' : 'Log In'}
          </button>
        </form>

        <div className="auth-footer">
          <p>Don't have an account?</p>
          <button onClick={onSwitchToSignup} className="auth-switch-button">
            Sign Up
          </button>
        </div>
      </div>
    </div>
  );
}
