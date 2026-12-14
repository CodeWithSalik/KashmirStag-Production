import { connectDB } from '@/lib/db';
import { AppError, handleApiError } from '@/lib/errors';
import { parseBody, successResponse } from '@/lib/api-helpers';
import { emailOtpRequestSchema } from '@/validations/auth.schema';
import { requestEmailOtp } from '@/services/auth.service';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const rateLimit = checkRateLimit(`otp-req-ip:${ip}`, 5, 300);
    if (!rateLimit.success) {
      throw new AppError('Too many verification requests. Please wait a few minutes.', 429);
    }

    await connectDB();
    const { email } = await parseBody(request, emailOtpRequestSchema);

    const emailLimit = checkRateLimit(`otp-req-email:${email}`, 3, 300);
    if (!emailLimit.success) {
      throw new AppError('Too many codes requested for this email. Please wait a few minutes.', 429);
    }

    const result = await requestEmailOtp(email);
    return successResponse(result, 'Verification code sent to your email.');
  } catch (error) {
    return handleApiError(error);
  }
}
