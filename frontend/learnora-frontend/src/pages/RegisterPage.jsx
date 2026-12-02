import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { AlertCircle, Clock, Lock, Mail, User } from 'lucide-react';
import { AuthIllustration } from '../components/AuthIllustration';
import { SpringButton } from '../components/SpringButton';
import { useMotionPreferences } from '../context/MotionPreferencesContext';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function RegisterPage() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [pendingNotice, setPendingNotice] = useState(false);
  const { isMotionOff, isReduced, spring } = useMotionPreferences();

  const validate = () => {
    const errors = {};
    const trimmedName = fullName.trim();
    if (!trimmedName) {
      errors.fullName = 'Full name is required.';
    } else if (trimmedName.length < 2 || trimmedName.length > 100) {
      errors.fullName = 'Full name must be between 2 and 100 characters.';
    }

    if (!email.trim()) {
      errors.email = 'Email address is required.';
    } else if (!EMAIL_REGEX.test(email.trim())) {
      errors.email = 'Enter a valid email address.';
    }

    if (!password) {
      errors.password = 'Password is required.';
    } else if (password.length < 8) {
      errors.password = 'Password must be at least 8 characters.';
    }

    if (!confirmPassword) {
      errors.confirmPassword = 'Confirm your password.';
    } else if (confirmPassword !== password) {
      errors.confirmPassword = 'Passwords do not match.';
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
              <span>Registration service pending</span>
            </span>
            <h1 className="mt-5 font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl">
              Create your student account
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[#B6C4DC]">
              Public registration provisions a dedicated Student role so you can
              enroll in courses and track progress once Auth Service (:8080) is
              connected.
            </p>
          </div>

          <div className="relative mt-8 hidden lg:block">
            <AuthIllustration />
          </div>
        </div>

        <div className="p-8 sm:p-10 lg:col-span-7">
          <div className="rounded-xl border border-[#4969FF]/20 bg-[#4969FF]/6 p-4 text-xs leading-relaxed text-[#101F3D]">
            <strong>Backend status:</strong>{' '}
            <code>POST /api/auth/register</code> on port <code>8080</code> is
            pending implementation. Client-side rules are active; no fake
            accounts are created locally.
          </div>

          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="reg-fullname"
                className="block text-sm font-semibold text-[#09152B]"
              >
                Full name
              </label>
              <div className="relative mt-1.5">
                <User
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#51607A]"
                  aria-hidden="true"
                />
                <input
                  id="reg-fullname"
                  type="text"
                  autoComplete="name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  aria-invalid={Boolean(fieldErrors.fullName)}
                  aria-describedby={
                    fieldErrors.fullName ? 'reg-fullname-error' : undefined
                  }
                  placeholder="Ananya Sharma"
                  className="w-full rounded-xl border border-[#CBD5E1] bg-[#F5F7FC] py-2.5 pl-10 pr-4 text-sm text-[#09152B] placeholder:text-[#64748B] focus:border-[#4969FF] focus:bg-white focus:outline-none"
                />
              </div>
              {fieldErrors.fullName && (
                <p
                  id="reg-fullname-error"
                  className="mt-1 text-xs font-medium text-[#DC2626]"
                >
                  {fieldErrors.fullName}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="reg-email"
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
                  id="reg-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  aria-invalid={Boolean(fieldErrors.email)}
                  aria-describedby={fieldErrors.email ? 'reg-email-error' : undefined}
                  placeholder="ananya.sharma@example.com"
                  className="w-full rounded-xl border border-[#CBD5E1] bg-[#F5F7FC] py-2.5 pl-10 pr-4 text-sm text-[#09152B] placeholder:text-[#64748B] focus:border-[#4969FF] focus:bg-white focus:outline-none"
                />
              </div>
              {fieldErrors.email && (
                <p
                  id="reg-email-error"
                  className="mt-1 text-xs font-medium text-[#DC2626]"
                >
                  {fieldErrors.email}
                </p>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="reg-password"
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
                    id="reg-password"
                    type="password"
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    aria-invalid={Boolean(fieldErrors.password)}
                    aria-describedby={
                      fieldErrors.password ? 'reg-password-error' : undefined
                    }
                    placeholder="Min. 8 characters"
                    className="w-full rounded-xl border border-[#CBD5E1] bg-[#F5F7FC] py-2.5 pl-10 pr-4 text-sm text-[#09152B] placeholder:text-[#64748B] focus:border-[#4969FF] focus:bg-white focus:outline-none"
                  />
                </div>
                {fieldErrors.password && (
                  <p
                    id="reg-password-error"
                    className="mt-1 text-xs font-medium text-[#DC2626]"
                  >
                    {fieldErrors.password}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="reg-confirm-password"
                  className="block text-sm font-semibold text-[#09152B]"
                >
                  Confirm password
                </label>
                <div className="relative mt-1.5">
                  <Lock
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#51607A]"
                    aria-hidden="true"
                  />
                  <input
                    id="reg-confirm-password"
                    type="password"
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    aria-invalid={Boolean(fieldErrors.confirmPassword)}
                    aria-describedby={
                      fieldErrors.confirmPassword ? 'reg-confirm-error' : undefined
                    }
                    placeholder="Repeat password"
                    className="w-full rounded-xl border border-[#CBD5E1] bg-[#F5F7FC] py-2.5 pl-10 pr-4 text-sm text-[#09152B] placeholder:text-[#64748B] focus:border-[#4969FF] focus:bg-white focus:outline-none"
                  />
                </div>
                {fieldErrors.confirmPassword && (
                  <p
                    id="reg-confirm-error"
                    className="mt-1 text-xs font-medium text-[#DC2626]"
                  >
                    {fieldErrors.confirmPassword}
                  </p>
                )}
              </div>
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
                  <span className="font-semibold">Registration pending:</span>{' '}
                  Your details passed validation, and account creation awaits
                  Auth Service (<code>http://localhost:8080/api/auth/register</code>).
                </div>
              </div>
            )}

            <SpringButton type="submit" variant="primary" className="w-full">
              Create student account
            </SpringButton>
          </form>

          <p className="mt-6 text-center text-sm text-[#51607A]">
            Already registered?{' '}
            <Link
              to="/login"
              className="font-semibold text-[#4969FF] hover:underline"
            >
              Sign in
            </Link>
          </p>
        </div>
      </motion.div>
    </section>
  );
}
