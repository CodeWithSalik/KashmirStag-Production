import ExcelJS from 'exceljs';
import { BUSINESS_LEGAL_INFO } from '@/config/constants';
import {
  AccountingPeriodReport,
  ComputedOrderInvoice,
  ExpenseInputForAccounting,
  InventoryValuationItem,
} from './tax-engine';

const RUPEE_NUM_FMT = '#,##0.00';

function toRupees(paise: number): number {
  return Number((paise / 100).toFixed(2));
}

function styleHeaderRow(row: ExcelJS.Row) {
  row.font = { bold: true, color: { argb: 'FFFFFFFF' }, size: 10 };
  row.fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FF1E293B' },
  };
  row.alignment = { vertical: 'middle', horizontal: 'left' };
  row.height = 24;
}

function styleTotalsRow(row: ExcelJS.Row) {
  row.font = { bold: true, size: 10 };
  row.fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FFF1F5F9' },
  };
  row.border = {
    top: { style: 'thin', color: { argb: 'FF94A3B8' } },
    bottom: { style: 'double', color: { argb: 'FF334155' } },
  };
  row.height = 22;
}

function autoFitColumns(sheet: ExcelJS.Worksheet) {
  sheet.columns.forEach((col) => {
    let maxLen = 12;
    col.eachCell?.({ includeEmpty: false }, (cell) => {
      const len = String(cell.value ?? '').length + 3;
      if (len > maxLen) maxLen = Math.min(46, len);
    });
    col.width = maxLen;
  });
}

