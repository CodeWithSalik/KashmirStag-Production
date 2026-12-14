'use client';

import { Suspense, useEffect, useState } from 'react';
import { useAuth } from '@/providers/auth-provider';
import { useRouter, useSearchParams } from 'next/navigation';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { AlertCircle, ShieldCheck } from 'lucide-react';

function sanitizeRedirect(raw: string | null): string {
  if (!raw || !raw.startsWith('/') || raw.startsWith('//')) return '/account/orders';
  return raw;
}

function SetPasswordContent() {
  const { user, isLoading, refreshUser } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTarget = sanitizeRedirect(searchParams.get('redirect'));

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isLoading && !user) {
      router.replace('/login?mode=otp');
    }
  }, [isLoading, user, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).*$/.test(password)) {
      setError('Password must include uppercase, lowercase, and a number.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSaving(true);
    try {
      const res = await fetch('/api/auth/set-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to save password');
      }
      await refreshUser();
      router.replace(redirectTarget);
      router.refresh();
    } catch (err: any) {
      setError(err.message || 'Unable to set password right now.');
    } finally {
      setSaving(false);
    }
  };

  if (isLoading || !user) {
    return <div className="py-8 text-center text-xs text-text-secondary">Preparing your account...</div>;
  }

  return (
    <div>
      <div className="text-center mb-6">
        <div className="w-11 h-11 rounded-full bg-brand-50 border border-brand-200 flex items-center justify-center mx-auto mb-3 text-brand-700">
          <ShieldCheck className="w-5 h-5" />
        </div>
        <h1 className="text-2xl font-bold text-text">Set Your Password</h1>
        <p className="text-xs text-text-secondary mt-1.5 leading-relaxed">
          Signed in as <strong className="text-text">{user.email}</strong>. Create a password so you can sign in directly and view your orders anytime.
        </p>
      </div>

      {error && (
        <div className="mb-5 p-3.5 rounded-lg bg-danger-50 border border-danger-200 text-danger-800 text-xs flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 text-danger-600 flex-shrink-0 mt-0.5" />
          <span className="leading-relaxed">{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          type="password"
          label="New Password"
          placeholder="••••••••"
          autoComplete="new-password"
          minLength={8}
          maxLength={128}
          hint="Must be at least 8 characters with uppercase, lowercase, and a number"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <Input
          type="password"
          label="Confirm Password"
          placeholder="••••••••"
          autoComplete="new-password"
          required
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
        />
        <Button type="submit" disabled={saving} className="w-full mt-2" size="lg">
          {saving ? 'Saving Password...' : 'Save Password & View Orders'}
        </Button>
      </form>
    </div>
  );
}

export default function SetPasswordPage() {
  return (
    <Suspense fallback={<div className="py-8 text-center text-xs text-text-secondary">Loading...</div>}>
      <SetPasswordContent />
    </Suspense>
  );
}
