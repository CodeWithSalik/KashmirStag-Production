import * as dotenv from 'dotenv';
import path from 'path';
import assert from 'assert';
import ExcelJS from 'exceljs';

dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

async function runAccountingAndGstRegression() {
  console.log('================================================================');
  console.log('  KASHMIRSTAG GST, INVOICING & ITR ACCOUNTING — EXTREME QA');
  console.log('================================================================\n');

  const {
    INDIAN_STATES,
    resolveIndianState,
    getIndianFinancialYear,
    resolveApparelGstRate,
    allocateProportionally,
    splitInclusiveTax,
    calculateOrderInvoice,
    computeNetGstPayableAfterItc,
    aggregateAccountingPeriod,
    numberToIndianWords,
  } = await import('../src/lib/accounting/tax-engine');

  const { generateInvoicePdfBuffer } = await import('../src/lib/accounting/invoice-pdf');
  const { generateAccountingExcelBuffer } = await import('../src/lib/accounting/excel-export');

  // ── 1. Financial Year & IST Boundary Tests ──────────────────────
  console.log('1. Testing Indian Financial Year (Apr 1 - Mar 31 IST):');
  const mar31 = getIndianFinancialYear('2026-03-31T18:29:59Z'); // 23:59:59 IST Mar 31
  const apr01 = getIndianFinancialYear('2026-03-31T18:30:00Z'); // 00:00:00 IST Apr 01
  const dec12 = getIndianFinancialYear('2026-12-12T01:50:00+05:30');
  assert.strictEqual(mar31.fy, '2025-26', 'Mar 31 IST must belong to FY 2025-26');
  assert.strictEqual(mar31.quarter, 'Q4');
  assert.strictEqual(apr01.fy, '2026-27', 'Apr 1 IST midnight must belong to FY 2026-27');
  assert.strictEqual(apr01.quarter, 'Q1');
  assert.strictEqual(dec12.fy, '2026-27');
  assert.strictEqual(dec12.shortFy, '26-27');
  assert.strictEqual(dec12.quarter, 'Q3');
  console.log('  [PASS] IST midnight FY boundary (2025-26 -> 2026-27) exact');

  // ── 2. State Code & Alias Resolution ────────────────────────────
  console.log('\n2. Testing 36 Indian States/UTs & Alias Resolution:');
  assert.strictEqual(INDIAN_STATES.length, 36);
  assert.deepStrictEqual(resolveIndianState('J&K'), { code: '01', name: 'Jammu and Kashmir' });
  assert.deepStrictEqual(resolveIndianState('Jammu & Kashmir'), { code: '01', name: 'Jammu and Kashmir' });
  assert.deepStrictEqual(resolveIndianState('New Delhi'), { code: '07', name: 'Delhi' });
  assert.deepStrictEqual(resolveIndianState('Maharashtra'), { code: '27', name: 'Maharashtra' });
  assert.deepStrictEqual(resolveIndianState('Bengaluru, Karnataka'), { code: '29', name: 'Karnataka' });
  console.log('  [PASS] State codes and aliases resolved accurately');

  // ── 3. Apparel GST Rate Threshold Boundary Tests (Rs 2,500 ex-GST) ──
  console.log('\n3. Testing CBIC Apparel GST Rate Slabs:');
  assert.strictEqual(resolveApparelGstRate(139930), 5); // Rs 1,399.30 -> 5%
  assert.strictEqual(resolveApparelGstRate(199900), 5); // Rs 1,999.00 -> 5%
  assert.strictEqual(resolveApparelGstRate(262500), 5); // Rs 2,500.00 ex-GST = Rs 2,625.00 inclusive -> 5%
  assert.strictEqual(resolveApparelGstRate(262501), 18); // Above Rs 2,500 ex-GST -> 18%
  assert.strictEqual(resolveApparelGstRate(350000), 18); // Rs 3,500 -> 18%
  console.log('  [PASS] Apparel 5% vs 18% slab boundary verified to 1 paisa');

  // ── 4. 100-Order Randomized Stress Test (Zero Paise Drift) ─────
  console.log('\n4. Running 100-Order Zero-Paise-Drift Stress Test:');
  const testOrders = [];
  const statesPool = ['Jammu & Kashmir', 'Delhi', 'Maharashtra', 'Karnataka', 'Punjab', 'Uttar Pradesh', 'Gujarat'];
  for (let i = 0; i < 100; i++) {
    const qty1 = (i % 4) + 1;
    const qty2 = ((i + 2) % 3) + 1;
    const unit1 = 77700 + i * 2131; // ranges ~Rs 777 to ~Rs 2,900+
    const unit2 = 55500 + i * 977;
    const sub = unit1 * qty1 + unit2 * qty2;
    const discount = Math.floor((sub * ((i * 7) % 41)) / 100) + (i % 13);
    const shippingFee = sub >= 99900 ? 0 : 4900;
    const total = Math.max(0, sub - discount + shippingFee);
    const state = statesPool[i % statesPool.length];
    const isJk = state.includes('Jammu');

    const computed = calculateOrderInvoice(
      {
        orderId: `KS-STRESS-${i}`,
        createdAt: '2026-12-10T10:00:00Z',
        status: 'confirmed',
        paymentStatus: 'paid',
        email: `buyer${i}@example.com`,
        items: [
          {
            title: 'Velvet Co-ord Set — Test',
            variant: 'Maroon / L',
            sku: `SKU-A-${i}`,
            unitPrice: unit1,
            quantity: qty1,
            lineTotal: unit1 * qty1,
            costPrice: 95000,
          },
          {
            title: 'Winter Knit Cardigan — Test',
            variant: 'Ivory / 16Y',
            sku: `SKU-B-${i}`,
            unitPrice: unit2,
            quantity: qty2,
            lineTotal: unit2 * qty2,
            costPrice: 55000,
          },
        ],
        shippingAddress: {
          name: 'Test Buyer',
          phone: '9999999999',
          line1: '123 Market Road',
          city: 'City',
          state,
          pincode: '190001',
          country: 'India',
        },
        pricing: { subtotal: sub, shippingFee, discountAmount: discount, total },
        invoice: { invoiceNumber: `KS/26-27/${String(i + 1).padStart(4, '0')}`, financialYear: '2026-27' },
      },
      new Map()
    );

    assert.strictEqual(computed.grandTotal, total, `Order ${i}: grandTotal must equal order.pricing.total`);
    assert.strictEqual(
      computed.taxableValue + computed.totalTaxAmount,
      computed.grandTotal,
      `Order ${i}: taxable + tax must equal grandTotal`
    );
    assert.strictEqual(
      computed.cgstAmount + computed.sgstAmount + computed.igstAmount,
      computed.totalTaxAmount
    );
    if (isJk) {
      assert.strictEqual(computed.supplyType, 'intra_state');
      assert.strictEqual(computed.igstAmount, 0);
      assert.ok(Math.abs(computed.cgstAmount - computed.sgstAmount) <= 1);
    } else {
      assert.strictEqual(computed.supplyType, 'inter_state');
      assert.strictEqual(computed.cgstAmount, 0);
      assert.strictEqual(computed.sgstAmount, 0);
      assert.strictEqual(computed.igstAmount, computed.totalTaxAmount);
    }
    for (const l of computed.lines) {
      assert.strictEqual(l.taxableValue + l.cgstAmount + l.sgstAmount + l.igstAmount, l.netInclusive);
    }
    testOrders.push(computed);
  }
  console.log('  [PASS] 100/100 stress-test invoices satisfy exact integer accounting invariants (0 paise drift)');

  // ── 5. Refunds / Credit Notes & GSTR-3B Rule 88A Cross-Utilization ─
  console.log('\n5. Testing Credit Notes, ITC Cross-Utilization & ITR P&L Anti-Double-Count:');
  const fullRefundOrder = calculateOrderInvoice(
    {
      orderId: 'KS-REFUND-1',
      createdAt: '2026-12-11T10:00:00Z',
      status: 'refunded',
      paymentStatus: 'refunded',
      email: 'refund@example.com',
      items: [
        {
          title: 'Kashmir Velvet Suit',
          sku: 'KS-V1',
          unitPrice: 199900,
          quantity: 1,
          lineTotal: 199900,
          costPrice: 95000,
        },
      ],
      shippingAddress: { state: 'Jammu and Kashmir', pincode: '190001' },
      pricing: { subtotal: 199900, shippingFee: 0, discountAmount: 0, total: 199900 },
      cancellation: { refundAmount: 199900 },
      invoice: { invoiceNumber: 'KS/26-27/0500', creditNoteNumber: 'CN/26-27/0001' },
    },
    new Map()
  );
  assert.strictEqual(fullRefundOrder.netTaxableValue, 0);
  assert.strictEqual(fullRefundOrder.netTotalTaxAmount, 0);
  assert.strictEqual(fullRefundOrder.netCogs, 0);
  assert.strictEqual(fullRefundOrder.grossProfit, 0);

  // Rule 88A: IGST ITC sets off IGST first, then CGST/SGST; CGST credit never offsets SGST
  const setoff = computeNetGstPayableAfterItc(
    { igst: 50000, cgst: 40000, sgst: 40000 },
    { igst: 90000, cgst: 20000, sgst: 10000 }
  );
  // 90k IGST ITC clears 50k IGST output -> 40k left clears 40k CGST output -> CGST payable 0, SGST payable 40k - 10k = 30k
  assert.strictEqual(setoff.igstPayable, 0);
  assert.strictEqual(setoff.cgstPayable, 0);
  assert.strictEqual(setoff.sgstPayable, 30000);

  // Anti-double-counting: Inventory Purchase provides ITC (10000p) without subtracting base (200000p) from operatingExpensesForPnl
  const periodReport = aggregateAccountingPeriod(
    [testOrders[0], fullRefundOrder],
    [
      {
        date: '2026-12-05T10:00:00Z',
        category: 'inventory_purchase',
        description: 'Supplier Lot',
        baseAmount: 200000,
        gstRate: 5,
        cgstAmount: 5000,
        sgstAmount: 5000,
        igstAmount: 0,
        totalAmount: 210000,
        itcEligible: true,
      },
      {
        date: '2026-12-06T10:00:00Z',
        category: 'packaging',
        description: 'Cartons with GST invoice',
        baseAmount: 10000,
        gstRate: 18,
        cgstAmount: 900,
        sgstAmount: 900,
        igstAmount: 0,
        totalAmount: 11800,
        itcEligible: true,
      },
      {
        date: '2026-12-07T10:00:00Z',
        category: 'shipping_logistics',
        description: 'Local auto delivery (unregistered)',
        baseAmount: 5000,
        gstRate: 0,
        cgstAmount: 0,
        sgstAmount: 0,
        igstAmount: 0,
        totalAmount: 5000,
        itcEligible: false,
      },
    ]
  );

  assert.strictEqual(periodReport.invariants.passed, true, 'Aggregated period invariants must pass');
  assert.strictEqual(periodReport.summary.operatingExpensesForPnl, 15000); // 10000 ex-GST packaging + 5000 local transport (inventory_purchase NOT double counted!)
  assert.strictEqual(periodReport.summary.totalEligibleItc, 11800); // 10000 inventory ITC + 1800 packaging ITC
  assert.strictEqual(periodReport.summary.inventoryPurchasesBase, 200000);
  console.log('  [PASS] Credit notes, Rule 88A ITC cross-utilization, and P&L anti-double-count verified');

  // ── 6. Words, PDF Tax Invoice & Excel Export Binary Verification ─
  console.log('\n6. Verifying PDF Invoice (SALIK Signatory) & Multi-Sheet Excel (.xlsx) Export:');
  assert.strictEqual(numberToIndianWords(199900), 'INR One Thousand Nine Hundred Ninety Nine Only');

  const pdfBytes = await generateInvoicePdfBuffer(testOrders[0], {
    orderId: 'KS-STRESS-0',
    createdAt: '2026-12-10T10:00:00Z',
    status: 'confirmed',
    paymentStatus: 'paid',
    email: 'buyer0@example.com',
    items: [
      {
        title: 'Velvet Co-ord Set — Test ₹1,999',
        variant: 'Maroon / L',
        sku: 'SKU-A-0',
        unitPrice: 77700,
        quantity: 1,
        lineTotal: 77700,
      },
    ],
    shippingAddress: {
      name: 'Aarav — Buyer',
      phone: '9999999999',
      line1: '12 Residency Road',
      city: 'Srinagar',
      state: 'Jammu & Kashmir',
      pincode: '190001',
      country: 'India',
    },
    pricing: { subtotal: 77700, shippingFee: 0, discountAmount: 0, total: 77700 },
  });
  const pdfHeader = Buffer.from(pdfBytes.slice(0, 8)).toString('ascii');
  assert.ok(pdfHeader.startsWith('%PDF-1.'), `Expected %PDF-1. header, got ${pdfHeader}`);
  assert.ok(pdfBytes.byteLength > 2000, 'PDF byte length must be substantial');

  const xlsxBuf = await generateAccountingExcelBuffer({
    exportType: 'full',
    periodLabel: 'FY 2026-27',
    report: periodReport,
    invoices: [testOrders[0], fullRefundOrder],
    expenses: [],
    inventoryValuation: [
      {
        sku: 'TEST-SKU-1',
        productTitle: 'Test Velvet Set',
        variantLabel: 'Maroon / M',
        availableQty: 10,
        reservedQty: 0,
        onHandQty: 10,
        unitCostPrice: 95000,
        totalCostValue: 950000,
      },
    ],
  });

  const reloadWb = new ExcelJS.Workbook();
  await reloadWb.xlsx.load(xlsxBuf as any);
  const sheetNames = reloadWb.worksheets.map((w) => w.name);
  assert.deepStrictEqual(sheetNames, [
    'Executive P&L & Summary',
    'Order Sales Register',
    'GSTR-1 B2CS',
    'GSTR-1 HSN Summary',
    'GSTR-3B Summary',
    'Credit Notes & Refunds',
    'Expenses & ITC Ledger',
    'Closing Stock Valuation',
  ]);
  console.log(`  [PASS] Valid PDF generated (${pdfBytes.byteLength} bytes) & 8-sheet Excel workbook verified`);

  // ── 7. Live MongoDB Invoice Lifecycle (Paid-Only + Concurrency/Idempotency) ─
  console.log('\n7. Testing Live DB Invoice Lifecycle (Paid-Only + Concurrent Issue + Cleanup):');
  const { connectDB } = await import('../src/lib/db');
  const OrderMod = await import('../src/models/Order');
  const Order = (OrderMod.default as any).default || OrderMod.default;
  const SettingMod = await import('../src/models/Setting');
  const Setting = (SettingMod.default as any).default || SettingMod.default;
  const { issueInvoiceForOrder, generateOrderInvoicePdf } = await import('../src/services/invoice.service');
  const mongoose = await import('mongoose');

  await connectDB();

  const tempFyKey = 'invoice_seq_2026-27';
  const prevCounter = await Setting.findOne({ key: tempFyKey }).lean();

  const testOrderId = `KS-QA-INV-${Date.now()}`;
  const created = await Order.create({
    orderId: testOrderId,
    email: 'qa-invoice@example.com',
    items: [
      {
        productId: new mongoose.Types.ObjectId(),
        variantId: new mongoose.Types.ObjectId(),
        title: 'QA Velvet Suit',
        variant: 'Maroon / M',
        sku: 'KS-QA-01',
        image: '/uploads/winter-collection/ks-velvet-587-maroon.jpg',
        unitPrice: 199900,
        quantity: 1,
        lineTotal: 199900,
      },
    ],
    shippingAddress: {
      name: 'QA Customer',
      phone: '9999999999',
      line1: 'Lal Chowk',
      city: 'Srinagar',
      state: 'Jammu & Kashmir',
      pincode: '190001',
      country: 'India',
    },
    billingAddress: {
      name: 'QA Customer',
      phone: '9999999999',
      line1: 'Lal Chowk',
      city: 'Srinagar',
      state: 'Jammu & Kashmir',
      pincode: '190001',
      country: 'India',
    },
    pricing: { subtotal: 199900, shippingFee: 0, taxAmount: 0, discountAmount: 0, total: 199900 },
    status: 'pending',
    paymentStatus: 'unpaid',
    timeline: [{ status: 'pending', comment: 'QA test', createdAt: new Date() }],
  });

  let unpaidRejected = false;
  try {
    await issueInvoiceForOrder(testOrderId);
  } catch (err: any) {
    unpaidRejected = err.statusCode === 400;
  }
  assert.strictEqual(unpaidRejected, true, 'Unpaid order MUST be rejected for GST Tax Invoice generation');

  await Order.findByIdAndUpdate(created._id, { $set: { paymentStatus: 'paid', status: 'confirmed' } });

  // Concurrent issue attempt on same paid order
  const [resA, resB] = await Promise.all([
    issueInvoiceForOrder(testOrderId),
    issueInvoiceForOrder(testOrderId),
  ]);
  assert.strictEqual(
    resA.computed.invoiceNumber,
    resB.computed.invoiceNumber,
    'Concurrent calls must assign identical invoice number idempotently'
  );
  assert.ok(resA.computed.invoiceNumber.startsWith('KS/26-27/'));
  assert.strictEqual(resA.computed.supplyType, 'intra_state');
  assert.strictEqual(resA.computed.sellerGstin, '01PVMPS4360B1ZG');

  const pdfOut = await generateOrderInvoicePdf(testOrderId);
  assert.strictEqual(pdfOut.invoiceNumber, resA.computed.invoiceNumber);
  assert.ok(pdfOut.pdfBytes.byteLength > 2000);

  // ── 8. Cash on Delivery (+Rs. 49 COD Fee) Tax & Payment Collection ─
  console.log('\n8. Testing Cash on Delivery (+Rs. 49 COD Fee) Accounting & Collection:');
  const { markCodOrderPaid } = await import('../src/services/order.service');
  const codTestOrderId = `KS-QA-COD-${Date.now()}`;
  const codOrder = await Order.create({
    orderId: codTestOrderId,
    email: 'qa-cod@example.com',
    items: [
      {
        productId: new mongoose.Types.ObjectId(),
        variantId: new mongoose.Types.ObjectId(),
        title: 'QA Velvet Suit COD',
        variant: 'Emerald / L',
        sku: 'KS-QA-COD-01',
        image: '/uploads/winter-collection/ks-velvet-552-olive-green.jpg',
        unitPrice: 199900,
        quantity: 1,
        lineTotal: 199900,
      },
    ],
    shippingAddress: {
      name: 'QA COD Buyer',
      phone: '9999999999',
      line1: 'Residency Road',
      city: 'Srinagar',
      state: 'Jammu and Kashmir',
      pincode: '190001',
      country: 'India',
    },
    billingAddress: {
      name: 'QA COD Buyer',
      phone: '9999999999',
      line1: 'Residency Road',
      city: 'Srinagar',
      state: 'Jammu and Kashmir',
      pincode: '190001',
      country: 'India',
    },
    pricing: { subtotal: 199900, shippingFee: 0, codFee: 4900, taxAmount: 0, discountAmount: 0, total: 204800 },
    status: 'confirmed',
    paymentStatus: 'unpaid',
    paymentMethod: 'cod',
    timeline: [{ status: 'confirmed', comment: 'COD test order', createdAt: new Date() }],
  });

  const paidCodOrder = await markCodOrderPaid(codTestOrderId);
  assert.strictEqual(paidCodOrder?.paymentStatus, 'paid');
  assert.ok(paidCodOrder?.invoice?.invoiceNumber, 'COD cash collection must generate sequential GST Tax Invoice');

  const codInvoice = calculateOrderInvoice(paidCodOrder as any, new Map());
  assert.strictEqual(codInvoice.grandTotal, 204800);
  assert.strictEqual(codInvoice.taxableValue + codInvoice.totalTaxAmount, 204800);
  assert.ok(codInvoice.lines.some((l) => l.sku === 'SAC-9965-COD' && l.netInclusive === 4900));

  // Restore counter & clean up QA orders cleanly
  await Order.findByIdAndDelete(created._id);
  await Order.findByIdAndDelete(codOrder._id);
  if (prevCounter) {
    await Setting.findOneAndUpdate({ key: tempFyKey }, { $set: { value: prevCounter.value } });
  } else {
    await Setting.deleteOne({ key: tempFyKey });
  }

  console.log(`  [PASS] Paid-only guard, concurrent invoice (${resA.computed.invoiceNumber}), COD (+Rs. 49) & cleanup passed`);
  console.log('\n================================================================');
  console.log('  ALL GST, INVOICING & ITR ACCOUNTING TESTS: 100% PASSED');
  console.log('================================================================\n');
  process.exit(0);
}

runAccountingAndGstRegression().catch((err) => {
  console.error('ACCOUNTING TEST FAILED:', err);
  process.exit(1);
});
