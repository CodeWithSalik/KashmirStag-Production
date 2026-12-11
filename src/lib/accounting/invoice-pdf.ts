import { PDFDocument, PDFPage, StandardFonts, rgb, PDFFont } from 'pdf-lib';
import { BUSINESS_LEGAL_INFO } from '@/config/constants';
import { ComputedOrderInvoice, OrderInputForTax, numberToIndianWords } from './tax-engine';

function toWinAnsiSafe(text: unknown): string {
  const str = String(text ?? '');
  return str
    .replace(/₹/g, 'Rs. ')
    .replace(/[—–]/g, '-')
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/•/g, '|')
    .replace(/[^\x20-\x7E\xA0-\xFF]/g, '');
}

function formatInr(paise: number): string {
  const rupees = paise / 100;
  return rupees.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function formatDateIst(dateInput: Date | string): string {
  return new Date(dateInput).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Kolkata',
  });
}

function wrapText(text: string, maxChars: number): string[] {
  const safe = toWinAnsiSafe(text).trim();
  if (!safe) return [''];
  const words = safe.split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const w of words) {
    if (!current) {
      current = w;
    } else if (`${current} ${w}`.length <= maxChars) {
      current = `${current} ${w}`;
    } else {
      lines.push(current);
      current = w;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export async function generateInvoicePdfBuffer(
  invoice: ComputedOrderInvoice,
  order: OrderInputForTax,
  options?: { paymentId?: string }
): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create();
  pdfDoc.setTitle(`Tax Invoice ${invoice.invoiceNumber}`);
  pdfDoc.setAuthor(BUSINESS_LEGAL_INFO.tradeName);
  pdfDoc.setSubject(`GST Tax Invoice for Order #${invoice.orderId}`);

  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const fontSignature = await pdfDoc.embedFont(StandardFonts.TimesRomanBoldItalic);

  const pageWidth = 595.28; // A4 width in pt
  const pageHeight = 841.89; // A4 height in pt
  const margin = 36;
  const contentWidth = pageWidth - margin * 2; // 523.28 pt

  const colors = {
    ink: rgb(0.11, 0.12, 0.14),
    muted: rgb(0.38, 0.4, 0.44),
    border: rgb(0.84, 0.85, 0.88),
    headerBg: rgb(0.12, 0.14, 0.18),
    tintBg: rgb(0.97, 0.97, 0.98),
    accent: rgb(0.55, 0.36, 0.08),
    white: rgb(1, 1, 1),
  };

  let page: PDFPage = pdfDoc.addPage([pageWidth, pageHeight]);
  let y = pageHeight - margin;

  const drawText = (
    text: string,
    x: number,
    yPos: number,
    opts?: { size?: number; font?: PDFFont; color?: ReturnType<typeof rgb>; alignRightWidth?: number }
  ) => {
    const size = opts?.size ?? 9;
    const font = opts?.font ?? fontRegular;
    const color = opts?.color ?? colors.ink;
    const safe = toWinAnsiSafe(text);
    let drawX = x;
    if (opts?.alignRightWidth !== undefined) {
      const w = font.widthOfTextAtSize(safe, size);
      drawX = x + opts.alignRightWidth - w;
    }
    page.drawText(safe, { x: drawX, y: yPos, size, font, color });
  };

  // ── Top Banner ─────────────────────────────────────────────────
  page.drawRectangle({
    x: margin,
    y: y - 58,
    width: contentWidth,
    height: 58,
    color: colors.headerBg,
  });

  drawText('KASHMIRSTAG', margin + 14, y - 24, { size: 17, font: fontBold, color: colors.white });
  drawText(
    `${BUSINESS_LEGAL_INFO.addressLine1}, ${BUSINESS_LEGAL_INFO.addressLine2}`,
    margin + 14,
    y - 38,
    { size: 8, color: rgb(0.82, 0.84, 0.87) }
  );
  drawText(
    `GSTIN: ${BUSINESS_LEGAL_INFO.gstin}   |   Email: ${BUSINESS_LEGAL_INFO.email}`,
    margin + 14,
    y - 50,
    { size: 8, font: fontBold, color: rgb(0.95, 0.84, 0.56) }
  );

  drawText('TAX INVOICE', margin + contentWidth - 134, y - 25, {
    size: 14,
    font: fontBold,
    color: colors.white,
    alignRightWidth: 120,
  });
  drawText('Original for Recipient', margin + contentWidth - 134, y - 40, {
    size: 8,
    color: rgb(0.82, 0.84, 0.87),
    alignRightWidth: 120,
  });

  y -= 72;

  // ── Invoice Metadata Grid ──────────────────────────────────────
  page.drawRectangle({
    x: margin,
    y: y - 56,
    width: contentWidth,
    height: 56,
    color: colors.tintBg,
    borderColor: colors.border,
    borderWidth: 0.75,
  });

  const col1 = margin + 10;
  const col2 = margin + 185;
  const col3 = margin + 355;

  drawText('INVOICE NO.', col1, y - 15, { size: 7, font: fontBold, color: colors.muted });
  drawText(invoice.invoiceNumber, col1, y - 27, { size: 9.5, font: fontBold });
  drawText(`FY ${invoice.financialYear}`, col1, y - 40, { size: 8, color: colors.muted });

  drawText('ORDER & PAYMENT', col2, y - 15, { size: 7, font: fontBold, color: colors.muted });
  drawText(`Order #${invoice.orderId}`, col2, y - 27, { size: 9, font: fontBold });
  drawText(
    options?.paymentId
      ? `Payment: PAID (${options.paymentId})`
      : `Payment Status: ${invoice.paymentStatus.toUpperCase()}`,
    col2,
    y - 40,
    { size: 8, color: colors.muted }
  );

  drawText('INVOICE DATE & SUPPLY', col3, y - 15, { size: 7, font: fontBold, color: colors.muted });
  drawText(`Issued: ${formatDateIst(invoice.issuedAt)}`, col3, y - 27, { size: 9, font: fontBold });
  drawText(
    `PoS: ${invoice.placeOfSupply} (${invoice.placeOfSupplyCode}) | ${
      invoice.supplyType === 'intra_state' ? 'Intra-State' : 'Inter-State'
    }`,
    col3,
    y - 40,
    { size: 8, color: colors.muted }
  );

  y -= 68;

  // ── Billed To / Shipped To ─────────────────────────────────────
  const addrBoxHeight = 82;
  const halfWidth = (contentWidth - 10) / 2;

  page.drawRectangle({
    x: margin,
    y: y - addrBoxHeight,
    width: halfWidth,
    height: addrBoxHeight,
    borderColor: colors.border,
    borderWidth: 0.75,
  });
  page.drawRectangle({
    x: margin + halfWidth + 10,
    y: y - addrBoxHeight,
    width: halfWidth,
    height: addrBoxHeight,
    borderColor: colors.border,
    borderWidth: 0.75,
  });

  const bill = order.billingAddress || order.shippingAddress;
  const ship = order.shippingAddress;

  drawText('BILLED TO', margin + 10, y - 14, { size: 7.5, font: fontBold, color: colors.muted });
  drawText(bill?.name || invoice.customerName, margin + 10, y - 27, { size: 9.5, font: fontBold });
  const billAddr = [bill?.line1, bill?.line2].filter(Boolean).join(', ');
  const billWrap = wrapText(billAddr, 42).slice(0, 2);
  billWrap.forEach((line, idx) => drawText(line, margin + 10, y - 39 - idx * 11, { size: 8, color: colors.muted }));
  drawText(
    `${bill?.city || ''}, ${invoice.placeOfSupply} - ${bill?.pincode || ''}`,
    margin + 10,
    y - 62,
    { size: 8, color: colors.muted }
  );
  drawText(`Phone: ${bill?.phone || invoice.customerPhone} | ${invoice.customerEmail}`, margin + 10, y - 74, {
    size: 7.5,
    color: colors.muted,
  });

  const rightX = margin + halfWidth + 20;
  drawText('SHIPPED TO', rightX, y - 14, { size: 7.5, font: fontBold, color: colors.muted });
  drawText(ship?.name || invoice.customerName, rightX, y - 27, { size: 9.5, font: fontBold });
  const shipAddr = [ship?.line1, ship?.line2].filter(Boolean).join(', ');
  const shipWrap = wrapText(shipAddr, 42).slice(0, 2);
  shipWrap.forEach((line, idx) => drawText(line, rightX, y - 39 - idx * 11, { size: 8, color: colors.muted }));
  drawText(
    `${ship?.city || ''}, ${ship?.state || invoice.placeOfSupply} - ${ship?.pincode || ''}`,
    rightX,
    y - 62,
    { size: 8, color: colors.muted }
  );
  drawText(`Country: ${ship?.country || 'India'}`, rightX, y - 74, { size: 7.5, color: colors.muted });

  y -= addrBoxHeight + 14;

  // ── Line Items Table Header ────────────────────────────────────
  // Columns total = 523.28 pt
  const cols = [
    { label: '#', x: margin, w: 18, right: false },
    { label: 'ITEM & SKU', x: margin + 18, w: 158, right: false },
    { label: 'HSN', x: margin + 176, w: 34, right: false },
    { label: 'QTY', x: margin + 210, w: 24, right: true },
    { label: 'GROSS', x: margin + 234, w: 46, right: true },
    { label: 'DISC.', x: margin + 280, w: 40, right: true },
    { label: 'TAXABLE', x: margin + 320, w: 50, right: true },
    { label: 'GST', x: margin + 370, w: 28, right: true },
    { label: 'CGST', x: margin + 398, w: 38, right: true },
    { label: 'SGST', x: margin + 436, w: 38, right: true },
    { label: 'IGST', x: margin + 474, w: 49, right: true },
  ];

  const drawTableHeader = () => {
    page.drawRectangle({
      x: margin,
      y: y - 20,
      width: contentWidth,
      height: 20,
      color: colors.headerBg,
    });
    for (const c of cols) {
      drawText(c.label, c.x + 3, y - 13, {
        size: 7,
        font: fontBold,
        color: colors.white,
        alignRightWidth: c.right ? c.w - 6 : undefined,
      });
    }
    y -= 20;
  };

  drawTableHeader();

  invoice.lines.forEach((line, idx) => {
    const titleLines = wrapText(
      line.isShipping ? line.title : `${line.title} (${line.variant})`,
      30
    ).slice(0, 2);
    const rowHeight = titleLines.length > 1 ? 30 : 22;

    if (y - rowHeight < 185) {
      page = pdfDoc.addPage([pageWidth, pageHeight]);
      y = pageHeight - margin;
      drawTableHeader();
    }

    if (idx % 2 === 1) {
      page.drawRectangle({
        x: margin,
        y: y - rowHeight,
        width: contentWidth,
        height: rowHeight,
        color: colors.tintBg,
      });
    }
    page.drawLine({
      start: { x: margin, y: y - rowHeight },
      end: { x: margin + contentWidth, y: y - rowHeight },
      thickness: 0.5,
      color: colors.border,
    });

    const topTextY = y - 10;
    drawText(String(idx + 1), cols[0].x + 3, topTextY, { size: 7.5 });
    titleLines.forEach((tl, ti) => {
      drawText(tl, cols[1].x + 3, topTextY - ti * 9, { size: 7.5, font: ti === 0 ? fontBold : fontRegular });
    });
    drawText(line.hsn, cols[2].x + 3, topTextY, { size: 7.5, color: colors.muted });
    drawText(String(line.quantity), cols[3].x + 3, topTextY, { size: 7.5, alignRightWidth: cols[3].w - 6 });
    drawText(formatInr(line.grossInclusive), cols[4].x + 3, topTextY, { size: 7.5, alignRightWidth: cols[4].w - 6 });
    drawText(line.discountAllocated > 0 ? formatInr(line.discountAllocated) : '-', cols[5].x + 3, topTextY, {
      size: 7.5,
      color: colors.muted,
      alignRightWidth: cols[5].w - 6,
    });
    drawText(formatInr(line.taxableValue), cols[6].x + 3, topTextY, {
      size: 7.5,
      font: fontBold,
      alignRightWidth: cols[6].w - 6,
    });
    drawText(`${line.gstRate}%`, cols[7].x + 3, topTextY, { size: 7.5, alignRightWidth: cols[7].w - 6 });
    drawText(line.cgstAmount > 0 ? formatInr(line.cgstAmount) : '-', cols[8].x + 3, topTextY, {
      size: 7.5,
      alignRightWidth: cols[8].w - 6,
    });
    drawText(line.sgstAmount > 0 ? formatInr(line.sgstAmount) : '-', cols[9].x + 3, topTextY, {
      size: 7.5,
      alignRightWidth: cols[9].w - 6,
    });
    drawText(line.igstAmount > 0 ? formatInr(line.igstAmount) : '-', cols[10].x + 3, topTextY, {
      size: 7.5,
      alignRightWidth: cols[10].w - 6,
    });

    y -= rowHeight;
  });

  if (y < 210) {
    page = pdfDoc.addPage([pageWidth, pageHeight]);
    y = pageHeight - margin;
  }

  y -= 14;

  // ── Totals + Words Section ─────────────────────────────────────
  const leftSummaryWidth = 285;
  const rightSummaryX = margin + leftSummaryWidth + 14;
  const rightSummaryWidth = contentWidth - leftSummaryWidth - 14;

  // Amount in words + HSN summary left side
  page.drawRectangle({
    x: margin,
    y: y - 92,
    width: leftSummaryWidth,
    height: 92,
    borderColor: colors.border,
    borderWidth: 0.75,
    color: colors.tintBg,
  });
  drawText('INVOICE AMOUNT IN WORDS', margin + 10, y - 14, { size: 7, font: fontBold, color: colors.muted });
  const wordLines = wrapText(numberToIndianWords(invoice.grandTotal), 46).slice(0, 2);
  wordLines.forEach((wl, wi) => drawText(wl, margin + 10, y - 27 - wi * 11, { size: 8.5, font: fontBold }));

  drawText('HSN TAX SUMMARY', margin + 10, y - 55, { size: 7, font: fontBold, color: colors.muted });
  invoice.hsnSummary.slice(0, 3).forEach((hb, hi) => {
    drawText(
      `HSN ${hb.hsn} (${hb.taxRate}%): Taxable Rs. ${formatInr(hb.taxableValue)} | Tax Rs. ${formatInr(hb.totalTaxAmount)}`,
      margin + 10,
      y - 67 - hi * 10,
      { size: 7.2, color: colors.ink }
    );
  });

  // Tax & Grand Total right side
  page.drawRectangle({
    x: rightSummaryX,
    y: y - 92,
    width: rightSummaryWidth,
    height: 92,
    borderColor: colors.border,
    borderWidth: 0.75,
  });

  const sumRows = [
    ['Taxable Value (Ex-GST)', `Rs. ${formatInr(invoice.taxableValue)}`],
    ['CGST Output', `Rs. ${formatInr(invoice.cgstAmount)}`],
    ['SGST Output', `Rs. ${formatInr(invoice.sgstAmount)}`],
    ['IGST Output', `Rs. ${formatInr(invoice.igstAmount)}`],
  ];
  sumRows.forEach(([label, val], sIdx) => {
    const sy = y - 14 - sIdx * 13;
    drawText(label, rightSummaryX + 10, sy, { size: 8, color: colors.muted });
    drawText(val, rightSummaryX + 10, sy, {
      size: 8,
      font: fontBold,
      alignRightWidth: rightSummaryWidth - 20,
    });
  });

  page.drawRectangle({
    x: rightSummaryX,
    y: y - 92,
    width: rightSummaryWidth,
    height: 24,
    color: colors.headerBg,
  });
  drawText('GRAND TOTAL', rightSummaryX + 10, y - 83, { size: 9, font: fontBold, color: colors.white });
  drawText(`Rs. ${formatInr(invoice.grandTotal)}`, rightSummaryX + 10, y - 83, {
    size: 10,
    font: fontBold,
    color: colors.white,
    alignRightWidth: rightSummaryWidth - 20,
  });

  y -= 112;

  // ── Credit Note notice if refunded ─────────────────────────────
  if (invoice.isRefunded) {
    page.drawRectangle({
      x: margin,
      y: y - 28,
      width: contentWidth,
      height: 28,
      color: rgb(0.99, 0.94, 0.94),
      borderColor: rgb(0.86, 0.55, 0.55),
      borderWidth: 0.75,
    });
    drawText(
      `REFUND / CREDIT NOTE ${invoice.creditNoteNumber || ''}: Rs. ${formatInr(invoice.refundAmount)} refunded (Net Payable Turnover: Rs. ${formatInr(invoice.netRevenueInclusive)}).`,
      margin + 10,
      y - 17,
      { size: 8, font: fontBold, color: rgb(0.65, 0.14, 0.14) }
    );
    y -= 38;
  }

  // ── Declaration & Authorised Signatory Block ───────────────────
  const footerBoxY = Math.min(y - 84, margin + 12);
  page.drawRectangle({
    x: margin,
    y: footerBoxY,
    width: contentWidth,
    height: 82,
    borderColor: colors.border,
    borderWidth: 0.75,
  });

  drawText('DECLARATION', margin + 10, footerBoxY + 66, { size: 7, font: fontBold, color: colors.muted });
  drawText(
    'We declare that this invoice shows the actual price of the goods described and that all particulars are true and correct.',
    margin + 10,
    footerBoxY + 53,
    { size: 7.5, color: colors.muted }
  );
  drawText('Prices are inclusive of applicable GST under Indian GST apparel valuation rules.', margin + 10, footerBoxY + 42, {
    size: 7.5,
    color: colors.muted,
  });
  drawText('This is a computer-generated GST tax invoice.', margin + 10, footerBoxY + 14, {
    size: 7,
    color: colors.muted,
  });

  const sigBoxX = margin + contentWidth - 185;
  drawText(`For ${BUSINESS_LEGAL_INFO.tradeName}`, sigBoxX, footerBoxY + 66, {
    size: 8,
    font: fontBold,
    alignRightWidth: 175,
  });
  // Signature text: strictly "SALIK" per authorised signatory specification
  drawText(BUSINESS_LEGAL_INFO.signatureText, sigBoxX, footerBoxY + 38, {
    size: 19,
    font: fontSignature,
    color: colors.ink,
    alignRightWidth: 175,
  });
  page.drawLine({
    start: { x: sigBoxX + 45, y: footerBoxY + 31 },
    end: { x: sigBoxX + 175, y: footerBoxY + 31 },
    thickness: 0.7,
    color: colors.muted,
  });
  drawText(BUSINESS_LEGAL_INFO.authorisedSignatory, sigBoxX, footerBoxY + 20, {
    size: 8.5,
    font: fontBold,
    alignRightWidth: 175,
  });
  drawText('Authorised Signatory', sigBoxX, footerBoxY + 9, {
    size: 7.5,
    color: colors.muted,
    alignRightWidth: 175,
  });

  return pdfDoc.save();
}
