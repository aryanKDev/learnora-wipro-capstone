import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { Eye, EyeOff, Loader2, Lock, Mail, ShieldCheck, User } from 'lucide-react';
import { AuthIllustration } from '../components/AuthIllustration';
import { SpringButton } from '../components/SpringButton';
import { AlertBanner } from '../components/AlertBanner';
import { useAuth } from '../context/AuthContext';
import { normalizeAuthError } from '../services/authApi';
import { useMotionPreferences } from '../context/MotionPreferencesContext';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function RegisterPage() {
  const navigate = useNavigate();
  const { register, isAuthenticated, isLoading, role } = useAuth();
  const { isMotionOff, isReduced, spring } = useMotionPreferences();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      navigate(role === 'ADMIN' ? '/admin' : '/dashboard', { replace: true });
    }
  }, [isLoading, isAuthenticated, role, navigate]);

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
    } else if (password.length < 8 || password.length > 100) {
      errors.password = 'Password must be between 8 and 100 characters.';
    }

    if (!confirmPassword) {
      errors.confirmPassword = 'Confirm your password.';
    } else if (confirmPassword !== password) {
      errors.confirmPassword = 'Passwords do not match.';
    }
    return errors;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isSubmitting) return;

    setApiError('');
    const errors = validate();
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      return;
    }

    setIsSubmitting(true);
    try {
      const normalizedEmail = email.trim().toLowerCase();
      await register({
        fullName: fullName.trim(),
        email: normalizedEmail,
        password,
      });

      navigate('/login', {
        replace: true,
        state: {
          registeredEmail: normalizedEmail,
          registeredMessage:
            'Student account created successfully. Sign in to continue.',
        },
      });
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
              <span>Student Self-Registration</span>
            </span>
            <h1 className="mt-5 font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl">
              Create your student account
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[#B6C4DC]">
              Register as a Learnora student to enroll in engineering courses
              and track your enrollments in real time.
            </p>
          </div>

          <div className="relative mt-8 hidden lg:block">
            <AuthIllustration />
          </div>
        </div>

        <div className="p-8 sm:p-10 lg:col-span-7">
          {apiError && (
            <AlertBanner
              type="error"
              message={apiError}
              onDismiss={() => setApiError('')}
              className="mb-5"
            />
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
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
                  disabled={isSubmitting}
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  aria-invalid={Boolean(fieldErrors.fullName)}
                  aria-describedby={
                    fieldErrors.fullName ? 'reg-fullname-error' : undefined
                  }
                  placeholder="Ananya Sharma"
                  className="w-full rounded-xl border border-[#CBD5E1] bg-[#F5F7FC] py-2.5 pl-10 pr-4 text-sm text-[#09152B] placeholder:text-[#64748B] focus:border-[#4969FF] focus:bg-white focus:outline-none disabled:opacity-60"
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
                  disabled={isSubmitting}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  aria-invalid={Boolean(fieldErrors.email)}
                  aria-describedby={fieldErrors.email ? 'reg-email-error' : undefined}
                  placeholder="ananya.sharma@example.com"
                  className="w-full rounded-xl border border-[#CBD5E1] bg-[#F5F7FC] py-2.5 pl-10 pr-4 text-sm text-[#09152B] placeholder:text-[#64748B] focus:border-[#4969FF] focus:bg-white focus:outline-none disabled:opacity-60"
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
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    disabled={isSubmitting}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    aria-invalid={Boolean(fieldErrors.password)}
                    aria-describedby={
                      fieldErrors.password ? 'reg-password-error' : undefined
                    }
                    placeholder="Min. 8 characters"
                    className="w-full rounded-xl border border-[#CBD5E1] bg-[#F5F7FC] py-2.5 pl-10 pr-10 text-sm text-[#09152B] placeholder:text-[#64748B] focus:border-[#4969FF] focus:bg-white focus:outline-none disabled:opacity-60"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-[#51607A] hover:bg-[#E2E8F0] hover:text-[#09152B] cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                  </button>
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
                    type={showConfirmPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    disabled={isSubmitting}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    aria-invalid={Boolean(fieldErrors.confirmPassword)}
                    aria-describedby={
                      fieldErrors.confirmPassword ? 'reg-confirm-error' : undefined
                    }
                    placeholder="Repeat password"
                    className="w-full rounded-xl border border-[#CBD5E1] bg-[#F5F7FC] py-2.5 pl-10 pr-10 text-sm text-[#09152B] placeholder:text-[#64748B] focus:border-[#4969FF] focus:bg-white focus:outline-none disabled:opacity-60"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    aria-label={
                      showConfirmPassword
                        ? 'Hide confirm password'
                        : 'Show confirm password'
                    }
                    className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-[#51607A] hover:bg-[#E2E8F0] hover:text-[#09152B] cursor-pointer"
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                  </button>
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

            <SpringButton
              type="submit"
              variant="primary"
              className="w-full"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Creating account...</span>
                </>
              ) : (
                <span>Create student account</span>
              )}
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