function addExecutivePnlSheet(
  wb: ExcelJS.Workbook,
  report: AccountingPeriodReport,
  periodLabel: string
) {
  const sheet = wb.addWorksheet('Executive P&L & Summary');
  sheet.columns = [
    { header: 'Line Item / Accounting Head', key: 'head', width: 48 },
    { header: 'Category / Note', key: 'note', width: 34 },
    { header: 'Amount (INR)', key: 'amount', width: 20 },
  ];
  styleHeaderRow(sheet.getRow(1));
  sheet.views = [{ state: 'frozen', ySplit: 1 }];

  const s = report.summary;
  const rows = [
    { head: `Business: ${BUSINESS_LEGAL_INFO.tradeName} | GSTIN: ${BUSINESS_LEGAL_INFO.gstin}`, note: `Period: ${periodLabel}`, amount: null },
    { head: 'Authorised Signatory', note: BUSINESS_LEGAL_INFO.authorisedSignatory, amount: null },
    { head: '', note: '', amount: null },
    { head: '1. TRADING & REVENUE (ITR P&L)', note: 'Exclusive of GST', amount: null },
    { head: 'Gross Sales Revenue (Ex-GST)', note: `${s.invoiceCount} paid invoices`, amount: toRupees(s.grossSalesExGst) },
    { head: 'Less: Sales Returns / Credit Notes (Ex-GST)', note: `${s.refundedInvoiceCount} refunded orders`, amount: toRupees(-s.refundsExGst) },
    { head: 'Net Revenue from Operations (Ex-GST)', note: 'Schedule P&L Turnover', amount: toRupees(s.netSalesExGst) },
    { head: 'Less: Cost of Goods Sold (COGS)', note: 'SKU Cost Price x Net Sold Qty', amount: toRupees(-s.totalCogs) },
    { head: 'Gross Profit', note: `Margin: ${s.grossMarginPercent}%`, amount: toRupees(s.grossProfit) },
    { head: 'Less: Operating & Direct Expenses', note: 'Ex-GST when ITC claimed', amount: toRupees(-s.operatingExpensesForPnl) },
    { head: 'Net Profit / (Loss) Before Tax (ITR Profit)', note: `Net Margin: ${s.netProfitMarginPercent}%`, amount: toRupees(s.netProfitBeforeTax) },
    { head: '', note: '', amount: null },
    { head: '2. GST OUTPUT, ITC & NET TAX LIABILITY (GSTR-3B)', note: 'All amounts in INR', amount: null },
    { head: 'Gross Output GST Charged on Invoices', note: 'CGST + SGST + IGST', amount: toRupees(s.grossOutputGst) },
    { head: 'Less: Output GST Reversed on Credit Notes', note: 'Cancelled/Refunded paid orders', amount: toRupees(-s.refundsGstReversed) },
    { head: 'Net Output CGST', note: 'Intra-state (J&K)', amount: toRupees(s.netOutputCgst) },
    { head: 'Net Output SGST', note: 'Intra-state (J&K)', amount: toRupees(s.netOutputSgst) },
    { head: 'Net Output IGST', note: 'Inter-state supplies', amount: toRupees(s.netOutputIgst) },
    { head: 'Total Net Output GST Liability', note: 'Table 3.1(a) GSTR-3B', amount: toRupees(s.netOutputTotalGst) },
    { head: 'Less: Eligible Input Tax Credit (ITC) — CGST', note: 'From B2B expenses/purchases', amount: toRupees(-s.itcCgst) },
    { head: 'Less: Eligible Input Tax Credit (ITC) — SGST', note: 'From B2B expenses/purchases', amount: toRupees(-s.itcSgst) },
    { head: 'Less: Eligible Input Tax Credit (ITC) — IGST', note: 'From B2B expenses/purchases', amount: toRupees(-s.itcIgst) },
    { head: 'Total Eligible ITC Available', note: 'Table 4 GSTR-3B', amount: toRupees(s.totalEligibleItc) },
    { head: 'Net Cash GST Payable — IGST', note: 'After Rule 88A set-off', amount: toRupees(s.gstPayableIgst) },
    { head: 'Net Cash GST Payable — CGST', note: 'After Rule 88A set-off', amount: toRupees(s.gstPayableCgst) },
    { head: 'Net Cash GST Payable — SGST', note: 'After Rule 88A set-off', amount: toRupees(s.gstPayableSgst) },
    { head: 'Total Net Cash GST Payable', note: 'Payable via Electronic Cash Ledger', amount: toRupees(s.totalNetGstPayable) },
    { head: '', note: '', amount: null },
    { head: '3. INVENTORY & BALANCE SHEET NOTES', note: 'For ITR Trading Account', amount: null },
    { head: 'Inventory Purchases Recorded (Ex-GST)', note: 'Tracked for ITC; reflected via COGS', amount: toRupees(s.inventoryPurchasesBase) },
    { head: 'Closing Stock Quantity (Units On Hand)', note: 'Available + Reserved stock', amount: s.closingStockUnits },
    { head: 'Closing Stock Valuation (At Cost)', note: 'Sum(OnHand x CostPrice)', amount: toRupees(s.closingStockValuationAtCost) },
    { head: 'Self-Audit Mathematical Reconciliation', note: report.invariants.passed ? 'PASS (0 drift)' : 'CHECK DRIFT', amount: toRupees(report.invariants.invoiceEqualityDriftPaise) },
  ];

  for (const r of rows) {
    const added = sheet.addRow(r);
    if (r.amount !== null && r.head !== 'Closing Stock Quantity (Units On Hand)') {
      added.getCell('amount').numFmt = RUPEE_NUM_FMT;
    }
    if (
      r.head.startsWith('1.') ||
      r.head.startsWith('2.') ||
      r.head.startsWith('3.') ||
      r.head.includes('Net Profit') ||
      r.head.includes('Gross Profit') ||
      r.head.includes('Net Revenue') ||
      r.head.includes('Total Net Cash GST Payable')
    ) {
      added.font = { bold: true };
    }
  }
  autoFitColumns(sheet);
}

