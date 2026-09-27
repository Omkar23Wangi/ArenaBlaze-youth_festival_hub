import jsPDF from 'jspdf';
import 'jspdf-autotable';
import QRCode from 'qrcode';
import { formatDate, formatTime } from './dateFormatter';

const COLORS = {
  black: [0, 0, 0],
  neonYellow: [223, 255, 0],
  white: [255, 255, 255],
  gray: [100, 100, 100],
  lightGray: [240, 240, 240]
};

const setupPDF = (doc, title) => {

  doc.setFillColor(...COLORS.black);
  doc.rect(0, 0, 210, 40, 'F');

  doc.setTextColor(...COLORS.neonYellow);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(26);
  doc.text('ARENA BLAZE', 20, 20);

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text('YOUTH FESTIVAL - THE ARENA OF CHAMPIONS', 20, 28);

  doc.setTextColor(...COLORS.white);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text(title, 190, 25, { align: 'right' });
};

const addFooter = (doc, finalY) => {
  const pageHeight = doc.internal.pageSize.height;
  doc.setDrawColor(...COLORS.black);
  doc.setLineWidth(0.5);
  doc.line(20, pageHeight - 25, 190, pageHeight - 25);

  doc.setFontSize(9);
  doc.setTextColor(...COLORS.gray);
  doc.setFont('helvetica', 'normal');
  doc.text('This is a computer-generated document and does not require a signature.', 105, pageHeight - 17, { align: 'center' });
  doc.text('Arena Blaze • arenablaze.com • info@arenablaze.com', 105, pageHeight - 11, { align: 'center' });
};

export const generateEventPDF = async (registration) => {
  const doc = new jsPDF();
  setupPDF(doc, 'REGISTRATION RECEIPT');

  let yPos = 55;

  doc.setFillColor(...COLORS.lightGray);
  doc.roundedRect(20, yPos, 170, 45, 3, 3, 'F');

  doc.setTextColor(...COLORS.black);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text('REGISTRATION DETAILS', 30, yPos + 10);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text(`ID: ${registration.id}`, 30, yPos + 18);
  doc.text(`ATHLETE: ${registration.userName || 'N/A'}`, 30, yPos + 25);
  doc.text(`EVENT: ${registration.eventName}`, 30, yPos + 32);
  doc.text(`CATEGORY: ${registration.eventType || registration.category || '-'}`, 30, yPos + 39);

  let displayStatus = registration.status;
  if (registration.scheduledDate) {
    const eventDay = new Date(registration.scheduledDate);
    eventDay.setHours(23, 59, 59, 999);
    const preservedStatuses = ['1st Winner', '2nd Winner', '3rd Winner', 'Runner Up', 'Cancelled', 'Reported'];
    if (new Date() > eventDay && !preservedStatuses.includes(registration.status)) {
      displayStatus = 'Completed';
    }
  }

  const statusX = 140;
  doc.setFillColor(...COLORS.black);
  doc.roundedRect(statusX, yPos + 12, 40, 12, 2, 2, 'F');
  doc.setTextColor(...COLORS.neonYellow);
  doc.setFont('helvetica', 'bold');
  const renderedStatusText = displayStatus.toUpperCase();

  if (renderedStatusText.length > 10) {
    doc.setFontSize(8);
  } else {
    doc.setFontSize(10);
  }
  doc.text(renderedStatusText, statusX + 20, yPos + 20, { align: 'center' });

  yPos += 55;

  if (registration.venue || registration.scheduledDate) {
    doc.setTextColor(...COLORS.black);
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('EVENT LOGISTICS', 20, yPos);
    yPos += 8;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    const dateStr = registration.scheduledDate ? formatDate(registration.scheduledDate) : 'TBA';
    doc.text(`DATE: ${dateStr}`, 20, yPos);
    doc.text(`REPORTING TIME: ${formatTime(registration.reportingTime)}`, 20, yPos + 8);
    doc.text(`PERFORMANCE TIME: ${formatTime(registration.scheduledTime)}`, 80, yPos + 8);
    doc.text(`VENUE: ${registration.venue || 'TBA'}`, 20, yPos + 16);
    yPos += 28;
  }

  const headers = [['#', 'PLAYER NAME', 'AGE', 'PHONE', 'GENDER', 'ID PROOF']];
  const tableData = (registration.participants || []).map((p, index) => [
    index + 1,
    p.name.toUpperCase(),
    p.age,
    p.phoneNumber,
    p.gender || '-',
    registration.status !== 'Pending' ? 'VERIFIED' : 'PENDING'
  ]);

  doc.autoTable({
    startY: yPos,
    head: headers,
    body: tableData,
    theme: 'grid',
    headStyles: {
      fillColor: COLORS.black,
      textColor: COLORS.neonYellow,
      fontSize: 10,
      fontStyle: 'bold'
    },
    bodyStyles: {
      fontSize: 9,
      textColor: [50, 50, 50]
    },
    alternateRowStyles: {
      fillColor: [250, 250, 250]
    },
    margin: { left: 20, right: 20 }
  });

  const finalTableY = doc.lastAutoTable ? doc.lastAutoTable.finalY + 12 : yPos + 40;

  // QR code is only useful for check-in before the event.
  // Once status is 'Reported' (or any non-Scheduled state), do NOT show QR code.
  if (registration.status === 'Scheduled') {
    const qrPayload = JSON.stringify({
      regId: registration.id,
      user: registration.userName,
      event: registration.eventName,
      participants: (registration.participants || []).map(p => ({
        name: p.name,
        age: p.age,
        phone: p.phoneNumber,
        gender: p.gender || '-',
        idProof: 'VERIFIED'
      })),
      status: registration.status
    });

    try {
      const qrDataUrl = await QRCode.toDataURL(qrPayload, { margin: 1, width: 250 });
      doc.addImage(qrDataUrl, 'PNG', 20, finalTableY, 36, 36);

      doc.setTextColor(...COLORS.black);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.text('OFFICIAL ARENA BLAZE QR PASS', 62, finalTableY + 10);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(...COLORS.gray);
      doc.text('Scan this QR code at the arena entrance to verify player credentials', 62, finalTableY + 17);
      doc.text('and mark official attendance with stadium marshals.', 62, finalTableY + 22);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(...COLORS.black);
      doc.text(`REGISTRATION TOKEN: #${registration.id} | VERIFIED`, 62, finalTableY + 30);
    } catch (err) {
      console.error('Error generating QR code in PDF:', err);
    }
  }

  addFooter(doc);
  doc.save(`ArenaBlaze_${registration.eventName.replace(/\s+/g, '_')}_Receipt.pdf`);
};

