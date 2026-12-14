'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { formatPrice } from '@/lib/money';
import { EXPENSE_CATEGORIES } from '@/config/constants';
import {
  FileSpreadsheet,
  FileDown,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  Plus,
  Trash2,
  Receipt,
  IndianRupee,
  Calculator,
  PackageCheck,
} from 'lucide-react';

type TabKey = 'overview' | 'invoices' | 'gst' | 'expenses';

function getCurrentFyOptions(): string[] {
  const now = new Date();
  const yr = now.getMonth() >= 3 ? now.getFullYear() : now.getFullYear() - 1;
  return [
    `${yr}-${String(yr + 1).slice(-2)}`,
    `${yr - 1}-${String(yr).slice(-2)}`,
    `${yr - 2}-${String(yr - 1).slice(-2)}`,
  ];
}

const EXPENSE_LABELS: Record<string, string> = {
  inventory_purchase: 'Inventory Purchase (Stock + ITC)',
  packaging: 'Packaging & Boxes',
  shipping_logistics: 'Courier & Shipping Logistics',
  payment_gateway: 'Payment Gateway Charges (Razorpay)',
  marketing_ads: 'Marketing & Ads (Meta/Google)',
  rent_utilities: 'Rent & Utilities',
  software_hosting: 'Software & Hosting',
  professional_fees: 'CA / Legal / Professional Fees',
  other: 'Other Operating Expense',
};

