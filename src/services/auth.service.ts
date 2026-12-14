import crypto from 'crypto';
import User from '@/models/User';
import Order from '@/models/Order';
import Address from '@/models/Address';
import { hashPassword, comparePassword, signJwt } from '@/lib/auth';
import { ConflictError, UnauthorizedError, NotFoundError, AppError } from '@/lib/errors';
import { sendWelcome, sendPasswordReset, sendLoginOtpEmail } from '@/lib/email';
import { MAX_LOGIN_ATTEMPTS, LOCK_DURATION_MINUTES, PASSWORD_RESET_EXPIRY_HOURS } from '@/config/constants';
import { SignupSchema, LoginSchema, UpdateProfileSchema } from '@/validations/auth.schema';
import { addressService } from './address.service';
import mongoose from 'mongoose';

const OTP_EXPIRY_MS = 10 * 60 * 1000;
const MAX_OTP_ATTEMPTS = 5;

function hashOtp(otp: string): string {
  return crypto.createHash('sha256').update(otp).digest('hex');
}

function generateSixDigitOtp(): string {
  return crypto.randomInt(100000, 1000000).toString();
}

export function toPublicUser(user: any) {
  return {
    id: user.id || user._id?.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
    mustSetPassword: Boolean(user.mustSetPassword || !user.password),
  };
}

/**
 * Links any previously unclaimed guest orders (userId: null) matching the verified email
 * to this user and autosaves their latest shipping address if none is saved yet.
 */
export async function claimGuestOrdersAndAddress(userId: string, email: string) {
  const normalizedEmail = email.trim().toLowerCase();
  if (!normalizedEmail) return;
  const escapedEmail = normalizedEmail.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const emailRegex = new RegExp(`^${escapedEmail}$`, 'i');
  const objectUserId = new mongoose.Types.ObjectId(userId);

  await Order.updateMany(
    { userId: null, email: emailRegex },
    { $set: { userId: objectUserId, email: normalizedEmail } }
  );

  const existingAddressCount = await Address.countDocuments({ userId: objectUserId });
  if (existingAddressCount === 0) {
    const latestOrder = await Order.findOne({ userId: objectUserId })
      .sort({ createdAt: -1 })
      .select('shippingAddress')
      .lean() as any;
    if (latestOrder?.shippingAddress) {
      await addressService.saveCheckoutAddressIfNew(userId, latestOrder.shippingAddress).catch(() => {});
    }
  }
}

async function verifyStoredOtp(user: any, otp: string) {
  if (!user || !user.emailOtpCode || !user.emailOtpExpires || user.emailOtpExpires < new Date()) {
    throw new UnauthorizedError('Verification code expired or invalid. Please request a new code.');
  }

  const submittedBuf = Buffer.from(hashOtp(otp.trim()), 'hex');
  const storedBuf = Buffer.from(String(user.emailOtpCode), 'hex');
  const matches =
    submittedBuf.length === storedBuf.length && crypto.timingSafeEqual(submittedBuf, storedBuf);

  if (!matches) {
    const attempts = (user.emailOtpAttempts || 0) + 1;
    user.emailOtpAttempts = attempts;
    if (attempts >= MAX_OTP_ATTEMPTS) {
      user.emailOtpCode = undefined;
      user.emailOtpExpires = undefined;
    }
    await user.save();
    throw new UnauthorizedError(
      attempts >= MAX_OTP_ATTEMPTS
        ? 'Too many incorrect codes. Please request a new verification code.'
        : 'Invalid verification code. Please check your email and try again.'
    );
  }
}

