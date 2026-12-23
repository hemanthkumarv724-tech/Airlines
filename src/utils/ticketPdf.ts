import QRCode from 'qrcode';
import { jsPDF } from 'jspdf';
import { Booking, CabinClass } from '../types';

const CABIN_LABELS: Record<CabinClass, string> = {
  economy: 'Economy',
  premiumEconomy: 'Premium Economy',
  business: 'Business Class',
  firstClass: 'First Class',
};

const BAGGAGE_ALLOWANCE: Record<CabinClass, string> = {
  economy: '15 kg Checked / 7 kg Cabin (Domestic) • 23 kg Checked (Intl)',
  premiumEconomy: '20 kg Checked / 10 kg Cabin (Domestic) • 30 kg Checked (Intl)',
  business: '35 kg Checked / 12 kg Cabin (Domestic) • 40 kg Checked (Intl)',
  firstClass: '50 kg Checked / 15 kg Cabin',
};

export async function generateQrDataUrl(payload: string): Promise<string> {
  return QRCode.toDataURL(payload, {
    width: 280,
    margin: 1,
    color: {
      dark: '#0B1F3A',
      light: '#FFFFFF',
    },
    errorCorrectionLevel: 'M',
  });
}

export async function downloadTicketPdf(
  booking: Booking,
  options: { founderName: string; verificationUrl: string; qrToken?: string }
): Promise<void> {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();

  // Top Navy Header Band
  doc.setFillColor(11, 31, 58);
  doc.rect(0, 0, pageWidth, 38, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.text('SkyWings Global', 16, 18);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(186, 230, 253);
  doc.text('Your Journey Starts Here  |  Electronic Boarding Pass & E-Ticket Receipt', 16, 25);
  doc.text(`Founded & Led by ${options.founderName}`, 16, 31);

  // Booking Reference Box on Header
  doc.setFillColor(2, 132, 199);
  doc.roundedRect(pageWidth - 68, 9, 52, 20, 2, 2, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(7.5);
  doc.setFont('helvetica', 'bold');
  doc.text('BOOKING REFERENCE', pageWidth - 64, 15);
  doc.setFontSize(13);
  doc.text(booking.bookingRef, pageWidth - 64, 23.5);

  // Status Notice
  doc.setFillColor(240, 253, 244);
  doc.setDrawColor(187, 247, 208);
  doc.roundedRect(16, 45, pageWidth - 32, 12, 2, 2, 'FD');
  doc.setTextColor(22, 101, 52);
  doc.setFontSize(9.5);
  doc.setFont('helvetica', 'bold');
  const statusLabel = booking.status === 'confirmed' || booking.status === 'checked-in'
    ? 'BOOKING CONFIRMED (Sandbox/Demo Verification Record)'
    : `STATUS: ${booking.status.toUpperCase()}`;
  doc.text(statusLabel, 21, 52.5);

  // Flight Itinerary Box
  doc.setDrawColor(217, 226, 236);
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(16, 63, pageWidth - 32, 46, 2, 2, 'FD');

  doc.setTextColor(11, 31, 58);
  doc.setFontSize(20);
  doc.setFont('helvetica', 'bold');
  doc.text(booking.flight.departureAirport, 24, 78);
  doc.text(booking.flight.arrivalAirport, 102, 78);

  doc.setFontSize(10);
  doc.setTextColor(2, 132, 199);
  doc.text(`---- ${booking.flight.duration} ---->`, 50, 77);

  doc.setFontSize(9);
  doc.setTextColor(71, 85, 105);
  doc.setFont('helvetica', 'normal');
  doc.text(`Departure: ${booking.flight.departureTime} (${booking.departureDate})`, 24, 86);
  doc.text(`Arrival: ${booking.flight.arrivalTime}`, 102, 86);

  doc.setDrawColor(226, 232, 240);
  doc.line(22, 92, pageWidth - 22, 92);

  doc.setFontSize(8.5);
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.text(`Flight: ${booking.flight.airlineName} ${booking.flight.flightNumber}`, 24, 99);
  doc.text(`Cabin: ${CABIN_LABELS[booking.selectedClass]}`, 95, 99);
  doc.text(`Aircraft: ${booking.flight.aircraft}`, 24, 105);
  doc.text(`Terminal ${booking.terminal || booking.flight.terminal}  |  Gate ${booking.gate || booking.flight.gate}`, 95, 105);

  // Real QR Code embedded on right side of Itinerary section
  try {
    const qrDataUrl = await generateQrDataUrl(options.verificationUrl);
    doc.setFillColor(255, 255, 255);
    doc.setDrawColor(203, 213, 225);
    doc.roundedRect(pageWidth - 57, 68, 34, 38, 2, 2, 'FD');
    doc.addImage(qrDataUrl, 'PNG', pageWidth - 54.5, 70, 29, 29);
    doc.setFontSize(6.5);
    doc.setTextColor(71, 85, 105);
    doc.setFont('helvetica', 'bold');
    doc.text('SCAN TO VERIFY', pageWidth - 52, 103);
  } catch {
    // Skip QR image if canvas unavailable
  }

  // Passenger Details Table
  let y = 122;
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(11, 31, 58);
  doc.text('Passenger Manifest', 16, y);
  y += 6;

  doc.setFillColor(11, 31, 58);
  doc.rect(16, y, pageWidth - 32, 8, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(8);
  doc.text('#', 20, y + 5.5);
  doc.text('Passenger Name', 30, y + 5.5);
  doc.text('Type', 95, y + 5.5);
  doc.text('Seat', 120, y + 5.5);
  doc.text('Meal Preference', 142, y + 5.5);
  y += 8;

  booking.passengers.forEach((pax, index) => {
    doc.setFillColor(index % 2 === 0 ? 255 : 248, index % 2 === 0 ? 255 : 250, index % 2 === 0 ? 255 : 252);
    doc.rect(16, y, pageWidth - 32, 9, 'FD');
    doc.setTextColor(15, 23, 42);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.text(String(index + 1), 20, y + 6);
    doc.setFont('helvetica', 'bold');
    doc.text(`${pax.title} ${pax.firstName} ${pax.lastName}`.trim(), 30, y + 6);
    doc.setFont('helvetica', 'normal');
    doc.text(pax.type.toUpperCase(), 95, y + 6);
    doc.text(pax.seatNumber || 'Auto', 120, y + 6);
    doc.text((pax.mealPreference || 'Standard').slice(0, 26), 142, y + 6);
    y += 9;
  });

  // Baggage & Payment Summary
  y += 10;
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(11, 31, 58);
  doc.text('Baggage & Fare Summary (INR)', 16, y);
  y += 6;

  doc.setDrawColor(217, 226, 236);
  doc.setFillColor(255, 255, 255);
  doc.roundedRect(16, y, pageWidth - 32, 42, 2, 2, 'FD');

  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(51, 65, 85);
  doc.text(`Baggage Allowance: ${BAGGAGE_ALLOWANCE[booking.selectedClass]}`, 22, y + 8);
  doc.text(`Payment Method: ${booking.paymentMethod}`, 22, y + 15);
  doc.text(`Transaction Reference: ${booking.transactionId}`, 22, y + 22);
  doc.text(`Booking Date: ${booking.bookingDate}`, 22, y + 29);
  if (booking.promoCode) {
    doc.text(`Promo Code Applied: ${booking.promoCode}`, 22, y + 36);
  }

  doc.text(`Base Fare: INR ${booking.baseFare.toLocaleString('en-IN')}`, 128, y + 10);
  doc.text(`Taxes & Fees: INR ${booking.taxes.toLocaleString('en-IN')}`, 128, y + 17);
  doc.text(`Add-ons: INR ${booking.addOnsTotal.toLocaleString('en-IN')}`, 128, y + 24);
  doc.text(`Discount: -INR ${booking.discountTotal.toLocaleString('en-IN')}`, 128, y + 31);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(11, 31, 58);
  doc.setFontSize(10);
  doc.text(`Total Paid: INR ${booking.totalAmount.toLocaleString('en-IN')}`, 128, y + 38);

  // Verification URL Footer
  y += 54;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(100, 116, 139);
  doc.text(`Verification Link: ${options.verificationUrl}`, 16, y);
  if (options.qrToken) {
    doc.text(`Verification Token: ${options.qrToken}`, 16, y + 5);
  }
  doc.text(
    'Note: Carry valid government photo ID (or passport with 6-month validity for international travel) at airport check-in.',
    16,
    y + 12
  );

  doc.save(`SkyWings-Ticket-${booking.bookingRef}.pdf`);
}
