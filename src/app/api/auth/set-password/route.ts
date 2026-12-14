import { NextRequest } from 'next/server';
import { connectDB } from '@/lib/db';
import { handleApiError } from '@/lib/errors';
import { parseBody, successResponse } from '@/lib/api-helpers';
import { requireAuth } from '@/lib/auth';
import { setPasswordSchema } from '@/validations/auth.schema';
import { setFirstPassword } from '@/services/auth.service';

export async function POST(request: NextRequest) {
  try {
    await connectDB();
    const authUser = requireAuth(request);
    const { password } = await parseBody(request, setPasswordSchema);
    const user = await setFirstPassword(authUser.sub, password);
    return successResponse({ user }, 'Password set successfully.');
  } catch (error) {
    return handleApiError(error);
  }
}
