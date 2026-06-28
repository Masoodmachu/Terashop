import { useState, useEffect } from 'react';
import { db } from './utils/db';
import { signInWithPopup } from 'firebase/auth';
import { auth, googleProvider } from './utils/firebase';

function LoginApp() {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  
  useEffect(() => {
    db.init(); // ensure db is seeded
  }, []);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const users = await db.getUsers();
      let user = users.find(u => u.username === username);

      if (isLogin) {
        if (!user) {
          if (username === 'admin' && password === 'password') {
            // Seed admin on demand if it somehow didn't exist
            user = { id: 'u1', username: 'admin', email: 'admin@agency.com', password: 'password', role: 'admin', provider: 'local' };
            await db.saveUsers([user]);
          } else {
            setError('User not found. Please register.');
            setIsLoading(false);
            return;
          }
        }
        if (user.password !== password) {
          setError('Incorrect password.');
          setIsLoading(false);
          return;
        }
      } else {
        if (user) {
          setError('Username is already taken.');
          setIsLoading(false);
          return;
        }
        if (password !== confirmPassword) {
          setError('Passwords do not match.');
          setIsLoading(false);
          return;
        }
        // Register new user
        user = { 
          id: 'u' + Date.now(), 
          username, 
          email,
          password, 
          role: 'user',
          provider: 'local'
        };
        await db.saveUsers([user]);
      }

      // Success, log them in
      db.login(user);
      
      // Redirect based on role or intent
      if (user.role === 'admin') {
        window.location.href = '/admin.html';
      } else {
        const urlParams = new URLSearchParams(window.location.search);
        const redirect = urlParams.get('redirect');
        if (redirect) {
          window.location.href = '/' + redirect;
        } else {
          window.location.href = '/terarium.html'; // Default user route
        }
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'An error occurred during authentication.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleAuth = async () => {
    setIsGoogleLoading(true);
    setError('');
    
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const credential = result.user;
      
      const users = await db.getUsers();
      let user = users.find(u => u.email === credential.email);
      
      if (!user) {
        // Create new user in our local db based on their real Google details
        user = { 
          id: 'g' + credential.uid.substring(0, 8), 
          username: credential.displayName || 'Google User', 
          email: credential.email || '',
          role: 'user',
          provider: 'google'
        };
        await db.saveUsers([user]);
      }
      
      db.login(user);
      
      // Redirect
      const urlParams = new URLSearchParams(window.location.search);
      const redirect = urlParams.get('redirect');
      window.location.href = redirect ? '/' + redirect : '/terarium.html';
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to authenticate with Google');
      setIsGoogleLoading(false);
    }
  };

  return (
    <div className="w-full min-h-screen bg-black text-white selection:bg-white/20 flex flex-col items-center justify-center p-8">
      <form onSubmit={handleAuth} className="liquid-glass-strong w-full max-w-md rounded-2xl p-8 flex flex-col gap-6 relative">
        <a href="/" className="absolute top-4 left-4 text-white/50 hover:text-white transition-colors">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M15 18l-6-6 6-6"/></svg>
        </a>
        <h2 className="font-heading italic text-4xl text-center mb-4 mt-4">
          {isLogin ? 'Welcome Back' : 'Create Account'}
        </h2>
        
        {error && <div className="text-red-400 font-body text-sm text-center">{error}</div>}

        <button 
          type="button" 
          onClick={handleGoogleAuth}
          disabled={isGoogleLoading}
          className="w-full bg-white text-black font-body font-medium py-3 rounded-lg hover:bg-white/90 transition-colors flex items-center justify-center gap-3 disabled:opacity-70 disabled:cursor-not-allowed"
        >
          {isGoogleLoading ? (
            <svg className="animate-spin h-5 w-5 text-black" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
          ) : (
            <>
              <svg width="20" height="20" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
              </svg>
              Continue with Google
            </>
          )}
        </button>

        <div className="flex items-center gap-4 my-2">
          <div className="flex-1 h-px bg-white/10"></div>
          <div className="text-white/40 text-sm font-body">OR</div>
          <div className="flex-1 h-px bg-white/10"></div>
        </div>

        <input 
          required 
          type="text" 
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="Username" 
          className="bg-white/5 border border-white/10 rounded-lg p-4 font-body text-white placeholder-white/30 focus:outline-none focus:border-white/40" 
        />
        
        <input 
          required 
          type="password" 
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Password" 
          className="bg-white/5 border border-white/10 rounded-lg p-4 font-body text-white placeholder-white/30 focus:outline-none focus:border-white/40" 
        />

        {!isLogin && (
          <>
            <input 
              required 
              type="email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email Address" 
              className="bg-white/5 border border-white/10 rounded-lg p-4 font-body text-white placeholder-white/30 focus:outline-none focus:border-white/40" 
            />
            <input 
              required 
              type="password" 
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm Password" 
              className="bg-white/5 border border-white/10 rounded-lg p-4 font-body text-white placeholder-white/30 focus:outline-none focus:border-white/40" 
            />
          </>
        )}

        <button 
          type="submit" 
          disabled={isLoading}
          className="w-full bg-white text-black font-body font-medium py-4 rounded-xl hover:bg-white/90 transition-colors mt-4 text-lg disabled:opacity-70 disabled:cursor-not-allowed"
        >
          {isLoading ? 'Loading...' : (isLogin ? 'Login' : 'Sign Up')}
        </button>
        
        <div className="text-center text-white/50 text-sm font-body mt-2">
          {isLogin ? "Don't have an account? " : "Already have an account? "}
          <button 
            type="button" 
            onClick={() => {
              setIsLogin(!isLogin);
              setError('');
            }} 
            className="text-white hover:underline focus:outline-none"
          >
            {isLogin ? 'Sign up' : 'Log in'}
          </button>
        </div>
      </form>
    </div>
  );
}

export default LoginApp;
