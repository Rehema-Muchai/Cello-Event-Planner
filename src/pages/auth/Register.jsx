import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Mail, Lock, User, Sparkles, UserPlus } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import ThemeToggle from '../../components/ui/ThemeToggle';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const inputClasses =
    'w-full rounded-xl border border-charcoal/10 bg-white/70 py-3 pl-11 pr-4 text-charcoal placeholder-charcoal/40 outline-none transition-all focus:border-violet/50 focus:ring-1 focus:ring-violet/50 dark:border-white/10 dark:bg-black/20 dark:text-cream dark:placeholder-cream/40';

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register(name, email, password);
      navigate('/dashboard');
    } catch {
      setError('Could not create account. Email may already be in use.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-cream p-4 text-charcoal transition-colors duration-300 dark:bg-charcoal dark:text-cream">
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -left-[10%] -top-[10%] h-[500px] w-[500px] rounded-full bg-violet/10 blur-[120px]" />
        <div className="absolute -bottom-[10%] -right-[10%] h-[500px] w-[500px] rounded-full bg-gold/5 blur-[120px]" />
      </div>

      <div className="absolute right-4 top-4 z-10">
        <ThemeToggle />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative my-8 w-full max-w-md rounded-3xl border border-charcoal/10 bg-white/90 p-8 shadow-2xl backdrop-blur-xl dark:border-white/10 dark:bg-white/10 sm:p-10"
      >
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gold/20 shadow-glow-gold">
            <Sparkles className="text-gold dark:text-gold-glow" size={28} />
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-charcoal dark:text-cream">Join Cello</h1>
          <p className="mt-1 text-sm text-charcoal/60 dark:text-cream/60">Start planning flawless celebrations today</p>
        </div>

        {error && (
          <div className="mb-4 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-center text-sm font-medium text-red-500">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative">
            <User className="absolute left-4 top-1/2 -translate-y-1/2 text-charcoal/40 dark:text-cream/40" size={18} />
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Full name"
              className={inputClasses}
            />
          </div>
          <div className="relative">
            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-charcoal/40 dark:text-cream/40" size={18} />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email address"
              className={inputClasses}
            />
          </div>
          <div className="relative">
            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-charcoal/40 dark:text-cream/40" size={18} />
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password (min 6 characters)"
              className={inputClasses}
            />
          </div>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gold py-3.5 font-bold text-charcoal shadow-glow-gold transition-all hover:bg-gold-glow disabled:opacity-50"
          >
            <UserPlus size={18} /> {loading ? 'Creating account...' : 'Create Account'}
          </motion.button>
        </form>

        <p className="mt-6 text-center text-sm text-charcoal/60 dark:text-cream/60">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-violet hover:underline dark:text-violet-glow">
            Sign in
          </Link>
        </p>
      </motion.div>
    </div>
  );
}