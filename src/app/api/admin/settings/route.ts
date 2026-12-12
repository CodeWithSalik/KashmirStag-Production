import { NextRequest } from 'next/server';
import { connectDB } from '@/lib/db';
import { handleApiError, successResponse } from '@/lib/api-helpers';
import { requireAdmin } from '@/lib/auth';
import { BadRequestError } from '@/lib/errors';
import Setting from '@/models/Setting';
import AuditLog from '@/models/AuditLog';
import { DEFAULT_STORE_SETTINGS, getPaymentMethodSettings } from '@/services/settings.service';
import mongoose from 'mongoose';

export async function GET(request: NextRequest) {
  try {
    await connectDB();
    requireAdmin(request);

    const settingsDocs = await Setting.find({}).lean();
    const settingsMap: Record<string, any> = { ...DEFAULT_STORE_SETTINGS };

    for (const doc of settingsDocs) {
      settingsMap[doc.key] = doc.value;
    }

    return successResponse(settingsMap);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PUT(request: NextRequest) {
  try {
    await connectDB();
    const admin = requireAdmin(request);
    const body = await request.json();

    const updates = body.settings || body;
    if (!updates || typeof updates !== 'object') {
      throw new BadRequestError('Invalid settings payload');
    }

    // Validate that at least one checkout payment method remains enabled
    const currentMethods = await getPaymentMethodSettings();
    const nextRazorpay =
      'enableRazorpay' in updates ? Boolean(updates.enableRazorpay) : currentMethods.enableRazorpay;
    const nextCod = 'enableCod' in updates ? Boolean(updates.enableCod) : currentMethods.enableCod;

    if (!nextRazorpay && !nextCod) {
      throw new BadRequestError('At least one payment method (Razorpay or Cash on Delivery) must remain enabled.');
    }

    const sanitizedUpdates: Record<string, any> = { ...updates };
    if ('enableRazorpay' in sanitizedUpdates) sanitizedUpdates.enableRazorpay = nextRazorpay;
    if ('enableCod' in sanitizedUpdates) sanitizedUpdates.enableCod = nextCod;

    const adminId =
      admin.sub && mongoose.Types.ObjectId.isValid(admin.sub)
        ? new mongoose.Types.ObjectId(admin.sub)
        : undefined;

    const ops = Object.entries(sanitizedUpdates).map(([key, value]) => ({
      updateOne: {
        filter: { key },
        update: {
          $set: {
            value,
            ...(adminId ? { updatedBy: adminId } : {}),
          },
        },
        upsert: true,
      },
    }));

    if (ops.length > 0) {
      await Setting.bulkWrite(ops as any);
    }

    await AuditLog.create({
      actorId: admin.sub,
      action: 'UPDATE_SETTINGS',
      entity: 'setting',
      changes: sanitizedUpdates,
    }).catch(() => {});

    const settingsDocs = await Setting.find({}).lean();
    const settingsMap: Record<string, any> = { ...DEFAULT_STORE_SETTINGS };
    for (const doc of settingsDocs) {
      settingsMap[doc.key] = doc.value;
    }

    return successResponse(settingsMap, 'Settings saved successfully');
  } catch (error) {
    return handleApiError(error);
  }
}
