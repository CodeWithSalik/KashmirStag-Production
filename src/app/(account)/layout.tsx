import React from 'react';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { Navbar } from '@/components/layout/navbar';
import { Footer } from '@/components/layout/footer';
import { AccountSidebar } from '@/components/layout/account-sidebar';
import { AuthProvider } from '@/providers/auth-provider';
import { CartProvider } from '@/providers/cart-provider';
import { ToastProvider } from '@/providers/toast-provider';
import { verifyJwt } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import User from '@/models/User';

export default async function AccountLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const cookieStore = await cookies();
  const token = cookieStore.get('auth-token')?.value;
  const authUser = token ? verifyJwt(token) : null;

  if (authUser) {
    await connectDB();
    const userDoc = await User.findById(authUser.sub).select('mustSetPassword').lean() as any;
    if (userDoc?.mustSetPassword) {
      redirect('/set-password?redirect=/account/orders');
    }
  }

  return (
    <AuthProvider>
      <CartProvider>
        <ToastProvider>
          <div className="flex flex-col min-h-screen bg-surface">
            <Navbar />
            <main className="flex-1 container mx-auto px-4 py-8 lg:py-12">
              <div className="flex flex-col lg:flex-row gap-8">
                <AccountSidebar />
                <div className="flex-1 bg-white p-6 rounded-lg shadow-sm border border-border">
                  {children}
                </div>
              </div>
            </main>
            <Footer />
          </div>
        </ToastProvider>
      </CartProvider>
    </AuthProvider>
  );
}