export default function AdminAccountingPage() {
  const { toast } = useToast();
  const fyOptions = getCurrentFyOptions();
  const [fy, setFy] = useState(fyOptions[0]);
  const [quarter, setQuarter] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [activeTab, setActiveTab] = useState<TabKey>('overview');
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<any>(null);

  // Expense form state
  const [submittingExpense, setSubmittingExpense] = useState(false);
  const [expForm, setExpForm] = useState({
    date: new Date().toISOString().slice(0, 10),
    category: 'packaging',
    description: '',
    vendorName: '',
    vendorGstin: '',
    invoiceReference: '',
    baseAmountRupees: '',
    gstRate: '18',
    isInterState: false,
    itcEligible: true,
  });

  const buildQueryString = useCallback(() => {
    const sp = new URLSearchParams();
    if (fromDate || toDate) {
      if (fromDate) sp.set('from', fromDate);
      if (toDate) sp.set('to', toDate);
    } else {
      sp.set('fy', fy);
      if (quarter) sp.set('quarter', quarter);
    }
    return sp.toString();
  }, [fy, quarter, fromDate, toDate]);

  const fetchAccounting = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/accounting?${buildQueryString()}`);
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to load accounting data');
      setData(json.data);
    } catch (err: any) {
      toast({ title: 'Error', description: err.message, variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  }, [buildQueryString, toast]);

  useEffect(() => {
    fetchAccounting();
  }, [fetchAccounting]);

  const handleExport = (type: 'full' | 'gstr1' | 'itr' | 'sales') => {
    const qs = buildQueryString();
    window.location.href = `/api/admin/accounting/export?type=${type}&${qs}`;
  };

  const handleAddExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    const rupees = parseFloat(expForm.baseAmountRupees);
    if (isNaN(rupees) || rupees < 0) {
      toast({ title: 'Validation Error', description: 'Enter a valid base amount', variant: 'destructive' });
      return;
    }
    setSubmittingExpense(true);
    try {
      const res = await fetch('/api/admin/accounting/expenses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          date: expForm.date,
          category: expForm.category,
          description: expForm.description,
          vendorName: expForm.vendorName || undefined,
          vendorGstin: expForm.vendorGstin || undefined,
          invoiceReference: expForm.invoiceReference || undefined,
          baseAmountRupees: rupees,
          gstRate: Number(expForm.gstRate),
          isInterState: expForm.isInterState,
          itcEligible: expForm.itcEligible && Boolean(expForm.vendorGstin.trim() || Number(expForm.gstRate) > 0),
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to record expense');
      toast({ title: 'Expense Recorded', description: 'Added to P&L & GSTR-3B ITC ledger' });
      setExpForm((prev) => ({
        ...prev,
        description: '',
        vendorName: '',
        vendorGstin: '',
        invoiceReference: '',
        baseAmountRupees: '',
      }));
      fetchAccounting();
    } catch (err: any) {
      toast({ title: 'Error', description: err.message, variant: 'destructive' });
    } finally {
      setSubmittingExpense(false);
    }
  };

  const handleDeleteExpense = async (id: string) => {
    if (!confirm('Delete this ledger expense entry?')) return;
    try {
      const res = await fetch(`/api/admin/accounting/expenses/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete expense');
      toast({ title: 'Deleted', description: 'Expense removed from ledger' });
      fetchAccounting();
    } catch (err: any) {
      toast({ title: 'Error', description: err.message, variant: 'destructive' });
    }
  };

  const summary = data?.report?.summary;
  const invariants = data?.report?.invariants;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-border">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-text tracking-tight">
            GST, ITR Accounting &amp; Tax Invoices
          </h1>
          <p className="text-xs sm:text-sm text-text-secondary mt-1">
            GSTIN: <span className="font-mono font-semibold text-text">01PVMPS4360B1ZG</span> &middot; Authorised Signatory:{' '}
            <span className="font-medium text-text">Pirzada Salik Hilal</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" onClick={fetchAccounting} disabled={loading}>
            <RefreshCw className={`w-4 h-4 mr-1.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Button size="sm" onClick={() => handleExport('full')} disabled={loading}>
            <FileSpreadsheet className="w-4 h-4 mr-1.5" />
            Export Complete CA Workbook (.xlsx)
          </Button>
        </div>
      </div>

      {/* Period Filters & Quick Export Pack */}
      <Card className="p-4 flex flex-col xl:flex-row xl:items-end justify-between gap-4">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 flex-1">
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-text-tertiary mb-1">
              Financial Year
            </label>
            <select
              value={fy}
              onChange={(e) => {
                setFy(e.target.value);
                setFromDate('');
                setToDate('');
              }}
              className="w-full p-2 border border-border rounded-lg bg-surface text-text text-xs"
            >
              {fyOptions.map((opt) => (
                <option key={opt} value={opt}>
                  FY {opt}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-text-tertiary mb-1">
              Quarter
            </label>
            <select
              value={quarter}
              onChange={(e) => {
                setQuarter(e.target.value);
                setFromDate('');
                setToDate('');
              }}
              className="w-full p-2 border border-border rounded-lg bg-surface text-text text-xs"
            >
              <option value="">Full Year</option>
              <option value="Q1">Q1 (Apr - Jun)</option>
              <option value="Q2">Q2 (Jul - Sep)</option>
              <option value="Q3">Q3 (Oct - Dec)</option>
              <option value="Q4">Q4 (Jan - Mar)</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-text-tertiary mb-1">
              Custom From
            </label>
            <Input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="text-xs h-9"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-text-tertiary mb-1">
              Custom To
            </label>
            <Input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="text-xs h-9"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={() => handleExport('gstr1')} disabled={loading}>
            <FileDown className="w-3.5 h-3.5 mr-1.5" /> GSTR-1 / 3B (.xlsx)
          </Button>
          <Button variant="outline" size="sm" onClick={() => handleExport('itr')} disabled={loading}>
            <FileDown className="w-3.5 h-3.5 mr-1.5" /> ITR P&amp;L (.xlsx)
          </Button>
          <Button variant="outline" size="sm" onClick={() => handleExport('sales')} disabled={loading}>
            <FileDown className="w-3.5 h-3.5 mr-1.5" /> Sales Register (.xlsx)
          </Button>
        </div>
      </Card>

      {/* Self-Audit Banner */}
      {invariants && (
        <div
          className={`flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-4 py-3 rounded-xl border text-xs ${
            invariants.passed
              ? 'bg-emerald-50/70 border-emerald-200 text-emerald-900'
              : 'bg-rose-50 border-rose-200 text-rose-900'
          }`}
        >
          <div className="flex items-center gap-2 font-medium">
            {invariants.passed ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-rose-700 shrink-0" />
            )}
            <span>
              {invariants.passed
                ? `Reconciliation Verified (${data?.periodLabel}): 0 paise drift across invoices, B2CS & HSN registers.`
                : `Reconciliation Drift Detected: Invoice=${invariants.invoiceEqualityDriftPaise}p, B2CS=${invariants.b2csReconciliationDriftPaise}p, HSN=${invariants.hsnReconciliationDriftPaise}p`}
            </span>
          </div>
          <span className="text-[11px] opacity-80">
            Only paid / refunded orders carry GST Tax Invoices. Unpaid/abandoned orders are excluded.
          </span>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-border pb-3">
        {[
          { key: 'overview', label: 'ITR P&L Overview', icon: Calculator },
          { key: 'invoices', label: `Paid Invoices (${summary?.invoiceCount ?? 0})`, icon: Receipt },
          { key: 'gst', label: 'GSTR-1 & GSTR-3B Tables', icon: FileSpreadsheet },
          { key: 'expenses', label: `Expenses & ITC (${data?.expenses?.length ?? 0})`, icon: IndianRupee },
        ].map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            type="button"
            onClick={() => setActiveTab(key as TabKey)}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors ${
              activeTab === key
                ? 'bg-brand-700 text-white shadow-xs'
                : 'bg-surface border border-border text-text-secondary hover:text-text hover:bg-surface-secondary'
            }`}
          >
            <Icon className="w-3.5 h-3.5" />
            <span>{label}</span>
          </button>
        ))}
      </div>

      {loading && !data ? (
        <div className="p-12 text-center text-sm text-text-secondary">Computing tax registers and P&amp;L...</div>
      ) : (
        <>
          {/* TAB 1: OVERVIEW & ITR P&L */}
          {activeTab === 'overview' && summary && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <Card className="p-4 space-y-1">
                  <p className="text-xs font-medium text-text-tertiary uppercase">Net Revenue (Ex-GST)</p>
                  <p className="text-2xl font-bold text-text">{formatPrice(summary.netSalesExGst)}</p>
                  <p className="text-[11px] text-text-secondary">
                    Inclusive collected: {formatPrice(summary.netRevenueInclusive)}
                  </p>
                </Card>

                <Card className="p-4 space-y-1">
                  <p className="text-xs font-medium text-text-tertiary uppercase">Net Profit Before Tax (ITR)</p>
                  <p className={`text-2xl font-bold ${summary.netProfitBeforeTax >= 0 ? 'text-emerald-700' : 'text-rose-600'}`}>
                    {formatPrice(summary.netProfitBeforeTax)}
                  </p>
                  <p className="text-[11px] text-text-secondary">
                    Gross Margin: {summary.grossMarginPercent}% &middot; Net Margin: {summary.netProfitMarginPercent}%
                  </p>
                </Card>

                <Card className="p-4 space-y-1">
                  <p className="text-xs font-medium text-text-tertiary uppercase">Net GST Cash Payable</p>
                  <p className="text-2xl font-bold text-brand-700">{formatPrice(summary.totalNetGstPayable)}</p>
                  <p className="text-[11px] text-text-secondary">
                    Output {formatPrice(summary.netOutputTotalGst)} &minus; ITC {formatPrice(summary.totalEligibleItc)}
                  </p>
                </Card>

                <Card className="p-4 space-y-1">
                  <p className="text-xs font-medium text-text-tertiary uppercase">Closing Stock (At Cost)</p>
                  <p className="text-2xl font-bold text-text">{formatPrice(summary.closingStockValuationAtCost)}</p>
                  <p className="text-[11px] text-text-secondary">
                    {summary.closingStockUnits.toLocaleString('en-IN')} units on hand
                  </p>
                </Card>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* ITR Schedule P&L Statement */}
                <Card className="p-6 space-y-4">
                  <h2 className="text-base font-bold text-text border-b border-border pb-3">
                    ITR Profit &amp; Loss Statement ({data.periodLabel})
                  </h2>
                  <div className="space-y-2.5 text-sm">
                    <div className="flex justify-between">
                      <span className="text-text-secondary">Gross Sales Turnover (Ex-GST)</span>
                      <span className="font-medium text-text">{formatPrice(summary.grossSalesExGst)}</span>
                    </div>
                    <div className="flex justify-between text-rose-600">
                      <span>Less: Credit Notes / Refunds (Ex-GST)</span>
                      <span>-{formatPrice(summary.refundsExGst)}</span>
                    </div>
                    <div className="flex justify-between font-semibold border-t border-border pt-2">
                      <span>Net Revenue from Operations</span>
                      <span>{formatPrice(summary.netSalesExGst)}</span>
                    </div>
                    <div className="flex justify-between text-text-secondary">
                      <span>Less: Cost of Goods Sold (COGS)</span>
                      <span>-{formatPrice(summary.totalCogs)}</span>
                    </div>
                    <div className="flex justify-between font-semibold border-t border-border pt-2">
                      <span>Gross Profit ({summary.grossMarginPercent}%)</span>
                      <span>{formatPrice(summary.grossProfit)}</span>
                    </div>
                    <div className="flex justify-between text-text-secondary">
                      <span>Less: Operating &amp; Selling Expenses</span>
                      <span>-{formatPrice(summary.operatingExpensesForPnl)}</span>
                    </div>
                    <div className="flex justify-between font-bold text-base border-t-2 border-border pt-3 text-text">
                      <span>Net Profit / (Loss) Before Tax</span>
                      <span className={summary.netProfitBeforeTax >= 0 ? 'text-emerald-700' : 'text-rose-600'}>
                        {formatPrice(summary.netProfitBeforeTax)}
                      </span>
                    </div>
                  </div>
                </Card>

                {/* Monthly P&L Breakdown */}
                <Card className="p-6 space-y-4">
                  <h2 className="text-base font-bold text-text border-b border-border pb-3">
                    Monthly Turnover &amp; Tax Breakdown
                  </h2>
                  {data.report.monthlyBreakdown.length === 0 ? (
                    <p className="text-sm text-text-secondary py-6 text-center">No paid invoices or expenses in this period.</p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-xs">
                        <thead>
                          <tr className="border-b border-border text-text-tertiary uppercase">
                            <th className="py-2 text-left">Month</th>
                            <th className="py-2 text-right">Inv</th>
                            <th className="py-2 text-right">Net Sales</th>
                            <th className="py-2 text-right">GST</th>
                            <th className="py-2 text-right">Net Profit</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                          {data.report.monthlyBreakdown.map((m: any) => (
                            <tr key={m.monthKey}>
                              <td className="py-2.5 font-medium text-text">{m.monthLabel}</td>
                              <td className="py-2.5 text-right">{m.invoices}</td>
                              <td className="py-2.5 text-right">{formatPrice(m.netSalesExGst)}</td>
                              <td className="py-2.5 text-right">{formatPrice(m.outputGst)}</td>
                              <td className={`py-2.5 text-right font-semibold ${m.netProfit >= 0 ? 'text-emerald-700' : 'text-rose-600'}`}>
                                {formatPrice(m.netProfit)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </Card>
              </div>
            </div>
          )}

          {/* TAB 2: PAID INVOICES & PDF DOWNLOADS */}
          {activeTab === 'invoices' && (
            <Card className="p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-border pb-3">
                <div>
                  <h2 className="text-base font-bold text-text">Generated GST Tax Invoices</h2>
                  <p className="text-xs text-text-secondary">
                    Every paid order automatically gets a sequential FY Tax Invoice PDF with GSTIN 01PVMPS4360B1ZG.
                  </p>
                </div>
              </div>

              {!data?.invoices?.length ? (
                <p className="text-sm text-text-secondary py-8 text-center">
                  No paid orders found in {data?.periodLabel}. Invoices appear automatically after payment succeeds.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="border-b border-border text-text-tertiary uppercase">
                        <th className="py-2.5 text-left">Invoice No.</th>
                        <th className="py-2.5 text-left">Order</th>
                        <th className="py-2.5 text-left">Date</th>
                        <th className="py-2.5 text-left">Customer / PoS</th>
                        <th className="py-2.5 text-right">Taxable</th>
                        <th className="py-2.5 text-right">GST</th>
                        <th className="py-2.5 text-right">Total</th>
                        <th className="py-2.5 text-right">PDF</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {data.invoices.map((inv: any) => (
                        <tr key={inv.orderId}>
                          <td className="py-2.5 font-mono font-semibold text-text">
                            {inv.invoiceNumber}
                            {inv.creditNoteNumber && (
                              <span className="block text-[10px] text-rose-600">{inv.creditNoteNumber}</span>
                            )}
                          </td>
                          <td className="py-2.5">
                            <Link href={`/admin/orders/${inv.orderId}`} className="text-brand-700 hover:underline font-medium">
                              #{inv.orderId}
                            </Link>
                            <div className="mt-0.5">
                              <Badge variant={inv.isRefunded ? 'error' : 'success'}>
                                {inv.paymentStatus}
                              </Badge>
                            </div>
                          </td>
                          <td className="py-2.5 text-text-secondary">
                            {new Date(inv.issuedAt).toLocaleDateString('en-IN')}
                          </td>
                          <td className="py-2.5">
                            <div className="font-medium text-text">{inv.customerName}</div>
                            <div className="text-[11px] text-text-tertiary">
                              {inv.placeOfSupply} ({inv.placeOfSupplyCode}) &middot;{' '}
                              {inv.supplyType === 'intra_state' ? 'CGST+SGST' : 'IGST'}
                            </div>
                          </td>
                          <td className="py-2.5 text-right">{formatPrice(inv.taxableValue)}</td>
                          <td className="py-2.5 text-right">{formatPrice(inv.totalTaxAmount)}</td>
                          <td className="py-2.5 text-right font-semibold">{formatPrice(inv.grandTotal)}</td>
                          <td className="py-2.5 text-right">
                            <Button variant="outline" size="sm" asChild>
                              <a href={`/api/admin/orders/${inv.orderId}/invoice`}>
                                <FileDown className="w-3.5 h-3.5 mr-1" /> PDF
                              </a>
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Card>
          )}

          {/* TAB 3: GSTR-1 & GSTR-3B TABLES */}
          {activeTab === 'gst' && data?.report && (
            <div className="space-y-6">
              <Card className="p-6 space-y-4">
                <h2 className="text-base font-bold text-text border-b border-border pb-3">
                  GSTR-3B Working Summary (Outward Supplies, ITC &amp; Net Cash Payable)
                </h2>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="border-b border-border text-text-tertiary uppercase">
                        <th className="py-2 text-left">Table</th>
                        <th className="py-2 text-right">Taxable Value</th>
                        <th className="py-2 text-right">IGST</th>
                        <th className="py-2 text-right">CGST</th>
                        <th className="py-2 text-right">SGST</th>
                        <th className="py-2 text-right">Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      <tr>
                        <td className="py-2.5 font-medium">3.1(a) Net Outward Taxable Supplies</td>
                        <td className="py-2.5 text-right">{formatPrice(summary.netSalesExGst)}</td>
                        <td className="py-2.5 text-right">{formatPrice(summary.netOutputIgst)}</td>
                        <td className="py-2.5 text-right">{formatPrice(summary.netOutputCgst)}</td>
                        <td className="py-2.5 text-right">{formatPrice(summary.netOutputSgst)}</td>
                        <td className="py-2.5 text-right font-semibold">{formatPrice(summary.netOutputTotalGst)}</td>
                      </tr>
                      <tr>
                        <td className="py-2.5 font-medium">4(A) Less: Eligible Input Tax Credit (ITC)</td>
                        <td className="py-2.5 text-right">&mdash;</td>
                        <td className="py-2.5 text-right text-emerald-700">-{formatPrice(summary.itcIgst)}</td>
                        <td className="py-2.5 text-right text-emerald-700">-{formatPrice(summary.itcCgst)}</td>
                        <td className="py-2.5 text-right text-emerald-700">-{formatPrice(summary.itcSgst)}</td>
                        <td className="py-2.5 text-right font-semibold text-emerald-700">-{formatPrice(summary.totalEligibleItc)}</td>
                      </tr>
                      <tr className="bg-surface-secondary/50 font-bold">
                        <td className="py-2.5">6.1 Net Tax Payable in Cash (Rule 88A Cross-Utilization)</td>
                        <td className="py-2.5 text-right">&mdash;</td>
                        <td className="py-2.5 text-right">{formatPrice(summary.gstPayableIgst)}</td>
                        <td className="py-2.5 text-right">{formatPrice(summary.gstPayableCgst)}</td>
                        <td className="py-2.5 text-right">{formatPrice(summary.gstPayableSgst)}</td>
                        <td className="py-2.5 text-right text-brand-700">{formatPrice(summary.totalNetGstPayable)}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </Card>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card className="p-6 space-y-4">
                  <h2 className="text-base font-bold text-text border-b border-border pb-3">
                    GSTR-1 Table 7: B2C (Others) State &amp; Rate Summary
                  </h2>
                  {data.report.gstr1B2CS.length === 0 ? (
                    <p className="text-xs text-text-secondary py-4 text-center">No outward GST supplies in this period.</p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-xs">
                        <thead>
                          <tr className="border-b border-border text-text-tertiary uppercase">
                            <th className="py-2 text-left">Place of Supply</th>
                            <th className="py-2 text-right">Rate</th>
                            <th className="py-2 text-right">Taxable</th>
                            <th className="py-2 text-right">Tax</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                          {data.report.gstr1B2CS.map((row: any, i: number) => (
                            <tr key={i}>
                              <td className="py-2">
                                <span className="font-mono">{row.placeOfSupplyCode}</span>-{row.placeOfSupply}
                              </td>
                              <td className="py-2 text-right">{row.taxRate}%</td>
                              <td className="py-2 text-right">{formatPrice(row.taxableValue)}</td>
                              <td className="py-2 text-right font-medium">{formatPrice(row.totalTaxAmount)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </Card>

                <Card className="p-6 space-y-4">
                  <h2 className="text-base font-bold text-text border-b border-border pb-3">
                    GSTR-1 Table 12: HSN-Wise Summary
                  </h2>
                  {data.report.gstr1HsnSummary.length === 0 ? (
                    <p className="text-xs text-text-secondary py-4 text-center">No HSN entries in this period.</p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-xs">
                        <thead>
                          <tr className="border-b border-border text-text-tertiary uppercase">
                            <th className="py-2 text-left">HSN</th>
                            <th className="py-2 text-right">Qty</th>
                            <th className="py-2 text-right">Rate</th>
                            <th className="py-2 text-right">Taxable</th>
                            <th className="py-2 text-right">Tax</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                          {data.report.gstr1HsnSummary.map((h: any, i: number) => (
                            <tr key={i}>
                              <td className="py-2 font-mono font-medium">{h.hsn}</td>
                              <td className="py-2 text-right">{h.totalQuantity} {h.uqc}</td>
                              <td className="py-2 text-right">{h.taxRate}%</td>
                              <td className="py-2 text-right">{formatPrice(h.taxableValue)}</td>
                              <td className="py-2 text-right font-medium">{formatPrice(h.totalTaxAmount)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </Card>
              </div>
            </div>
          )}

          {/* TAB 4: EXPENSES & ITC LEDGER */}
          {activeTab === 'expenses' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <Card className="p-6 space-y-4 h-fit">
                <h2 className="text-base font-bold text-text border-b border-border pb-3 flex items-center gap-2">
                  <Plus className="w-4 h-4 text-brand-700" />
                  Record Business Expense / Bill
                </h2>
                <form onSubmit={handleAddExpense} className="space-y-3 text-xs">
                  <div>
                    <label className="block font-medium text-text-secondary mb-1">Date</label>
                    <Input
                      type="date"
                      required
                      value={expForm.date}
                      onChange={(e) => setExpForm({ ...expForm, date: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-text-secondary mb-1">Category</label>
                    <select
                      value={expForm.category}
                      onChange={(e) => setExpForm({ ...expForm, category: e.target.value })}
                      className="w-full p-2 border border-border rounded-lg bg-surface text-text text-xs"
                    >
                      {EXPENSE_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {EXPENSE_LABELS[cat] || cat}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block font-medium text-text-secondary mb-1">Description</label>
                    <Input
                      required
                      placeholder="e.g. Delhivery courier invoice #442"
                      value={expForm.description}
                      onChange={(e) => setExpForm({ ...expForm, description: e.target.value })}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block font-medium text-text-secondary mb-1">Base Amount (₹ Ex-GST)</label>
                      <Input
                        type="number"
                        step="0.01"
                        min="0"
                        required
                        placeholder="1000.00"
                        value={expForm.baseAmountRupees}
                        onChange={(e) => setExpForm({ ...expForm, baseAmountRupees: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="block font-medium text-text-secondary mb-1">GST Rate (%)</label>
                      <select
                        value={expForm.gstRate}
                        onChange={(e) => setExpForm({ ...expForm, gstRate: e.target.value })}
                        className="w-full p-2 border border-border rounded-lg bg-surface text-text text-xs h-10"
                      >
                        <option value="0">0% (Exempt / Unreg.)</option>
                        <option value="5">5%</option>
                        <option value="12">12%</option>
                        <option value="18">18%</option>
                        <option value="28">28%</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block font-medium text-text-secondary mb-1">Vendor Name (optional)</label>
                    <Input
                      placeholder="Vendor / Supplier Name"
                      value={expForm.vendorName}
                      onChange={(e) => setExpForm({ ...expForm, vendorName: e.target.value })}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block font-medium text-text-secondary mb-1">Vendor GSTIN (for ITC)</label>
                      <Input
                        placeholder="Optional 15-char GSTIN"
                        value={expForm.vendorGstin}
                        onChange={(e) => setExpForm({ ...expForm, vendorGstin: e.target.value.toUpperCase() })}
                      />
                    </div>
                    <div>
                      <label className="block font-medium text-text-secondary mb-1">Bill / Ref No.</label>
                      <Input
                        placeholder="INV-123"
                        value={expForm.invoiceReference}
                        onChange={(e) => setExpForm({ ...expForm, invoiceReference: e.target.value })}
                      />
                    </div>
                  </div>
                  <div className="flex flex-col gap-2 pt-1">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={expForm.isInterState}
                        onChange={(e) => setExpForm({ ...expForm, isInterState: e.target.checked })}
                      />
                      <span>Inter-State Supply (IGST instead of CGST+SGST)</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={expForm.itcEligible}
                        onChange={(e) => setExpForm({ ...expForm, itcEligible: e.target.checked })}
                      />
                      <span>Eligible for GST Input Tax Credit (ITC)</span>
                    </label>
                  </div>
                  <Button type="submit" className="w-full" disabled={submittingExpense}>
                    {submittingExpense ? 'Saving...' : 'Add Expense Entry'}
                  </Button>
                </form>
              </Card>

              <Card className="p-6 space-y-4 lg:col-span-2">
                <div className="flex items-center justify-between border-b border-border pb-3">
                  <h2 className="text-base font-bold text-text flex items-center gap-2">
                    <PackageCheck className="w-4 h-4 text-brand-700" />
                    Recorded Expenses &amp; ITC Bills ({data?.expenses?.length ?? 0})
                  </h2>
                </div>
                {!data?.expenses?.length ? (
                  <p className="text-sm text-text-secondary py-8 text-center">
                    No expenses recorded for {data?.periodLabel}. Add courier, packaging, gateway fees, ads, or vendor bills on the left.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs">
                      <thead>
                        <tr className="border-b border-border text-text-tertiary uppercase">
                          <th className="py-2 text-left">Date</th>
                          <th className="py-2 text-left">Description</th>
                          <th className="py-2 text-right">Base</th>
                          <th className="py-2 text-right">GST</th>
                          <th className="py-2 text-right">Total</th>
                          <th className="py-2 text-right">Del</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border">
                        {data.expenses.map((exp: any) => {
                          const gst = (exp.cgstAmount || 0) + (exp.sgstAmount || 0) + (exp.igstAmount || 0);
                          return (
                            <tr key={exp._id}>
                              <td className="py-2.5 text-text-secondary">
                                {new Date(exp.date).toLocaleDateString('en-IN')}
                              </td>
                              <td className="py-2.5">
                                <div className="font-medium text-text">{exp.description}</div>
                                <div className="text-[11px] text-text-tertiary">
                                  {EXPENSE_LABELS[exp.category] || exp.category}
                                  {exp.vendorGstin ? ` | GSTIN: ${exp.vendorGstin}` : ''}
                                  {exp.itcEligible ? ' | ITC Claimed' : ''}
                                </div>
                              </td>
                              <td className="py-2.5 text-right">{formatPrice(exp.baseAmount)}</td>
                              <td className="py-2.5 text-right">{formatPrice(gst)}</td>
                              <td className="py-2.5 text-right font-semibold">{formatPrice(exp.totalAmount)}</td>
                              <td className="py-2.5 text-right">
                                <button
                                  type="button"
                                  onClick={() => handleDeleteExpense(exp._id)}
                                  className="text-rose-600 hover:text-rose-800 p-1"
                                  aria-label="Delete expense"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </Card>
            </div>
          )}
        </>
      )}
    </div>
  );
}
