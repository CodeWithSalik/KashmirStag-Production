'use client';

import { Suspense, useEffect, useState } from 'react';
import { useAuth } from '@/providers/auth-provider';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { AlertCircle, Mail, KeyRound, CheckCircle2 } from 'lucide-react';

function sanitizeRedirect(raw: string | null): string {
  if (!raw || !raw.startsWith('/') || raw.startsWith('//')) return '/';
  return raw;
}

function LoginFormContent() {
  const { login, requestOtp, verifyOtp } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();

  const redirectTarget = sanitizeRedirect(searchParams.get('redirect'));
  const initialMode = searchParams.get('mode') === 'otp' ? 'otp' : 'password';
  const initialEmail = searchParams.get('email') || '';

  const [mode, setMode] = useState<'password' | 'otp'>(initialMode);
  const [email, setEmail] = useState(initialEmail);
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [infoMessage, setInfoMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (searchParams.get('mode') === 'otp') setMode('otp');
    const prefill = searchParams.get('email');
    if (prefill && !email) setEmail(prefill);
  }, [searchParams, email]);

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfoMessage('');
    setLoading(true);
    try {
      const loggedIn = await login(email, password);
      if (loggedIn?.mustSetPassword) {
        router.replace(`/set-password?redirect=${encodeURIComponent(redirectTarget)}`);
      } else {
        router.replace(redirectTarget);
        router.refresh();
      }
    } catch (err: any) {
      setError(err.message || 'Failed to login');
    } finally {
      setLoading(false);
    }
  };

  const handleRequestOtp = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setError('');
    setInfoMessage('');
    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setError('Please enter a valid email address.');
      return;
    }
    setLoading(true);
    try {
      await requestOtp(trimmed);
      setOtpSent(true);
      setInfoMessage(`We sent a 6-digit verification code to ${trimmed}. Check your inbox or spam folder.`);
    } catch (err: any) {
      setError(err.message || 'Could not send verification code.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const cleanOtp = otp.trim();
    if (!/^\d{6}$/.test(cleanOtp)) {
      setError('Please enter the 6-digit code from your email.');
      return;
    }
    setLoading(true);
    try {
      const verifiedUser = await verifyOtp(email, cleanOtp);
      if (verifiedUser?.mustSetPassword) {
        const nextDest = redirectTarget === '/' ? '/account/orders' : redirectTarget;
        router.replace(`/set-password?redirect=${encodeURIComponent(nextDest)}`);
      } else {
        router.replace(redirectTarget);
        router.refresh();
      }
    } catch (err: any) {
      setError(err.message || 'Invalid verification code');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="text-center mb-5">
        <h1 className="text-2xl font-bold text-text">Welcome Back</h1>
        <p className="text-xs text-text-secondary mt-1">
          Sign in to view your orders, saved addresses, and wishlist.
        </p>
      </div>

      {/* Sliding Mode Switcher */}
      <div className="relative grid grid-cols-2 p-1 mb-5 rounded-lg bg-surface-secondary border border-border">
        <span
          aria-hidden="true"
          className="absolute top-1 bottom-1 left-1 w-[calc(50%-0.25rem)] rounded-md bg-surface border border-border shadow-xs transition-transform duration-200 ease-out pointer-events-none"
          style={{ transform: mode === 'otp' ? 'translate3d(100%, 0, 0)' : 'translate3d(0, 0, 0)' }}
        />
        <button
          type="button"
          onClick={() => {
            setMode('password');
            setError('');
            setInfoMessage('');
          }}
          className={`relative z-10 flex items-center justify-center gap-1.5 py-2 text-xs font-semibold rounded-md transition-colors ${
            mode === 'password' ? 'text-text' : 'text-text-secondary hover:text-text'
          }`}
        >
          <KeyRound className="w-3.5 h-3.5" />
          <span>Password</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setMode('otp');
            setError('');
            setInfoMessage('');
          }}
          className={`relative z-10 flex items-center justify-center gap-1.5 py-2 text-xs font-semibold rounded-md transition-colors ${
            mode === 'otp' ? 'text-brand-700' : 'text-text-secondary hover:text-text'
          }`}
        >
          <Mail className="w-3.5 h-3.5" />
          <span>Email OTP</span>
        </button>
      </div>

      {error && (
        <div className="mb-4 p-3.5 rounded-lg bg-danger-50 border border-danger-200 text-danger-800 text-xs flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 text-danger-600 flex-shrink-0 mt-0.5" />
          <span className="leading-relaxed">{error}</span>
        </div>
      )}

      {infoMessage && (
        <div className="mb-4 p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-start gap-2.5">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
          <span className="leading-relaxed">{infoMessage}</span>
        </div>
      )}

      {mode === 'password' ? (
        <form onSubmit={handlePasswordSubmit} className="space-y-4">
          <Input
            type="email"
            label="Email Address"
            placeholder="name@example.com"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label className="text-sm font-medium text-text">Password</label>
              <Link href="/forgot-password" className="text-xs text-brand-700 hover:text-brand-800 font-medium">
                Forgot password?
              </Link>
            </div>
            <Input
              type="password"
              placeholder="••••••••"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <Button type="submit" disabled={loading} className="w-full mt-2" size="lg">
            {loading ? 'Signing in...' : 'Sign In'}
          </Button>

          <p className="text-[11px] text-text-secondary text-center pt-1">
            Ordered as a guest earlier?{' '}
            <button
              type="button"
              onClick={() => {
                setMode('otp');
                setError('');
              }}
              className="text-brand-700 font-semibold hover:underline"
            >
              Sign in with Email OTP instead
            </button>
          </p>
        </form>
      ) : !otpSent ? (
        <form onSubmit={handleRequestOtp} className="space-y-4">
          <Input
            type="email"
            label="Checkout / Account Email"
            placeholder="name@example.com"
            autoComplete="email"
            hint="We'll email you a 6-digit sign-in code. Previous guest orders are linked automatically."
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <Button type="submit" disabled={loading} className="w-full" size="lg">
            {loading ? 'Sending Code...' : 'Send 6-Digit Code'}
          </Button>
        </form>
      ) : (
        <form onSubmit={handleVerifyOtp} className="space-y-4">
          <Input
            type="text"
            inputMode="numeric"
            maxLength={6}
            label="6-Digit Verification Code"
            placeholder="042918"
            autoComplete="one-time-code"
            isValid={otp.length === 6}
            required
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
            className="[&_input]:code-token [&_input]:text-center [&_input]:text-base [&_input]:tracking-[0.35em]"
          />
          <Button type="submit" isLoading={loading} loadingLabel="Verifying..." disabled={otp.length !== 6} className="w-full" size="lg">
            Verify &amp; Continue
          </Button>
          {otp.length !== 6 && (
            <p className="text-[11px] text-text-secondary text-center">
              Enter all 6 digits from your email to enable sign-in.
            </p>
          )}
          <div className="flex items-center justify-between text-xs text-text-secondary pt-1">
            <button
              type="button"
              onClick={() => {
                setOtpSent(false);
                setOtp('');
                setInfoMessage('');
              }}
              className="hover:text-text underline"
            >
              Change email
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={() => handleRequestOtp()}
              className="text-brand-700 font-semibold hover:underline"
            >
              Resend code
            </button>
          </div>
        </form>
      )}

      <div className="mt-6 pt-5 border-t border-border text-center text-xs text-text-secondary">
        Don&apos;t have an account yet?{' '}
        <Link href="/signup" className="text-brand-700 hover:text-brand-800 font-semibold transition-colors">
          Create an Account
        </Link>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="py-8 text-center text-xs text-text-secondary">Loading sign in...</div>}>
      <LoginFormContent />
    </Suspense>
  );
}