function addSalesRegisterSheet(wb: ExcelJS.Workbook, invoices: ComputedOrderInvoice[]) {
  const sheet = wb.addWorksheet('Order Sales Register');
  sheet.columns = [
    { header: 'Invoice No.', key: 'invoiceNumber' },
    { header: 'Issued Date', key: 'issuedAt' },
    { header: 'FY', key: 'fy' },
    { header: 'Order ID', key: 'orderId' },
    { header: 'Order Status', key: 'status' },
    { header: 'Payment Status', key: 'paymentStatus' },
    { header: 'Customer Name', key: 'customerName' },
    { header: 'Email', key: 'customerEmail' },
    { header: 'PoS Code', key: 'posCode' },
    { header: 'Place of Supply', key: 'posName' },
    { header: 'Supply Type', key: 'supplyType' },
    { header: 'Gross MRP', key: 'grossMrp' },
    { header: 'Discount', key: 'discount' },
    { header: 'Shipping', key: 'shipping' },
    { header: 'Taxable Value', key: 'taxable' },
    { header: 'CGST', key: 'cgst' },
    { header: 'SGST', key: 'sgst' },
    { header: 'IGST', key: 'igst' },
    { header: 'Total Tax', key: 'totalTax' },
    { header: 'Grand Total', key: 'grandTotal' },
    { header: 'Refunded', key: 'refunded' },
    { header: 'Net Revenue Ex-GST', key: 'netExGst' },
    { header: 'COGS', key: 'cogs' },
    { header: 'Gross Profit', key: 'grossProfit' },
  ];
  styleHeaderRow(sheet.getRow(1));
  sheet.views = [{ state: 'frozen', ySplit: 1 }];

  const moneyKeys = ['grossMrp', 'discount', 'shipping', 'taxable', 'cgst', 'sgst', 'igst', 'totalTax', 'grandTotal', 'refunded', 'netExGst', 'cogs', 'grossProfit'];

  for (const inv of invoices) {
    const r = sheet.addRow({
      invoiceNumber: inv.invoiceNumber,
      issuedAt: new Date(inv.issuedAt).toISOString().slice(0, 10),
      fy: inv.financialYear,
      orderId: inv.orderId,
      status: inv.status,
      paymentStatus: inv.paymentStatus,
      customerName: inv.customerName,
      customerEmail: inv.customerEmail,
      posCode: inv.placeOfSupplyCode,
      posName: inv.placeOfSupply,
      supplyType: inv.supplyType === 'intra_state' ? 'Intra-State' : 'Inter-State',
      grossMrp: toRupees(inv.grossMrpSubtotal),
      discount: toRupees(inv.discountAmount),
      shipping: toRupees(inv.shippingFee),
      taxable: toRupees(inv.taxableValue),
      cgst: toRupees(inv.cgstAmount),
      sgst: toRupees(inv.sgstAmount),
      igst: toRupees(inv.igstAmount),
      totalTax: toRupees(inv.totalTaxAmount),
      grandTotal: toRupees(inv.grandTotal),
      refunded: toRupees(inv.refundAmount),
      netExGst: toRupees(inv.netTaxableValue),
      cogs: toRupees(inv.netCogs),
      grossProfit: toRupees(inv.grossProfit),
    });
    for (const k of moneyKeys) {
      r.getCell(k).numFmt = RUPEE_NUM_FMT;
    }
  }

  const totalRow = sheet.addRow({
    invoiceNumber: 'TOTAL',
    grossMrp: toRupees(invoices.reduce((s, i) => s + i.grossMrpSubtotal, 0)),
    discount: toRupees(invoices.reduce((s, i) => s + i.discountAmount, 0)),
    shipping: toRupees(invoices.reduce((s, i) => s + i.shippingFee, 0)),
    taxable: toRupees(invoices.reduce((s, i) => s + i.taxableValue, 0)),
    cgst: toRupees(invoices.reduce((s, i) => s + i.cgstAmount, 0)),
    sgst: toRupees(invoices.reduce((s, i) => s + i.sgstAmount, 0)),
    igst: toRupees(invoices.reduce((s, i) => s + i.igstAmount, 0)),
    totalTax: toRupees(invoices.reduce((s, i) => s + i.totalTaxAmount, 0)),
    grandTotal: toRupees(invoices.reduce((s, i) => s + i.grandTotal, 0)),
    refunded: toRupees(invoices.reduce((s, i) => s + i.refundAmount, 0)),
    netExGst: toRupees(invoices.reduce((s, i) => s + i.netTaxableValue, 0)),
    cogs: toRupees(invoices.reduce((s, i) => s + i.netCogs, 0)),
    grossProfit: toRupees(invoices.reduce((s, i) => s + i.grossProfit, 0)),
  });
  styleTotalsRow(totalRow);
  for (const k of moneyKeys) {
    totalRow.getCell(k).numFmt = RUPEE_NUM_FMT;
  }

  autoFitColumns(sheet);
}