export const generateEventPDFBuffer = async (registration) => {
  const doc = new jsPDF();
  setupPDF(doc, 'DIGITAL RECEIPT');

  let yPos = 55;

  doc.setFillColor(...COLORS.lightGray);
  doc.roundedRect(20, yPos, 170, 45, 3, 3, 'F');

  doc.setTextColor(...COLORS.black);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('REGISTRATION SUMMARY', 30, yPos + 10);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text(`ID: ${registration.id}`, 30, yPos + 18);
  doc.text(`ATHLETE: ${registration.userName || 'N/A'}`, 30, yPos + 25);
  doc.text(`EVENT: ${registration.eventName}`, 30, yPos + 32);
  doc.text(`CATEGORY: ${registration.eventType || registration.category || '-'}`, 30, yPos + 39);

  yPos += 55;

  const headers = [['#', 'PLAYER NAME', 'AGE', 'PHONE', 'GENDER', 'ID PROOF']];
  const tableData = (registration.participants || []).map((p, index) => [
    index + 1,
    p.name.toUpperCase(),
    p.age,
    p.phoneNumber,
    p.gender || '-',
    registration.status !== 'Pending' ? 'VERIFIED' : 'PENDING'
  ]);

  doc.autoTable({
    startY: yPos,
    head: headers,
    body: tableData,
    theme: 'grid',
    headStyles: { fillColor: COLORS.black, textColor: COLORS.neonYellow },
    margin: { left: 20, right: 20 }
  });

  const finalTableY = doc.lastAutoTable ? doc.lastAutoTable.finalY + 12 : yPos + 40;

  // QR code is only useful for check-in before the event.
  // Once status is 'Reported' (or any non-Scheduled state), do NOT show QR code.
  if (registration.status === 'Scheduled') {
    const qrPayload = JSON.stringify({
      regId: registration.id,
      user: registration.userName,
      event: registration.eventName,
      participants: (registration.participants || []).map(p => ({
        name: p.name,
        age: p.age,
        phone: p.phoneNumber,
        gender: p.gender || '-',
        idProof: 'VERIFIED'
      })),
      status: registration.status
    });

    try {
      const qrDataUrl = await QRCode.toDataURL(qrPayload, { margin: 1, width: 250 });
      doc.addImage(qrDataUrl, 'PNG', 20, finalTableY, 36, 36);

      doc.setTextColor(...COLORS.black);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.text('OFFICIAL ARENA BLAZE QR PASS', 62, finalTableY + 10);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(...COLORS.gray);
      doc.text('Scan this QR code at the arena entrance to verify player credentials', 62, finalTableY + 17);
      doc.text('and mark official attendance with stadium marshals.', 62, finalTableY + 22);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(...COLORS.black);
      doc.text(`REGISTRATION TOKEN: #${registration.id} | VERIFIED`, 62, finalTableY + 30);
    } catch (err) {
      console.error('Error generating QR code in PDF buffer:', err);
    }
  }

  addFooter(doc);
  return doc.output();
};