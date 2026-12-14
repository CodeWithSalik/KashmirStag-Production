import { PDFDocument, PDFPage, StandardFonts, rgb, PDFFont } from 'pdf-lib';
import { BUSINESS_LEGAL_INFO } from '@/config/constants';
import { ComputedOrderInvoice, OrderInputForTax, numberToIndianWords } from './tax-engine';
import { SALIK_SIGNATURE_PNG_BASE64 } from './signature-asset';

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

function formatDateSlashIst(dateInput: Date | string): string {
  return new Date(dateInput).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: '2-digit',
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

function drawBrandEmblem(page: PDFPage, centerX: number, topY: number) {
  const boxSize = 40;
  const x = centerX - boxSize / 2;
  const y = topY - boxSize;

  const emerald = rgb(0.059, 0.239, 0.180); // #0F3D2E
  const gold = rgb(0.776, 0.545, 0.173); // #C68B2C
  const ivory = rgb(0.98, 0.976, 0.965); // #FAF9F6

  page.drawRectangle({
    x,
    y,
    width: boxSize,
    height: boxSize,
    color: emerald,
    borderColor: gold,
    borderWidth: 1.5,
  });

  // Scale favicon SVG paths (64x64 viewBox) crisply inside the 40x40 badge
  const scale = 0.625;
  const antlersPath =
    'M32 50V33M32 34C25.5 34 21 29.5 19.5 23.5C18.5 19.5 16.5 16.5 13 14.5M19.5 23.5C17 22 14.5 22 12 23M22.5 28.5C21.5 25 22 21 24.5 17.5M32 34C38.5 34 43 29.5 44.5 23.5C45.5 19.5 47.5 16.5 51 14.5M44.5 23.5C47 22 49.5 22 52 23M41.5 28.5C42.5 25 42 21 39.5 17.5';
  const diamondPath = 'M27.5 36.5L32 42.5L36.5 36.5L32 32.5L27.5 36.5Z';

  page.drawSvgPath(antlersPath, {
    x,
    y: topY,
    scale,
    borderColor: gold,
    borderWidth: 2,
  });
  page.drawSvgPath(diamondPath, {
    x,
    y: topY,
    scale,
    color: ivory,
  });
  page.drawCircle({
    x: centerX,
    y: topY - 14 * scale,
    size: 1.4,
    color: gold,
  });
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
  const signatureImage = await pdfDoc.embedPng(Buffer.from(SALIK_SIGNATURE_PNG_BASE64, 'base64'));

  const pageWidth = 595.28; // A4 width
  const pageHeight = 841.89; // A4 height
  const margin = 34;
  const contentWidth = pageWidth - margin * 2; // 527.28 pt

  const colors = {
    emerald: rgb(0.059, 0.239, 0.180),
    gold: rgb(0.776, 0.545, 0.173),
    ink: rgb(0.11, 0.12, 0.14),
    muted: rgb(0.37, 0.39, 0.43),
    lightMuted: rgb(0.55, 0.57, 0.6),
    border: rgb(0.83, 0.85, 0.87),
    tintBg: rgb(0.976, 0.973, 0.96),
    white: rgb(1, 1, 1),
  };

  let page: PDFPage = pdfDoc.addPage([pageWidth, pageHeight]);
  let y = pageHeight - margin;

  const drawText = (
    text: string,
    x: number,
    yPos: number,
    opts?: {
      size?: number;
      font?: PDFFont;
      color?: ReturnType<typeof rgb>;
      alignRightWidth?: number;
      alignCenterWidth?: number;
    }
  ) => {
    const size = opts?.size ?? 8.5;
    const font = opts?.font ?? fontRegular;
    const color = opts?.color ?? colors.ink;
    const safe = toWinAnsiSafe(text);
    let drawX = x;
    if (opts?.alignRightWidth !== undefined) {
      const w = font.widthOfTextAtSize(safe, size);
      drawX = x + opts.alignRightWidth - w;
    } else if (opts?.alignCenterWidth !== undefined) {
      const w = font.widthOfTextAtSize(safe, size);
      drawX = x + (opts.alignCenterWidth - w) / 2;
    }
    page.drawText(safe, { x: drawX, y: yPos, size, font, color });
  };

  // ── 1. Centered Crest + TAX INVOICE Title ──────────────────────
  drawBrandEmblem(page, pageWidth / 2, y);
  y -= 49;

  drawText('KASHMIR STAG', margin, y, {
    size: 9,
    font: fontBold,
    color: colors.emerald,
    alignCenterWidth: contentWidth,
  });
  y -= 19;

  drawText('TAX INVOICE', margin, y, {
    size: 16.5,
    font: fontBold,
    color: colors.ink,
    alignCenterWidth: contentWidth,
  });
  y -= 11;

  drawText('Original for Recipient  |  FY ' + invoice.financialYear, margin, y, {
    size: 7.5,
    color: colors.muted,
    alignCenterWidth: contentWidth,
  });
  y -= 10;

  page.drawLine({
    start: { x: margin, y },
    end: { x: margin + contentWidth, y },
    thickness: 1,
    color: colors.emerald,
  });
  y -= 14;

  // ── 2. 3-Column Reference Metadata Block ───────────────────────
  const col1X = margin;
  const col1W = 166;
  const col2X = margin + 176;
  const col2W = 172;
  const col3X = margin + 358;
  const col3W = contentWidth - 358; // 169.28 pt

  const ship = order.shippingAddress || {};
  const bill = order.billingAddress || ship;
  const lineH = 11;

  // Column 1: SHIPPING ADDRESS
  let y1 = y;
  drawText('SHIPPING ADDRESS:', col1X, y1, { size: 7.5, font: fontBold, color: colors.ink });
  y1 -= 13;
  drawText(ship.name || invoice.customerName, col1X, y1, { size: 8.5, font: fontBold });
  y1 -= lineH;

  const shipLineText = [ship.line1, ship.line2].filter(Boolean).join(', ');
  wrapText(shipLineText || '-', 32)
    .slice(0, 3)
    .forEach((l) => {
      drawText(l, col1X, y1, { size: 8, color: colors.muted });
      y1 -= lineH;
    });

  drawText(`${ship.city || ''}${ship.pincode ? ` - ${ship.pincode}` : ''}`, col1X, y1, {
    size: 8,
    color: colors.muted,
  });
  y1 -= lineH;
  drawText(`${ship.state || invoice.placeOfSupply}, ${ship.country === 'IN' || !ship.country ? 'India' : ship.country}`, col1X, y1, {
    size: 8,
    color: colors.muted,
  });
  y1 -= lineH;
  drawText(`State Code : ${invoice.placeOfSupplyCode}`, col1X, y1, { size: 8, color: colors.ink });
  y1 -= lineH;
  drawText(`Ph: ${ship.phone || invoice.customerPhone || '-'}`, col1X, y1, { size: 8, color: colors.muted });
  y1 -= lineH;
  if (invoice.customerEmail) {
    wrapText(`Email: ${invoice.customerEmail}`, 32)
      .slice(0, 2)
      .forEach((el) => {
        drawText(el, col1X, y1, { size: 7.5, color: colors.muted });
        y1 -= 10;
      });
  }
  const billDifferent =
    bill &&
    ((bill.line1 || '').trim() !== (ship.line1 || '').trim() ||
      (bill.pincode || '').trim() !== (ship.pincode || '').trim());
  if (billDifferent) {
    drawText(`Billing: ${bill.name || ''}, ${bill.city || ''} ${bill.pincode || ''}`, col1X, y1, {
      size: 7.2,
      color: colors.lightMuted,
    });
    y1 -= 10;
  }

  // Column 2: SOLD BY
  let y2 = y;
  drawText('SOLD BY:', col2X, y2, { size: 7.5, font: fontBold, color: colors.ink });
  y2 -= 13;
  drawText(BUSINESS_LEGAL_INFO.tradeName.toUpperCase(), col2X, y2, {
    size: 9,
    font: fontBold,
    color: colors.emerald,
  });
  y2 -= lineH;
  drawText(`Prop.: ${BUSINESS_LEGAL_INFO.legalName}`, col2X, y2, { size: 8, font: fontBold, color: colors.ink });
  y2 -= lineH;
  drawText(BUSINESS_LEGAL_INFO.addressLine1, col2X, y2, { size: 8, color: colors.muted });
  y2 -= lineH;
  drawText(BUSINESS_LEGAL_INFO.addressLine2, col2X, y2, { size: 8, color: colors.muted });
  y2 -= lineH;
  drawText(`State Code : ${BUSINESS_LEGAL_INFO.stateCode}`, col2X, y2, { size: 8, color: colors.ink });
  y2 -= lineH;
  drawText(`Ph: ${BUSINESS_LEGAL_INFO.phone}`, col2X, y2, { size: 8, color: colors.muted });
  y2 -= lineH;
  drawText(`GSTIN No. ${BUSINESS_LEGAL_INFO.gstin}`, col2X, y2, { size: 8, font: fontBold, color: colors.ink });
  y2 -= lineH;
  drawText(`Website: ${BUSINESS_LEGAL_INFO.website}`, col2X, y2, { size: 7.5, color: colors.muted });
  y2 -= lineH;
  drawText(`Email: ${BUSINESS_LEGAL_INFO.email}`, col2X, y2, { size: 7.5, color: colors.muted });
  y2 -= lineH;

  // Column 3: INVOICE DETAILS
  let y3 = y;
  drawText('INVOICE DETAILS:', col3X, y3, { size: 7.5, font: fontBold, color: colors.ink });
  y3 -= 13;

  const paymentMethodLabel =
    order.paymentMethod === 'cod' ? 'COD' : order.paymentMethod === 'razorpay' ? 'Online (Razorpay)' : 'Prepaid';
  const remarkText = order.discount?.couponCode
    ? `Coupon: ${order.discount.couponCode}`
    : options?.paymentId
    ? `Ref: ${options.paymentId}`
    : 'No Remark.';

  const metaRows: [string, string][] = [
    ['INVOICE NO.', invoice.invoiceNumber],
    ['INVOICE DATE', formatDateSlashIst(invoice.issuedAt)],
    ['ORDER NO.', invoice.orderId],
    ['ORDER DATE', formatDateSlashIst(invoice.orderDate)],
    ['CHANNEL', BUSINESS_LEGAL_INFO.tradeName],
    ['PLACE OF SUPPLY', `${invoice.placeOfSupplyCode} (${invoice.supplyType === 'intra_state' ? 'Intra' : 'Inter'})`],
    ['SHIPPED BY', order.fulfillment?.carrier || 'Direct / Pending'],
    ['AWB NO.', order.fulfillment?.trackingNumber || 'Pending'],
    ['PAYMENT', `${paymentMethodLabel} (${invoice.paymentStatus.toUpperCase()})`],
    ['REMARK', remarkText],
  ];

  const labelW = 71;
  metaRows.forEach(([k, v]) => {
    drawText(k, col3X, y3, { size: 7.1, font: fontBold, color: colors.muted });
    drawText(`: ${v}`, col3X + labelW, y3, { size: 7.5, color: colors.ink });
    y3 -= 10.5;
  });

  const blockBottomY = Math.min(y1, y2, y3) - 8;

  // Subtle vertical hairlines separating the 3 blocks (matching reference)
  page.drawLine({
    start: { x: margin + col1W + 5, y: y + 4 },
    end: { x: margin + col1W + 5, y: blockBottomY + 4 },
    thickness: 0.6,
    color: colors.border,
  });
  page.drawLine({
    start: { x: col2X + col2W + 5, y: y + 4 },
    end: { x: col2X + col2W + 5, y: blockBottomY + 4 },
    thickness: 0.6,
    color: colors.border,
  });

  y = blockBottomY - 6;

  // ── 3. Detailed Itemized Table ─────────────────────────────────
  // Width sum = 527.28 pt
  const taxColLabel = invoice.supplyType === 'intra_state' ? 'CGST+SGST' : 'IGST';
  const cols = [
    { label: 'S.NO.', x: margin, w: 24, right: false },
    { label: 'PRODUCT NAME & SKU', x: margin + 24, w: 170, right: false },
    { label: 'HSN', x: margin + 194, w: 34, right: false },
    { label: 'QTY', x: margin + 228, w: 22, right: true },
    { label: 'UNIT PRICE', x: margin + 250, w: 52, right: true },
    { label: 'DISCOUNT', x: margin + 302, w: 47, right: true },
    { label: 'TAXABLE', x: margin + 349, w: 54, right: true },
    { label: `${taxColLabel} (Val | %)`, x: margin + 403, w: 66, right: true },
    { label: 'TOTAL (Incl.)', x: margin + 469, w: 58.28, right: true },
  ];

  const drawTableHeader = () => {
    page.drawLine({
      start: { x: margin, y },
      end: { x: margin + contentWidth, y },
      thickness: 0.9,
      color: colors.emerald,
    });
    page.drawRectangle({
      x: margin,
      y: y - 22,
      width: contentWidth,
      height: 22,
      color: colors.tintBg,
    });
    for (const c of cols) {
      drawText(c.label, c.x + 3, y - 14, {
        size: 6.8,
        font: fontBold,
        color: colors.ink,
        alignRightWidth: c.right ? c.w - 6 : undefined,
      });
    }
    page.drawLine({
      start: { x: margin, y: y - 22 },
      end: { x: margin + contentWidth, y: y - 22 },
      thickness: 0.9,
      color: colors.emerald,
    });
    y -= 24;
  };

  drawTableHeader();

  invoice.lines.forEach((line, idx) => {
    const isFeeRow = Boolean(line.isShipping);
    const titleLines = wrapText(
      isFeeRow ? line.title : `${line.title}${line.variant && line.variant !== 'Default' ? ` (${line.variant})` : ''}`,
      32
    ).slice(0, 2);
    const showSkuLine = !isFeeRow && Boolean(line.sku);
    const rowHeight = (titleLines.length + (showSkuLine ? 1 : 0)) * 10 + 10;

    if (y - rowHeight < 215) {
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

    const topTextY = y - 11;
    drawText(isFeeRow ? '-' : String(idx + 1), cols[0].x + 3, topTextY, { size: 7.5, color: colors.muted });

    titleLines.forEach((tl, ti) => {
      drawText(tl, cols[1].x + 3, topTextY - ti * 10, {
        size: 7.8,
        font: ti === 0 ? fontBold : fontRegular,
        color: colors.ink,
      });
    });
    if (showSkuLine) {
      drawText(`SKU : ${line.sku}`, cols[1].x + 3, topTextY - titleLines.length * 10, {
        size: 6.9,
        color: colors.muted,
      });
    }

    drawText(line.hsn, cols[2].x + 3, topTextY, { size: 7.5, color: colors.muted });
    drawText(String(line.quantity), cols[3].x + 3, topTextY, {
      size: 7.6,
      alignRightWidth: cols[3].w - 6,
    });
    drawText(`Rs. ${formatInr(line.unitPriceInclusive)}`, cols[4].x + 3, topTextY, {
      size: 7.5,
      alignRightWidth: cols[4].w - 6,
    });
    drawText(line.discountAllocated > 0 ? formatInr(line.discountAllocated) : '0.00', cols[5].x + 3, topTextY, {
      size: 7.5,
      color: colors.muted,
      alignRightWidth: cols[5].w - 6,
    });
    drawText(formatInr(line.taxableValue), cols[6].x + 3, topTextY, {
      size: 7.6,
      alignRightWidth: cols[6].w - 6,
    });
    drawText(`${formatInr(line.totalTaxAmount)} | ${line.gstRate}%`, cols[7].x + 3, topTextY, {
      size: 7.3,
      alignRightWidth: cols[7].w - 6,
    });
    drawText(formatInr(line.netInclusive), cols[8].x + 3, topTextY, {
      size: 7.8,
      font: fontBold,
      alignRightWidth: cols[8].w - 6,
    });

    y -= rowHeight;
  });

  if (y < 235) {
    page = pdfDoc.addPage([pageWidth, pageHeight]);
    y = pageHeight - margin;
  }

  // ── 4. Reference-Style NET TOTAL Line & Reverse Charge Note ────
  y -= 4;
  page.drawRectangle({
    x: margin,
    y: y - 24,
    width: contentWidth,
    height: 24,
    color: colors.tintBg,
    borderColor: colors.border,
    borderWidth: 0.75,
  });
  drawText('NET TOTAL (In Value)', margin + 270, y - 15, {
    size: 9.5,
    font: fontBold,
    color: colors.ink,
  });
  drawText(`Rs. ${formatInr(invoice.grandTotal)}`, margin, y - 15, {
    size: 10.5,
    font: fontBold,
    color: colors.emerald,
    alignRightWidth: contentWidth - 8,
  });

  y -= 38;

  // ── 5. Detailed Financial Tally + Amount in Words + HSN Breakdown
  const leftSummaryWidth = 288;
  const rightSummaryX = margin + leftSummaryWidth + 12;
  const rightSummaryWidth = contentWidth - leftSummaryWidth - 12; // 227.28 pt
  const summaryBoxH = 104;

  // Left: Amount in Words + HSN Tax Breakdown
  page.drawRectangle({
    x: margin,
    y: y - summaryBoxH,
    width: leftSummaryWidth,
    height: summaryBoxH,
    borderColor: colors.border,
    borderWidth: 0.75,
    color: colors.tintBg,
  });
  drawText('AMOUNT IN WORDS', margin + 10, y - 13, { size: 7, font: fontBold, color: colors.muted });
  wrapText(numberToIndianWords(invoice.grandTotal), 48)
    .slice(0, 2)
    .forEach((wl, wi) => drawText(wl, margin + 10, y - 24 - wi * 10.5, { size: 8, font: fontBold }));

  drawText('HSN / SAC TAX SUMMARY', margin + 10, y - 50, { size: 7, font: fontBold, color: colors.muted });
  invoice.hsnSummary.slice(0, 4).forEach((hb, hi) => {
    const taxDetail =
      invoice.supplyType === 'intra_state'
        ? `CGST ${formatInr(hb.cgstAmount)} + SGST ${formatInr(hb.sgstAmount)}`
        : `IGST ${formatInr(hb.igstAmount)}`;
    drawText(
      `HSN ${hb.hsn} (${hb.taxRate}%): Tax. ${formatInr(hb.taxableValue)} | ${taxDetail}`,
      margin + 10,
      y - 61 - hi * 10,
      { size: 6.9, color: colors.ink }
    );
  });

  // Right: Tax & Grand Total Summary Box
  page.drawRectangle({
    x: rightSummaryX,
    y: y - summaryBoxH,
    width: rightSummaryWidth,
    height: summaryBoxH,
    borderColor: colors.border,
    borderWidth: 0.75,
  });

  const sumRows: [string, string][] = [
    ['Gross MRP Subtotal', `Rs. ${formatInr(invoice.grossMrpSubtotal)}`],
    ...(invoice.discountAmount > 0
      ? ([['Discount Applied', `-Rs. ${formatInr(invoice.discountAmount)}`]] as [string, string][])
      : []),
    ['Total Taxable Value (Ex-GST)', `Rs. ${formatInr(invoice.taxableValue)}`],
    ...(invoice.supplyType === 'intra_state'
      ? ([
          ['CGST Output', `Rs. ${formatInr(invoice.cgstAmount)}`],
          ['SGST Output', `Rs. ${formatInr(invoice.sgstAmount)}`],
        ] as [string, string][])
      : ([['IGST Output', `Rs. ${formatInr(invoice.igstAmount)}`]] as [string, string][])),
  ];

  sumRows.slice(0, 5).forEach(([label, val], sIdx) => {
    const sy = y - 14 - sIdx * 12.5;
    drawText(label, rightSummaryX + 10, sy, { size: 7.6, color: colors.muted });
    drawText(val, rightSummaryX + 10, sy, {
      size: 7.8,
      font: fontBold,
      alignRightWidth: rightSummaryWidth - 20,
    });
  });

  page.drawRectangle({
    x: rightSummaryX,
    y: y - summaryBoxH,
    width: rightSummaryWidth,
    height: 24,
    color: colors.emerald,
  });
  drawText('GRAND TOTAL', rightSummaryX + 10, y - summaryBoxH + 8, {
    size: 8.5,
    font: fontBold,
    color: colors.white,
  });
  drawText(`Rs. ${formatInr(invoice.grandTotal)}`, rightSummaryX + 10, y - summaryBoxH + 8, {
    size: 9.5,
    font: fontBold,
    color: colors.white,
    alignRightWidth: rightSummaryWidth - 20,
  });

  y -= summaryBoxH + 10;

  // Credit Note notice if refunded
  if (invoice.isRefunded) {
    page.drawRectangle({
      x: margin,
      y: y - 26,
      width: contentWidth,
      height: 26,
      color: rgb(0.99, 0.94, 0.94),
      borderColor: rgb(0.86, 0.55, 0.55),
      borderWidth: 0.75,
    });
    drawText(
      `CREDIT NOTE ${invoice.creditNoteNumber || ''}: Rs. ${formatInr(invoice.refundAmount)} refunded (Net Turnover: Rs. ${formatInr(invoice.netRevenueInclusive)}).`,
      margin + 10,
      y - 16,
      { size: 7.8, font: fontBold, color: rgb(0.65, 0.14, 0.14) }
    );
    y -= 34;
  }

  // ── 6. Signature Block (Left, matching reference) & Declaration ─
  const footerBoxY = Math.min(y - 104, margin + 8);
  const sigBoxW = 205;
  const sigBoxH = 100;

  page.drawRectangle({
    x: margin,
    y: footerBoxY,
    width: sigBoxW,
    height: sigBoxH,
    borderColor: colors.border,
    borderWidth: 0.75,
  });

  // Fit signature PNG cleanly inside upper area of sig box while preserving aspect ratio
  const maxSigW = 158;
  const maxSigH = 52;
  const sigRatio = Math.min(maxSigW / signatureImage.width, maxSigH / signatureImage.height);
  const sigDrawW = signatureImage.width * sigRatio;
  const sigDrawH = signatureImage.height * sigRatio;

  page.drawImage(signatureImage, {
    x: margin + (sigBoxW - sigDrawW) / 2,
    y: footerBoxY + 41 + (maxSigH - sigDrawH) / 2,
    width: sigDrawW,
    height: sigDrawH,
  });

  page.drawLine({
    start: { x: margin + 14, y: footerBoxY + 37 },
    end: { x: margin + sigBoxW - 14, y: footerBoxY + 37 },
    thickness: 0.6,
    color: colors.border,
  });
  drawText(`Authorized Signature for ${BUSINESS_LEGAL_INFO.tradeName}`, margin + 10, footerBoxY + 24, {
    size: 7.5,
    font: fontBold,
    color: colors.ink,
  });
  drawText(`${BUSINESS_LEGAL_INFO.authorisedSignatory} (Proprietor)`, margin + 10, footerBoxY + 12, {
    size: 7.5,
    color: colors.muted,
  });

  // Right Declaration & Reverse Charge Box
  const declX = margin + sigBoxW + 12;
  const declW = contentWidth - sigBoxW - 12;
  page.drawRectangle({
    x: declX,
    y: footerBoxY,
    width: declW,
    height: sigBoxH,
    borderColor: colors.border,
    borderWidth: 0.75,
    color: colors.tintBg,
  });

  drawText('Whether tax is payable under reverse charge - No', declX + 10, footerBoxY + 83, {
    size: 8,
    font: fontBold,
    color: colors.ink,
    alignRightWidth: declW - 20,
  });
  drawText('DECLARATION', declX + 10, footerBoxY + 66, { size: 7, font: fontBold, color: colors.muted });
  wrapText(
    'We declare that this invoice shows the actual price of the goods described inclusive of applicable GST under Indian apparel tax rules, and that all particulars are true and correct.',
    64
  )
    .slice(0, 4)
    .forEach((dl, di) => {
      drawText(dl, declX + 10, footerBoxY + 55 - di * 10, { size: 7.2, color: colors.muted });
    });
  drawText(`Subject to Srinagar, J&K Jurisdiction  |  ${BUSINESS_LEGAL_INFO.website}`, declX + 10, footerBoxY + 11, {
    size: 7,
    color: colors.lightMuted,
  });

  return pdfDoc.save();
}
