import { jsPDF } from 'jspdf';

export interface OrderPdfPayload {
  orderId: string;
  orderDate: string;
  fullName: string;
  address: string;
  email: string;
  phone: string;
  book: string;
  quantity: number;
  mrp: number;
  subtotal: number;
  couponCode: string;
  discount: number;
  total: number;
  paymentMode: string;
}

declare global {
  interface Window {
    generateOrderPdfBlob?: (payload: OrderPdfPayload) => Blob;
  }
}

function fmtRs(value: number): string {
  return `Rs. ${value % 1 === 0 ? value.toFixed(0) : value.toFixed(2)}`;
}

export function generateOrderPdfBlob(payload: OrderPdfPayload): Blob {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 20;
  const contentWidth = pageWidth - margin * 2;
  let y = 20;

  // Header Banner
  doc.setFillColor(23, 26, 33);
  doc.rect(0, 0, pageWidth, 42, 'F');

  doc.setTextColor(212, 163, 115);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('ROBIN ASATI  |  DIRECT AUTHOR ORDER', margin, 16);

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.text('Purchase Order Form', margin, 28);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(210, 214, 220);
  doc.text(`Order Ref: ${payload.orderId}   |   Date: ${payload.orderDate}`, margin, 36);

  y = 54;

  // Section 1: Customer Details
  doc.setTextColor(184, 134, 78);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('CUSTOMER DETAILS', margin, y);
  y += 3;
  doc.setDrawColor(232, 232, 232);
  doc.setLineWidth(0.4);
  doc.line(margin, y, pageWidth - margin, y);
  y += 8;

  const drawField = (label: string, value: string) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(80, 80, 80);
    doc.text(label, margin, y);

    doc.setFont('helvetica', 'normal');
    doc.setTextColor(17, 17, 17);
    const wrapped = doc.splitTextToSize(value || '-', contentWidth - 45);
    doc.text(wrapped, margin + 45, y);
    y += Math.max(7, wrapped.length * 5.5 + 2);
  };

  drawField('Full Name:', payload.fullName);
  drawField('Email ID:', payload.email);
  drawField('Phone Number:', payload.phone);
  drawField('Shipping Address:', payload.address);

  y += 6;

  // Section 2: Order Summary
  doc.setTextColor(184, 134, 78);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('ORDER DETAILS', margin, y);
  y += 3;
  doc.line(margin, y, pageWidth - margin, y);
  y += 8;

  // Table header
  doc.setFillColor(250, 248, 245);
  doc.rect(margin, y - 5, contentWidth, 9, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(60, 60, 60);
  doc.text('Book Title', margin + 3, y + 1);
  doc.text('MRP', margin + 102, y + 1);
  doc.text('Qty', margin + 126, y + 1);
  doc.text('Subtotal', pageWidth - margin - 3, y + 1, { align: 'right' });
  y += 10;

  // Table row
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(17, 17, 17);
  doc.text(`${payload.book}`, margin + 3, y);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(102, 102, 102);
  doc.text('Author Signed Paperback', margin + 3, y + 4.5);

  doc.setFontSize(10);
  doc.setTextColor(17, 17, 17);
  doc.text(fmtRs(payload.mrp), margin + 102, y);
  doc.text(String(payload.quantity), margin + 128, y);
  doc.text(fmtRs(payload.subtotal), pageWidth - margin - 3, y, { align: 'right' });
  y += 12;

  doc.line(margin, y, pageWidth - margin, y);
  y += 8;

  // Payment Breakdown Box
  doc.setFillColor(250, 248, 245);
  doc.setDrawColor(212, 163, 115);
  doc.roundedRect(margin, y, contentWidth, 42, 3, 3, 'FD');

  let boxY = y + 9;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(80, 80, 80);
  doc.text(`Subtotal (${payload.quantity} x ${fmtRs(payload.mrp)}):`, margin + 6, boxY);
  doc.setTextColor(17, 17, 17);
  doc.text(fmtRs(payload.subtotal), pageWidth - margin - 6, boxY, { align: 'right' });

  boxY += 7;
  doc.setTextColor(16, 145, 100);
  doc.setFont('helvetica', 'bold');
  doc.text(`Coupon Applied ("${payload.couponCode}" - 10% Off):`, margin + 6, boxY);
  doc.text(`- ${fmtRs(payload.discount)}`, pageWidth - margin - 6, boxY, { align: 'right' });

  boxY += 5;
  doc.setDrawColor(225, 215, 200);
  doc.line(margin + 6, boxY, pageWidth - margin - 6, boxY);

  boxY += 8;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(17, 17, 17);
  doc.text('Total Amount Payable:', margin + 6, boxY);
  doc.setTextColor(184, 134, 78);
  doc.text(fmtRs(payload.total), pageWidth - margin - 6, boxY, { align: 'right' });

  boxY += 7;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(80, 80, 80);
  doc.text(`Payment Method: ${payload.paymentMode}`, margin + 6, boxY);

  y += 54;

  // Footer
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(9);
  doc.setTextColor(120, 120, 120);
  doc.text(
    'Order submitted via robinasati.com. Our team will reach out for confirmation and delivery details.',
    margin,
    y
  );

  return doc.output('blob');
}

window.generateOrderPdfBlob = generateOrderPdfBlob;
