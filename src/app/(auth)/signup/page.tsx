'use client';

import { useState } from 'react';
import { useAuth } from '@/providers/auth-provider';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { AlertCircle } from 'lucide-react';

export default function SignupPage() {
  const { signup } = useAuth();
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [requiresOtp, setRequiresOtp] = useState(false);
  const [infoMessage, setInfoMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    if (trimmedName.length < 2) {
      setError('Full name must be at least 2 characters.');
      return;
    }
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).*$/.test(password)) {
      setError('Password must include at least one uppercase letter, one lowercase letter, and one number.');
      return;
    }
    if (requiresOtp && !/^\d{6}$/.test(otp.trim())) {
      setError('Please enter the 6-digit verification code sent to your email.');
      return;
    }

    setLoading(true);
    try {
      const result = await signup(trimmedName, trimmedEmail, password, requiresOtp ? otp.trim() : undefined);
      if (result.requiresOtp) {
        setRequiresOtp(true);
        setInfoMessage(
          result.message ||
            'We found previous guest order(s) for this email. Enter the 6-digit verification code sent to your inbox to claim your orders.'
        );
        return;
      }
      router.push(requiresOtp ? '/account/orders' : '/');
      router.refresh();
    } catch (err: any) {
      setError(err.message || 'Failed to sign up');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="text-center mb-6">
        <h1 className="text-2xl font-bold text-text">Create an Account</h1>
        <p className="text-xs text-text-secondary mt-1">
          Join KashmirStag to track orders, save favorites, and receive exclusive offers.
        </p>
      </div>

      {error && (
        <div className="mb-5 p-3.5 rounded-lg bg-danger-50 border border-danger-200 text-danger-800 text-xs flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 text-danger-600 flex-shrink-0 mt-0.5" />
          <span className="leading-relaxed">{error}</span>
        </div>
      )}

      {infoMessage && (
        <div className="mb-5 p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs leading-relaxed">
          {infoMessage}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          type="text"
          label="Full Name"
          placeholder="Your full name"
          autoComplete="name"
          minLength={2}
          maxLength={100}
          required
          disabled={requiresOtp}
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <Input
          type="email"
          label="Email Address"
          placeholder="name@example.com"
          autoComplete="email"
          required
          disabled={requiresOtp}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <Input
          type="password"
          label="Password"
          placeholder="••••••••"
          autoComplete="new-password"
          minLength={8}
          maxLength={128}
          hint="Must be at least 8 characters with uppercase, lowercase, and a number"
          required
          disabled={requiresOtp}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        {requiresOtp && (
          <Input
            type="text"
            inputMode="numeric"
            maxLength={6}
            label="6-Digit Email Verification Code"
            placeholder="123456"
            autoComplete="one-time-code"
            required
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
          />
        )}

        <Button
          type="submit"
          disabled={loading}
          className="w-full mt-2"
          size="lg"
        >
          {loading
            ? requiresOtp
              ? 'Verifying & Claiming Orders...'
              : 'Creating Account...'
            : requiresOtp
            ? 'Verify Code & Finish Signup'
            : 'Create Account'}
        </Button>
      </form>

      <div className="mt-6 pt-5 border-t border-border text-center text-xs text-text-secondary">
        Already have an account?{' '}
        <Link href="/login" className="text-brand-700 hover:text-brand-800 font-semibold transition-colors">
          Sign In
        </Link>
      </div>
    </div>
  );
}
