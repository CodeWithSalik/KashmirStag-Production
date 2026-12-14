import { connectDB } from '@/lib/db';
import { AppError, handleApiError } from '@/lib/errors';
import { parseBody, successResponse } from '@/lib/api-helpers';
import { emailOtpVerifySchema } from '@/validations/auth.schema';
import { verifyEmailOtp } from '@/services/auth.service';
import { setAuthCookie } from '@/lib/auth';
import { mergeCarts } from '@/services/cart.service';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const rateLimit = checkRateLimit(`otp-verify:${ip}`, 10, 300);
    if (!rateLimit.success) {
      throw new AppError('Too many verification attempts. Please wait a few minutes.', 429);
    }

    await connectDB();
    const { email, otp } = await parseBody(request, emailOtpVerifySchema);
    const { user, token } = await verifyEmailOtp(email, otp);

    const cookieHeader = request.headers.get('cookie') || '';
    const match = cookieHeader.match(/sessionId=([^;]+)/);
    if (match && match[1]) {
      const sessionId = decodeURIComponent(match[1]);
      await mergeCarts(user.id, sessionId).catch((err) => {
        console.warn('Cart merge error during OTP login:', err);
      });
    }

    const response = successResponse({ user });
    setAuthCookie(response, token);
    return response;
  } catch (error) {
    return handleApiError(error);
  }
}
