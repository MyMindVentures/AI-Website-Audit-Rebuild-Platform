import React from 'react';
import { motion } from 'motion/react';

interface AuthScreenProps {
  onLoginGoogle: () => void;
  onLoginEmail: (email: string, password: string) => Promise<void>;
  onSignUpEmail: (email: string, password: string) => Promise<void>;
}

export default function AuthScreen({ onLoginGoogle, onLoginEmail, onSignUpEmail }: AuthScreenProps) {
  const [mode, setMode] = React.useState<'login' | 'signup'>('login');
  const [method, setMethod] = React.useState<'google' | 'email'>('google');
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      if (mode === 'login') {
        await onLoginEmail(email, password);
      } else {
        await onSignUpEmail(email, password);
        setError("Sign up successful! Please check your email for confirmation.");
      }
    } catch (err: any) {
      setError(err.message || "An error occurred during authentication.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#08090a] text-white flex flex-col font-sans selection:bg-blue-500/30 overflow-hidden relative">
      {/* Background Atmospheric Glows */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-500/10 blur-[120px] rounded-full" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-purple-500/5 blur-[120px] rounded-full" />
      
      {/* Top Header Branding */}
      <header className="p-8 flex justify-between items-center relative z-10">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center">
            <span className="material-symbols-outlined text-cyan-400 text-lg">hub</span>
          </div>
          <span className="text-[11px] font-bold tracking-[0.2em] text-cyan-400 uppercase">Orbital Security</span>
        </div>
        <div className="flex items-center gap-2 text-white/20">
          <span className="material-symbols-outlined text-sm">settings_input_antenna</span>
        </div>
      </header>

      {/* Main Auth Content */}
      <main className="flex-1 flex items-center justify-center p-6 relative z-10">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-[440px] relative"
        >
          {/* Subtle Outer Glow */}
          <div className="absolute inset-x-0 -top-20 h-40 bg-cyan-500/10 blur-[60px] opacity-50" />
          
          <div className="relative glass-morphic bg-[#131416]/80 border border-white/5 rounded-[32px] p-10 md:p-12 overflow-hidden shadow-2xl">
            {/* Top Security Badge */}
            <div className="flex justify-center mb-10">
              <div className="px-4 py-1.5 rounded-full bg-white/5 border border-white/10 flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse shadow-[0_0_8px_rgba(34,211,238,0.8)]" />
                <span className="text-[10px] font-black uppercase tracking-[0.15em] text-white/50">Secured Orbital Protocol</span>
              </div>
            </div>

            {/* Title Section */}
            <div className="text-center mb-10">
              <motion.h1 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="text-4xl md:text-5xl font-headline font-black tracking-tight text-white mb-4"
              >
                Reweb AI
              </motion.h1>
              <motion.p 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="text-white/40 font-medium tracking-wide"
              >
                {mode === 'login' ? 'Access the Intelligence Vault' : 'Initialize New Account'}
              </motion.p>
            </div>

            {error && (
              <motion.div 
                initial={{ opacity: 0, y: -10 }} 
                animate={{ opacity: 1, y: 0 }}
                className={`mb-6 p-4 rounded-xl text-[10px] font-bold uppercase tracking-widest border ${
                  error.includes('successful') 
                    ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' 
                    : 'bg-red-500/10 border-red-500/20 text-red-400'
                }`}
              >
                {error}
              </motion.div>
            )}

            {method === 'google' ? (
              <div className="space-y-4">
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                >
                  <button 
                    onClick={onLoginGoogle}
                    className="group w-full relative h-16 rounded-full bg-gradient-to-r from-blue-600 to-purple-600 p-[1px] transition-transform active:scale-[0.98] shadow-lg shadow-blue-500/20"
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full blur-md opacity-0 group-hover:opacity-40 transition-opacity" />
                    <div className="relative h-full w-full rounded-full bg-[#08090a]/10 flex items-center justify-center gap-3">
                      <div className="w-6 h-6 bg-white rounded-full flex items-center justify-center">
                        <svg className="w-3.5 h-3.5" viewBox="0 0 24 24">
                          <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                          <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                          <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05" />
                          <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                        </svg>
                      </div>
                      <span className="font-bold text-sm tracking-wide">Continue with Google</span>
                    </div>
                  </button>
                </motion.div>

                <div className="pt-4 text-center">
                  <button 
                    onClick={() => setMethod('email')}
                    className="text-[10px] font-bold text-white/30 uppercase tracking-[0.2em] hover:text-white/60 transition-colors"
                  >
                    Use Password instead
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <input
                    type="email"
                    placeholder="EMAIL ADDRESS"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="w-full h-14 bg-white/5 border border-white/10 rounded-2xl px-6 text-sm font-medium tracking-wide focus:outline-none focus:border-cyan-500/50 focus:bg-white/10 transition-all placeholder:text-white/20"
                  />
                  <input
                    type="password"
                    placeholder="PASSWORD"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="w-full h-14 bg-white/5 border border-white/10 rounded-2xl px-6 text-sm font-medium tracking-wide focus:outline-none focus:border-cyan-500/50 focus:bg-white/10 transition-all placeholder:text-white/20"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className={`w-full h-14 rounded-full bg-white text-black font-black text-xs uppercase tracking-[0.2em] transition-all hover:scale-[1.02] active:scale-[0.98] ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  {loading ? 'Processing...' : (mode === 'login' ? 'Authenticate' : 'Register')}
                </button>

                <div className="flex items-center justify-between pt-4">
                  <button 
                    type="button"
                    onClick={() => setMethod('google')}
                    className="text-[10px] font-bold text-white/30 uppercase tracking-[0.2em] hover:text-white/60 transition-colors"
                  >
                    ← Back
                  </button>
                  <button 
                    type="button"
                    onClick={() => setMode(mode === 'login' ? 'signup' : 'login')}
                    className="text-[10px] font-bold text-cyan-400 uppercase tracking-[0.2em] hover:text-cyan-300 transition-colors"
                  >
                    {mode === 'login' ? 'Sign Up' : 'Log In'}
                  </button>
                </div>
              </form>
            )}

            {/* Supplemental Info */}
            <div className="mt-8 text-center">
              <button className="text-[10px] font-bold text-white/30 uppercase tracking-[0.2em] hover:text-white/60 transition-colors">
                Request Access Key
              </button>
            </div>

            {/* Bottom Status Info */}
            <div className="mt-12 pt-8 border-t border-white/5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]" />
                <span className="text-[9px] font-black uppercase tracking-widest text-white/30">Encryption: AES-256 Enabled</span>
              </div>
              <span className="text-[9px] font-black uppercase tracking-widest text-white/10 italic">Secure Node 01</span>
            </div>
          </div>
        </motion.div>
      </main>

      {/* Footer Meta */}
      <footer className="p-8 text-center relative z-10">
        <span className="text-[10px] font-bold tracking-[0.3em] text-white/10 uppercase">v4.2.0-secure</span>
      </footer>
    </div>
  );
}
