import mongoose, { Document, Schema } from 'mongoose';

export const EXPENSE_CATEGORIES = [
  'inventory_purchase',
  'packaging',
  'shipping_logistics',
  'payment_gateway',
  'marketing_ads',
  'rent_utilities',
  'software_hosting',
  'professional_fees',
  'other',
] as const;

export type ExpenseCategory = (typeof EXPENSE_CATEGORIES)[number];

export interface IExpense extends Document {
  date: Date;
  category: ExpenseCategory;
  description: string;
  vendorName?: string;
  vendorGstin?: string;
  invoiceReference?: string;
  /** Amounts in paise (integer) */
  baseAmount: number;
  gstRate: number;
  cgstAmount: number;
  sgstAmount: number;
  igstAmount: number;
  totalAmount: number;
  itcEligible: boolean;
  notes?: string;
  createdBy?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const expenseSchema = new Schema<IExpense>(
  {
    date: { type: Date, required: true },
    category: { type: String, enum: EXPENSE_CATEGORIES, required: true },
    description: { type: String, required: true, trim: true },
    vendorName: { type: String, trim: true },
    vendorGstin: { type: String, trim: true, uppercase: true },
    invoiceReference: { type: String, trim: true },
    baseAmount: { type: Number, required: true, min: 0 },
    gstRate: { type: Number, default: 0, min: 0, max: 28 },
    cgstAmount: { type: Number, default: 0, min: 0 },
    sgstAmount: { type: Number, default: 0, min: 0 },
    igstAmount: { type: Number, default: 0, min: 0 },
    totalAmount: { type: Number, required: true, min: 0 },
    itcEligible: { type: Boolean, default: false },
    notes: { type: String, trim: true },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

expenseSchema.index({ date: -1 });
expenseSchema.index({ category: 1, date: -1 });

export default (mongoose.models.Expense as mongoose.Model<IExpense>) ||
  mongoose.model<IExpense>('Expense', expenseSchema);
