import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { Eye, EyeOff, Loader2, Lock, Mail, ShieldCheck } from 'lucide-react';
import { AuthIllustration } from '../components/AuthIllustration';
import { SpringButton } from '../components/SpringButton';
import { AlertBanner } from '../components/AlertBanner';
import { useAuth } from '../context/AuthContext';
import { normalizeAuthError } from '../services/authApi';
import { useMotionPreferences } from '../context/MotionPreferencesContext';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const {
    login,
    isAuthenticated,
    isLoading,
    role,
    sessionNotice,
    clearSessionNotice,
  } = useAuth();
  const { isMotionOff, isReduced, spring } = useMotionPreferences();

  const [email, setEmail] = useState(location.state?.registeredEmail || '');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [successNotice, setSuccessNotice] = useState(
    location.state?.registeredMessage || ''
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      navigate(role === 'ADMIN' ? '/admin' : '/dashboard', { replace: true });
    }
  }, [isLoading, isAuthenticated, role, navigate]);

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

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isSubmitting) return;

    clearSessionNotice();
    setSuccessNotice('');
    setApiError('');

    const errors = validate();
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      return;
    }

    setIsSubmitting(true);
    try {
      const verifiedUser = await login({
        email: email.trim(),
        password,
      });
      setPassword('');

      if (verifiedUser.role === 'ADMIN') {
        navigate('/admin', { replace: true });
        return;
      }

      const fromLocation = location.state?.from;
      const fromPath =
        fromLocation?.pathname && !fromLocation.pathname.startsWith('/admin')
          ? `${fromLocation.pathname}${fromLocation.search || ''}`
          : '/dashboard';
      navigate(fromPath, { replace: true });
    } catch (err) {
      const normalized = normalizeAuthError(err);
      setApiError(normalized.message);
      if (normalized.fieldErrors?.length) {
        const nextFieldErrors = {};
        for (const fe of normalized.fieldErrors) {
          if (fe.field && fe.message) {
            nextFieldErrors[fe.field] = fe.message;
          }
        }
        setFieldErrors((prev) => ({ ...prev, ...nextFieldErrors }));
      }
    } finally {
      setIsSubmitting(false);
    }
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
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              <span>JWT Secured Sign-In</span>
            </span>
            <h1 className="mt-5 font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl">
              Sign in to Learnora
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[#B6C4DC]">
              Sign in with your Student or Administrator account to enroll in
              courses, view your learning dashboard, or manage the catalog.
            </p>
          </div>

          <div className="relative mt-8 hidden lg:block">
            <AuthIllustration />
          </div>
        </div>

        <div className="p-8 sm:p-10 lg:col-span-7">
          <div className="space-y-3">
            {successNotice && (
              <AlertBanner
                type="success"
                message={successNotice}
                onDismiss={() => setSuccessNotice('')}
              />
            )}
            {sessionNotice && (
              <AlertBanner
                type="warning"
                message={sessionNotice}
                onDismiss={clearSessionNotice}
              />
            )}
            {apiError && (
              <AlertBanner
                type="error"
                message={apiError}
                onDismiss={() => setApiError('')}
              />
            )}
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
                  disabled={isSubmitting}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  aria-invalid={Boolean(fieldErrors.email)}
                  aria-describedby={fieldErrors.email ? 'login-email-error' : undefined}
                  placeholder="student@learnora.dev"
                  className="w-full rounded-xl border border-[#CBD5E1] bg-[#F5F7FC] py-2.5 pl-10 pr-4 text-sm text-[#09152B] placeholder:text-[#64748B] focus:border-[#4969FF] focus:bg-white focus:outline-none disabled:opacity-60"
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
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  disabled={isSubmitting}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  aria-invalid={Boolean(fieldErrors.password)}
                  aria-describedby={
                    fieldErrors.password ? 'login-password-error' : undefined
                  }
                  placeholder="Enter your password"
                  className="w-full rounded-xl border border-[#CBD5E1] bg-[#F5F7FC] py-2.5 pl-10 pr-11 text-sm text-[#09152B] placeholder:text-[#64748B] focus:border-[#4969FF] focus:bg-white focus:outline-none disabled:opacity-60"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-[#51607A] hover:bg-[#E2E8F0] hover:text-[#09152B] cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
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

            <SpringButton
              type="submit"
              variant="primary"
              className="w-full"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Signing in...</span>
                </>
              ) : (
                <span>Sign in</span>
              )}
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