function addGstr1Sheets(wb: ExcelJS.Workbook, report: AccountingPeriodReport) {
  const b2cs = wb.addWorksheet('GSTR-1 B2CS');
  b2cs.columns = [
    { header: 'Type (GSTR-1 Tbl 7)', key: 'type' },
    { header: 'Supply Type', key: 'supplyType' },
    { header: 'PoS State Code', key: 'posCode' },
    { header: 'Place of Supply', key: 'posName' },
    { header: 'GST Rate (%)', key: 'taxRate' },
    { header: 'Taxable Value (INR)', key: 'taxable' },
    { header: 'CGST (INR)', key: 'cgst' },
    { header: 'SGST (INR)', key: 'sgst' },
    { header: 'IGST (INR)', key: 'igst' },
    { header: 'Total Tax (INR)', key: 'totalTax' },
    { header: 'Total Invoice Value (INR)', key: 'totalVal' },
  ];
  styleHeaderRow(b2cs.getRow(1));
  b2cs.views = [{ state: 'frozen', ySplit: 1 }];

  for (const row of report.gstr1B2CS) {
    const added = b2cs.addRow({
      type: 'OE',
      supplyType: row.supplyType,
      posCode: row.placeOfSupplyCode,
      posName: `${row.placeOfSupplyCode}-${row.placeOfSupply}`,
      taxRate: row.taxRate,
      taxable: toRupees(row.taxableValue),
      cgst: toRupees(row.cgstAmount),
      sgst: toRupees(row.sgstAmount),
      igst: toRupees(row.igstAmount),
      totalTax: toRupees(row.totalTaxAmount),
      totalVal: toRupees(row.totalInvoiceValue),
    });
    ['taxable', 'cgst', 'sgst', 'igst', 'totalTax', 'totalVal'].forEach((k) => {
      added.getCell(k).numFmt = RUPEE_NUM_FMT;
    });
  }
  const b2csTot = b2cs.addRow({
    type: 'TOTAL',
    taxable: toRupees(report.gstr1B2CS.reduce((s, r) => s + r.taxableValue, 0)),
    cgst: toRupees(report.gstr1B2CS.reduce((s, r) => s + r.cgstAmount, 0)),
    sgst: toRupees(report.gstr1B2CS.reduce((s, r) => s + r.sgstAmount, 0)),
    igst: toRupees(report.gstr1B2CS.reduce((s, r) => s + r.igstAmount, 0)),
    totalTax: toRupees(report.gstr1B2CS.reduce((s, r) => s + r.totalTaxAmount, 0)),
    totalVal: toRupees(report.gstr1B2CS.reduce((s, r) => s + r.totalInvoiceValue, 0)),
  });
  styleTotalsRow(b2csTot);
  ['taxable', 'cgst', 'sgst', 'igst', 'totalTax', 'totalVal'].forEach((k) => {
    b2csTot.getCell(k).numFmt = RUPEE_NUM_FMT;
  });
  autoFitColumns(b2cs);

  const hsnSheet = wb.addWorksheet('GSTR-1 HSN Summary');
  hsnSheet.columns = [
    { header: 'HSN / SAC', key: 'hsn' },
    { header: 'Description', key: 'description' },
    { header: 'UQC', key: 'uqc' },
    { header: 'Total Quantity', key: 'qty' },
    { header: 'Rate (%)', key: 'rate' },
    { header: 'Taxable Value (INR)', key: 'taxable' },
    { header: 'CGST (INR)', key: 'cgst' },
    { header: 'SGST (INR)', key: 'sgst' },
    { header: 'IGST (INR)', key: 'igst' },
    { header: 'Total Value (INR)', key: 'total' },
  ];
  styleHeaderRow(hsnSheet.getRow(1));
  hsnSheet.views = [{ state: 'frozen', ySplit: 1 }];

  for (const h of report.gstr1HsnSummary) {
    const added = hsnSheet.addRow({
      hsn: h.hsn,
      description: h.description,
      uqc: h.uqc,
      qty: h.totalQuantity,
      rate: h.taxRate,
      taxable: toRupees(h.taxableValue),
      cgst: toRupees(h.cgstAmount),
      sgst: toRupees(h.sgstAmount),
      igst: toRupees(h.igstAmount),
      total: toRupees(h.totalValue),
    });
    ['taxable', 'cgst', 'sgst', 'igst', 'total'].forEach((k) => {
      added.getCell(k).numFmt = RUPEE_NUM_FMT;
    });
  }
  const hsnTot = hsnSheet.addRow({
    hsn: 'TOTAL',
    qty: report.gstr1HsnSummary.reduce((s, r) => s + r.totalQuantity, 0),
    taxable: toRupees(report.gstr1HsnSummary.reduce((s, r) => s + r.taxableValue, 0)),
    cgst: toRupees(report.gstr1HsnSummary.reduce((s, r) => s + r.cgstAmount, 0)),
    sgst: toRupees(report.gstr1HsnSummary.reduce((s, r) => s + r.sgstAmount, 0)),
    igst: toRupees(report.gstr1HsnSummary.reduce((s, r) => s + r.igstAmount, 0)),
    total: toRupees(report.gstr1HsnSummary.reduce((s, r) => s + r.totalValue, 0)),
  });
  styleTotalsRow(hsnTot);
  ['taxable', 'cgst', 'sgst', 'igst', 'total'].forEach((k) => {
    hsnTot.getCell(k).numFmt = RUPEE_NUM_FMT;
  });
  autoFitColumns(hsnSheet);
}