export async function registerUser(data: SignupSchema): Promise<{
  requiresOtp?: boolean;
  email?: string;
  user?: ReturnType<typeof toPublicUser>;
  token?: string;
}> {
  const normalizedEmail = data.email.trim().toLowerCase();
  let user = await User.findOne({ email: normalizedEmail });

  if (user && user.password && !user.mustSetPassword) {
    throw new ConflictError('Email already in use');
  }

  const hasUnclaimedGuestOrders = Boolean(
    await Order.exists({ userId: null, email: normalizedEmail })
  );

  // If this email already has guest orders (or a passwordless guest account), verify ownership via Email OTP first
  if ((user && (!user.password || user.mustSetPassword)) || hasUnclaimedGuestOrders) {
    if (!data.otp) {
      const otp = generateSixDigitOtp();
      if (!user) {
        user = new User({
          name: data.name,
          email: normalizedEmail,
          mustSetPassword: true,
          emailVerified: false,
        });
        await checkAndPromoteAdmin(user);
      }
      user.emailOtpCode = hashOtp(otp);
      user.emailOtpExpires = new Date(Date.now() + OTP_EXPIRY_MS);
      user.emailOtpAttempts = 0;
      await user.save();

      await sendLoginOtpEmail(normalizedEmail, otp, data.name || user.name, 'claim');
      return { requiresOtp: true, email: normalizedEmail };
    }

    await verifyStoredOtp(user, data.otp);
    user!.name = data.name;
    user!.password = await hashPassword(data.password);
    user!.mustSetPassword = false;
    user!.emailVerified = true;
    user!.emailOtpCode = undefined;
    user!.emailOtpExpires = undefined;
    user!.emailOtpAttempts = 0;
    user!.lastLoginAt = new Date();
    await checkAndPromoteAdmin(user);
    await user!.save();

    await claimGuestOrdersAndAddress(user!.id, normalizedEmail);
    const token = signJwt({ sub: user!.id, email: user!.email, role: user!.role });
    sendWelcome(user!.email, user!.name).catch(console.error);
    return { user: toPublicUser(user), token };
  }

  const hashedPassword = await hashPassword(data.password);
  const newUser = new User({
    name: data.name,
    email: normalizedEmail,
    password: hashedPassword,
    mustSetPassword: false,
  });

  await checkAndPromoteAdmin(newUser);
  await newUser.save();

  const token = signJwt({ sub: newUser.id, email: newUser.email, role: newUser.role });
  sendWelcome(newUser.email, newUser.name).catch(console.error);

  return { user: toPublicUser(newUser), token };
}

export async function loginUser(data: LoginSchema) {
  const user = await User.findOne({ email: data.email.trim().toLowerCase() });
  if (!user) {
    throw new UnauthorizedError('Invalid credentials');
  }

  if (user.status !== 'active') {
    throw new UnauthorizedError(`Account is ${user.status}`);
  }

  if (!user.password) {
    throw new UnauthorizedError(
      'No password is set for this account yet. Sign in using Email OTP to set your password.'
    );
  }

  if (user.lockUntil && user.lockUntil > new Date()) {
    throw new AppError('Account is temporarily locked. Try again later.', 423);
  }

  const isValidPassword = await comparePassword(data.password, user.password);

  if (!isValidPassword) {
    user.failedLoginAttempts += 1;
    if (user.failedLoginAttempts >= MAX_LOGIN_ATTEMPTS) {
      user.lockUntil = new Date(Date.now() + LOCK_DURATION_MINUTES * 60000);
    }
    await user.save();
    throw new UnauthorizedError('Invalid credentials');
  }

  user.failedLoginAttempts = 0;
  user.lockUntil = undefined;
  user.lastLoginAt = new Date();
  await user.save();

  await claimGuestOrdersAndAddress(user.id, user.email).catch(() => {});

  const token = signJwt({ sub: user.id, email: user.email, role: user.role });

  return { user: toPublicUser(user), token };
}

