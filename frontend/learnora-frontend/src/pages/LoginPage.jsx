import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { AlertCircle, Clock, Lock, Mail } from 'lucide-react';
import { AuthIllustration } from '../components/AuthIllustration';
import { SpringButton } from '../components/SpringButton';
import { useMotionPreferences } from '../context/MotionPreferencesContext';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [pendingNotice, setPendingNotice] = useState(false);
  const { isMotionOff, isReduced, spring } = useMotionPreferences();

  const validate = () => {
    const errors = {};
    if (!email.trim()) {
      errors.email = 'Email address is required.';
    } else if (!EMAIL_REGEX.test(email.trim())) {
      errors.email = 'Enter a valid email address.';
    }
    if (!password) {
      errors.password = 'Password is required.';
    }
    return errors;
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const errors = validate();
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      setPendingNotice(false);
      return;
    }
    setPendingNotice(true);
  };

  const cardMotion = isMotionOff
    ? {}
    : isReduced
      ? {
          initial: { opacity: 0 },
          animate: { opacity: 1 },
          transition: { duration: 0.16 },
        }
      : {
          initial: { opacity: 0, y: 18 },
          animate: { opacity: 1, y: 0 },
          transition: spring,
        };

  return (
    <section className="learnora-light-grid flex min-h-[calc(100vh-14rem)] items-center bg-[#F5F7FC] px-4 py-12 sm:px-6 lg:px-8">
      <motion.div
        {...cardMotion}
        className="mx-auto grid w-full max-w-5xl overflow-hidden rounded-3xl border border-[#E2E8F0] bg-white shadow-xl lg:grid-cols-12"
      >
        <div className="relative flex flex-col justify-between bg-[#09152B] p-8 text-white sm:p-10 lg:col-span-5">
          <div
            className="learnora-hero-grid pointer-events-none absolute inset-0 opacity-60"
            aria-hidden="true"
          />
          <div className="relative">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#101F3D] px-3 py-1 text-xs font-medium text-[#32D6C0]">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Auth Service pending</span>
            </span>
            <h1 className="mt-5 font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl">
              Sign in to Learnora
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[#B6C4DC]">
              Access your student enrollments or administrator catalog workspace
              once User/Auth Service (:8080) JWT issuance is enabled.
            </p>
          </div>

          <div className="relative mt-8 hidden lg:block">
            <AuthIllustration />
          </div>
        </div>

        <div className="p-8 sm:p-10 lg:col-span-7">
          <div className="rounded-xl border border-[#4969FF]/20 bg-[#4969FF]/6 p-4 text-xs leading-relaxed text-[#101F3D]">
            <strong>Backend status:</strong> <code>POST /api/auth/login</code>{' '}
            on port <code>8080</code> is pending implementation. Form validation is
            live; login submission will remain pending without issuing fake tokens.
          </div>

          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
            <div>
              <label
                htmlFor="login-email"
                className="block text-sm font-semibold text-[#09152B]"
              >
                Email address
              </label>
              <div className="relative mt-1.5">
                <Mail
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#51607A]"
                  aria-hidden="true"
                />
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  aria-invalid={Boolean(fieldErrors.email)}
                  aria-describedby={fieldErrors.email ? 'login-email-error' : undefined}
                  placeholder="student@learnora.dev"
                  className="w-full rounded-xl border border-[#CBD5E1] bg-[#F5F7FC] py-2.5 pl-10 pr-4 text-sm text-[#09152B] placeholder:text-[#64748B] focus:border-[#4969FF] focus:bg-white focus:outline-none"
                />
              </div>
              {fieldErrors.email && (
                <p id="login-email-error" className="mt-1.5 text-xs font-medium text-[#DC2626]">
                  {fieldErrors.email}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-sm font-semibold text-[#09152B]"
              >
                Password
              </label>
              <div className="relative mt-1.5">
                <Lock
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#51607A]"
                  aria-hidden="true"
                />
                <input
                  id="login-password"
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  aria-invalid={Boolean(fieldErrors.password)}
                  aria-describedby={
                    fieldErrors.password ? 'login-password-error' : undefined
                  }
                  placeholder="Enter your password"
                  className="w-full rounded-xl border border-[#CBD5E1] bg-[#F5F7FC] py-2.5 pl-10 pr-4 text-sm text-[#09152B] placeholder:text-[#64748B] focus:border-[#4969FF] focus:bg-white focus:outline-none"
                />
              </div>
              {fieldErrors.password && (
                <p
                  id="login-password-error"
                  className="mt-1.5 text-xs font-medium text-[#DC2626]"
                >
                  {fieldErrors.password}
                </p>
              )}
            </div>

            {pendingNotice && (
              <div
                role="status"
                className="flex items-start gap-3 rounded-xl border border-[#F59E0B]/40 bg-[#FEF3C7]/50 p-4 text-xs leading-relaxed text-[#09152B]"
              >
                <AlertCircle
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#B45309]"
                  aria-hidden="true"
                />
                <div>
                  <span className="font-semibold">Authentication pending:</span>{' '}
                  Inputs passed client validation, and live sign-in awaits the Auth
                  Service (<code>http://localhost:8080/api/auth/login</code>).
                </div>
              </div>
            )}

            <SpringButton type="submit" variant="primary" className="w-full">
              Sign in
            </SpringButton>
          </form>

          <p className="mt-6 text-center text-sm text-[#51607A]">
            New to Learnora?{' '}
            <Link
              to="/register"
              className="font-semibold text-[#4969FF] hover:underline"
            >
              Create a student account
            </Link>
          </p>
        </div>
      </motion.div>
    </section>
  );
}