function addGstr3bSheet(wb: ExcelJS.Workbook, report: AccountingPeriodReport) {
  const sheet = wb.addWorksheet('GSTR-3B Summary');
  sheet.columns = [
    { header: 'GSTR-3B Table / Section', key: 'section' },
    { header: 'Description', key: 'desc' },
    { header: 'Taxable Value (INR)', key: 'taxable' },
    { header: 'IGST (INR)', key: 'igst' },
    { header: 'CGST (INR)', key: 'cgst' },
    { header: 'SGST (INR)', key: 'sgst' },
    { header: 'Total (INR)', key: 'total' },
  ];
  styleHeaderRow(sheet.getRow(1));
  sheet.views = [{ state: 'frozen', ySplit: 1 }];

  const s = report.summary;
  const rows = [
    {
      section: 'Table 3.1(a)',
      desc: 'Outward taxable supplies (other than zero rated, nil rated and exempted)',
      taxable: toRupees(s.netSalesExGst),
      igst: toRupees(s.netOutputIgst),
      cgst: toRupees(s.netOutputCgst),
      sgst: toRupees(s.netOutputSgst),
      total: toRupees(s.netOutputTotalGst),
    },
    {
      section: 'Table 4(A)(5)',
      desc: 'All other ITC (from eligible vendor GST invoices recorded)',
      taxable: 0,
      igst: toRupees(s.itcIgst),
      cgst: toRupees(s.itcCgst),
      sgst: toRupees(s.itcSgst),
      total: toRupees(s.totalEligibleItc),
    },
    {
      section: 'Table 6.1',
      desc: 'Net Tax Payable in Cash (after Rule 88A ITC cross-utilization)',
      taxable: 0,
      igst: toRupees(s.gstPayableIgst),
      cgst: toRupees(s.gstPayableCgst),
      sgst: toRupees(s.gstPayableSgst),
      total: toRupees(s.totalNetGstPayable),
    },
  ];
  for (const r of rows) {
    const added = sheet.addRow(r);
    ['taxable', 'igst', 'cgst', 'sgst', 'total'].forEach((k) => {
      added.getCell(k).numFmt = RUPEE_NUM_FMT;
    });
  }

  sheet.addRow({});
  sheet.addRow({ section: 'Table 3.2', desc: 'Supplies made to unregistered persons (Inter-State PoS Breakup)' }).font = { bold: true };
  for (const row of report.gstr3bTable32InterState) {
    const added = sheet.addRow({
      section: row.placeOfSupplyCode,
      desc: row.placeOfSupply,
      taxable: toRupees(row.taxableValue),
      igst: toRupees(row.igstAmount),
      cgst: 0,
      sgst: 0,
      total: toRupees(row.igstAmount),
    });
    ['taxable', 'igst', 'cgst', 'sgst', 'total'].forEach((k) => {
      added.getCell(k).numFmt = RUPEE_NUM_FMT;
    });
  }
  autoFitColumns(sheet);
}