export async function requestEmailOtp(email: string) {
  const normalizedEmail = email.trim().toLowerCase();
  let user = await User.findOne({ email: normalizedEmail });

  if (!user) {
    const latestOrder = await Order.findOne({ email: normalizedEmail })
      .sort({ createdAt: -1 })
      .select('shippingAddress')
      .lean() as any;

    user = new User({
      name: latestOrder?.shippingAddress?.name?.trim() || normalizedEmail.split('@')[0],
      email: normalizedEmail,
      phone: latestOrder?.shippingAddress?.phone,
      role: 'customer',
      status: 'active',
      emailVerified: false,
      mustSetPassword: true,
    });
    await checkAndPromoteAdmin(user);
  } else if (user.status !== 'active') {
    throw new UnauthorizedError(`Account is ${user.status}`);
  }

  const otp = generateSixDigitOtp();
  user.emailOtpCode = hashOtp(otp);
  user.emailOtpExpires = new Date(Date.now() + OTP_EXPIRY_MS);
  user.emailOtpAttempts = 0;
  await user.save();

  await sendLoginOtpEmail(normalizedEmail, otp, user.name, 'login');
  return { email: normalizedEmail, expiresInMinutes: 10 };
}

export async function verifyEmailOtp(email: string, otp: string) {
  const normalizedEmail = email.trim().toLowerCase();
  const user = await User.findOne({ email: normalizedEmail });
  if (!user) {
    throw new UnauthorizedError('Verification code expired or invalid. Please request a new code.');
  }

  if (user.status !== 'active') {
    throw new UnauthorizedError(`Account is ${user.status}`);
  }

  await verifyStoredOtp(user, otp);

  user.emailVerified = true;
  user.emailOtpCode = undefined;
  user.emailOtpExpires = undefined;
  user.emailOtpAttempts = 0;
  user.failedLoginAttempts = 0;
  user.lockUntil = undefined;
  user.lastLoginAt = new Date();
  await user.save();

  await claimGuestOrdersAndAddress(user.id, normalizedEmail);

  const token = signJwt({ sub: user.id, email: user.email, role: user.role });
  return { user: toPublicUser(user), token };
}

export async function setFirstPassword(userId: string, newPassword: string) {
  const user = await User.findById(userId);
  if (!user) {
    throw new NotFoundError('User');
  }

  user.password = await hashPassword(newPassword);
  user.mustSetPassword = false;
  user.emailVerified = true;
  user.failedLoginAttempts = 0;
  user.lockUntil = undefined;
  await user.save();

  await claimGuestOrdersAndAddress(user.id, user.email);
  return toPublicUser(user);
}

export async function forgotPassword(email: string) {
  const user = await User.findOne({ email });
  if (!user) return; // Silent return for security

  const resetToken = crypto.randomBytes(32).toString('hex');
  user.passwordResetToken = resetToken; // in production you should hash this token before saving
  user.passwordResetExpires = new Date(Date.now() + PASSWORD_RESET_EXPIRY_HOURS * 3600000);
  await user.save();

  const resetUrl = `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/reset-password?token=${resetToken}`;
  sendPasswordReset(user.email, resetUrl).catch(console.error);
}

export async function resetPassword(token: string, newPassword: string) {
  const user = await User.findOne({
    passwordResetToken: token,
    passwordResetExpires: { $gt: new Date() }
  });

  if (!user) {
    throw new AppError('Invalid or expired reset token', 400);
  }

  user.password = await hashPassword(newPassword);
  user.mustSetPassword = false;
  user.passwordResetToken = undefined;
  user.passwordResetExpires = undefined;
  await user.save();
}

export async function getProfile(userId: string) {
  const user = await User.findById(userId).select('name email phone role mustSetPassword createdAt');
  if (!user) {
    throw new NotFoundError('User');
  }
  return user;
}

export async function updateProfile(userId: string, data: UpdateProfileSchema) {
  const user = await User.findByIdAndUpdate(userId, data, { new: true }).select('name email phone role createdAt');
  if (!user) {
    throw new NotFoundError('User');
  }
  return user;
}

export async function checkAndPromoteAdmin(user: mongoose.Document & any) {
  const adminEmails = process.env.ADMIN_EMAILS ? process.env.ADMIN_EMAILS.split(',') : [];
  if (adminEmails.includes(user.email)) {
    user.role = 'admin';
  }
}