function addCreditNotesSheet(wb: ExcelJS.Workbook, invoices: ComputedOrderInvoice[]) {
  const sheet = wb.addWorksheet('Credit Notes & Refunds');
  sheet.columns = [
    { header: 'Credit Note No.', key: 'cn' },
    { header: 'Original Invoice No.', key: 'inv' },
    { header: 'Order ID', key: 'orderId' },
    { header: 'Customer', key: 'customer' },
    { header: 'Order Status', key: 'status' },
    { header: 'Payment Status', key: 'paymentStatus' },
    { header: 'Refunded Taxable (INR)', key: 'refTaxable' },
    { header: 'Refunded CGST (INR)', key: 'refCgst' },
    { header: 'Refunded SGST (INR)', key: 'refSgst' },
    { header: 'Refunded IGST (INR)', key: 'refIgst' },
    { header: 'Total Refund (INR)', key: 'refTotal' },
  ];
  styleHeaderRow(sheet.getRow(1));
  const refunded = invoices.filter((i) => i.isRefunded);
  for (const inv of refunded) {
    const added = sheet.addRow({
      cn: inv.creditNoteNumber || `CN-${inv.orderId}`,
      inv: inv.invoiceNumber,
      orderId: inv.orderId,
      customer: inv.customerName,
      status: inv.status,
      paymentStatus: inv.paymentStatus,
      refTaxable: toRupees(inv.refundTaxableValue),
      refCgst: toRupees(inv.refundCgstAmount),
      refSgst: toRupees(inv.refundSgstAmount),
      refIgst: toRupees(inv.refundIgstAmount),
      refTotal: toRupees(inv.refundAmount),
    });
    ['refTaxable', 'refCgst', 'refSgst', 'refIgst', 'refTotal'].forEach((k) => {
      added.getCell(k).numFmt = RUPEE_NUM_FMT;
    });
  }
  autoFitColumns(sheet);
}

function addExpensesAndValuationSheets(
  wb: ExcelJS.Workbook,
  expenses: ExpenseInputForAccounting[],
  inventoryValuation: InventoryValuationItem[]
) {
  const expSheet = wb.addWorksheet('Expenses & ITC Ledger');
  expSheet.columns = [
    { header: 'Date', key: 'date' },
    { header: 'Category', key: 'category' },
    { header: 'Description', key: 'description' },
    { header: 'Vendor Name', key: 'vendor' },
    { header: 'Vendor GSTIN', key: 'gstin' },
    { header: 'Bill / Invoice Ref', key: 'ref' },
    { header: 'Base Amount (INR)', key: 'base' },
    { header: 'GST Rate (%)', key: 'rate' },
    { header: 'CGST (INR)', key: 'cgst' },
    { header: 'SGST (INR)', key: 'sgst' },
    { header: 'IGST (INR)', key: 'igst' },
    { header: 'Total Paid (INR)', key: 'total' },
    { header: 'ITC Eligible?', key: 'itc' },
  ];
  styleHeaderRow(expSheet.getRow(1));
  for (const e of expenses) {
    const added = expSheet.addRow({
      date: new Date(e.date).toISOString().slice(0, 10),
      category: e.category,
      description: e.description,
      vendor: e.vendorName || '',
      gstin: e.vendorGstin || '',
      ref: e.invoiceReference || '',
      base: toRupees(e.baseAmount),
      rate: e.gstRate,
      cgst: toRupees(e.cgstAmount),
      sgst: toRupees(e.sgstAmount),
      igst: toRupees(e.igstAmount),
      total: toRupees(e.totalAmount),
      itc: e.itcEligible ? 'YES' : 'NO',
    });
    ['base', 'cgst', 'sgst', 'igst', 'total'].forEach((k) => {
      added.getCell(k).numFmt = RUPEE_NUM_FMT;
    });
  }
  autoFitColumns(expSheet);

  const stockSheet = wb.addWorksheet('Closing Stock Valuation');
  stockSheet.columns = [
    { header: 'SKU', key: 'sku' },
    { header: 'Product Title', key: 'title' },
    { header: 'Variant', key: 'variant' },
    { header: 'Available Qty', key: 'avail' },
    { header: 'Reserved Qty', key: 'res' },
    { header: 'On Hand Qty', key: 'onHand' },
    { header: 'Unit Cost Price (INR)', key: 'cost' },
    { header: 'Closing Stock Value (INR)', key: 'value' },
  ];
  styleHeaderRow(stockSheet.getRow(1));
  for (const item of inventoryValuation) {
    const added = stockSheet.addRow({
      sku: item.sku,
      title: item.productTitle,
      variant: item.variantLabel,
      avail: item.availableQty,
      res: item.reservedQty,
      onHand: item.onHandQty,
      cost: toRupees(item.unitCostPrice),
      value: toRupees(item.totalCostValue),
    });
    added.getCell('cost').numFmt = RUPEE_NUM_FMT;
    added.getCell('value').numFmt = RUPEE_NUM_FMT;
  }
  const stockTot = stockSheet.addRow({
    sku: 'TOTAL',
    avail: inventoryValuation.reduce((s, i) => s + i.availableQty, 0),
    res: inventoryValuation.reduce((s, i) => s + i.reservedQty, 0),
    onHand: inventoryValuation.reduce((s, i) => s + i.onHandQty, 0),
    value: toRupees(inventoryValuation.reduce((s, i) => s + i.totalCostValue, 0)),
  });
  styleTotalsRow(stockTot);
  stockTot.getCell('value').numFmt = RUPEE_NUM_FMT;
  autoFitColumns(stockSheet);
}

export async function generateAccountingExcelBuffer(params: {
  exportType: 'full' | 'gstr1' | 'itr' | 'sales';
  periodLabel: string;
  report: AccountingPeriodReport;
  invoices: ComputedOrderInvoice[];
  expenses: ExpenseInputForAccounting[];
  inventoryValuation: InventoryValuationItem[];
}): Promise<Buffer> {
  const wb = new ExcelJS.Workbook();
  wb.creator = BUSINESS_LEGAL_INFO.tradeName;
  wb.created = new Date();

  const { exportType, periodLabel, report, invoices, expenses, inventoryValuation } = params;

  if (exportType === 'full') {
    addExecutivePnlSheet(wb, report, periodLabel);
    addSalesRegisterSheet(wb, invoices);
    addGstr1Sheets(wb, report);
    addGstr3bSheet(wb, report);
    addCreditNotesSheet(wb, invoices);
    addExpensesAndValuationSheets(wb, expenses, inventoryValuation);
  } else if (exportType === 'gstr1') {
    addGstr1Sheets(wb, report);
    addGstr3bSheet(wb, report);
    addCreditNotesSheet(wb, invoices);
    addSalesRegisterSheet(wb, invoices);
  } else if (exportType === 'itr') {
    addExecutivePnlSheet(wb, report, periodLabel);
    addExpensesAndValuationSheets(wb, expenses, inventoryValuation);
    addSalesRegisterSheet(wb, invoices);
  } else {
    addSalesRegisterSheet(wb, invoices);
  }

  const arrayBuffer = await wb.xlsx.writeBuffer();
  return Buffer.from(arrayBuffer);
}
