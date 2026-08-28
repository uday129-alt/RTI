import { NextResponse } from 'next/server';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';

export async function POST(request: Request) {
  try {
    const data = await request.json();
    const {
      referenceNumber = 'RTI-DEMO-2026-99999',
      authority = 'Public Information Officer, Executive Engineer',
      department = 'Public Works Department',
      state = 'Uttar Pradesh',
      district = 'Varanasi',
      applicantName = 'Rajesh Kumar (Demo Citizen)',
      applicantAddress = '123 Demo Colony, District Varanasi, UP',
      questions = ['1. Sanctioned amount and work order date.', '2. Designated contractor details.'],
    } = data;

    const pdfDoc = await PDFDocument.create();
    const page = pdfDoc.addPage([595.28, 841.89]); // A4 size
    const { width, height } = page.getSize();

    const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
    const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);

    const margin = 50;
    let y = height - margin;

    // Header Badge
    page.drawRectangle({
      x: margin,
      y: y - 25,
      width: width - margin * 2,
      height: 35,
      color: rgb(0.93, 0.95, 0.98),
    });

    page.drawText('RTI SAATHI — DEMO RTI APPLICATION FOR PROTOTYPE', {
      x: margin + 15,
      y: y - 10,
      size: 11,
      font: fontBold,
      color: rgb(0.12, 0.23, 0.54),
    });

    page.drawText('INDEPENDENT CITIZEN ASSISTANT • HACKATHON PROTOTYPE', {
      x: margin + 15,
      y: y - 22,
      size: 8,
      font: fontRegular,
      color: rgb(0.4, 0.4, 0.4),
    });

    y -= 50;

    // Reference & Date
    page.drawText(`Application Ref: ${referenceNumber}`, {
      x: margin,
      y: y,
      size: 10,
      font: fontBold,
      color: rgb(0, 0, 0),
    });

    const dateStr = new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
    page.drawText(`Date: ${dateStr}`, {
      x: width - margin - 120,
      y: y,
      size: 10,
      font: fontRegular,
      color: rgb(0.2, 0.2, 0.2),
    });

    y -= 25;
    page.drawLine({
      start: { x: margin, y: y },
      end: { x: width - margin, y: y },
      thickness: 1,
      color: rgb(0.8, 0.8, 0.8),
    });

    y -= 25;

    // Addressee Block
    page.drawText('To,', { x: margin, y: y, size: 10, font: fontBold, color: rgb(0, 0, 0) });
    y -= 15;
    page.drawText(authority, { x: margin, y: y, size: 10, font: fontRegular, color: rgb(0, 0, 0) });
    y -= 15;
    page.drawText(`Department: ${department}`, { x: margin, y: y, size: 10, font: fontRegular, color: rgb(0, 0, 0) });
    y -= 15;
    page.drawText(`Location: ${district}, ${state}`, { x: margin, y: y, size: 10, font: fontRegular, color: rgb(0, 0, 0) });

    y -= 30;

    // Subject
    page.drawText('SUBJECT: Application seeking information under Right to Information Act, 2005.', {
      x: margin,
      y: y,
      size: 10,
      font: fontBold,
      color: rgb(0, 0, 0),
    });

    y -= 25;

    // Applicant Details Box
    page.drawRectangle({
      x: margin,
      y: y - 55,
      width: width - margin * 2,
      height: 60,
      color: rgb(0.98, 0.98, 0.98),
      borderColor: rgb(0.85, 0.85, 0.85),
      borderWidth: 1,
    });

    page.drawText('APPLICANT DETAILS (DEMO SYNTHETIC DATA):', {
      x: margin + 10,
      y: y - 15,
      size: 9,
      font: fontBold,
      color: rgb(0.3, 0.3, 0.3),
    });
    page.drawText(`Name: ${applicantName}`, { x: margin + 10, y: y - 30, size: 9, font: fontRegular, color: rgb(0, 0, 0) });
    page.drawText(`Address: ${applicantAddress}`, { x: margin + 10, y: y - 45, size: 9, font: fontRegular, color: rgb(0, 0, 0) });

    y -= 80;

    // Information Requested Title
    page.drawText('PARTICULARS OF INFORMATION REQUESTED:', {
      x: margin,
      y: y,
      size: 10,
      font: fontBold,
      color: rgb(0.12, 0.23, 0.54),
    });

    y -= 20;

    // Questions List
    const qList: string[] = Array.isArray(questions) ? questions : [String(questions)];
    qList.forEach((q, idx) => {
      const qText = q.startsWith(`${idx + 1}.`) ? q : `${idx + 1}. ${q}`;
      // Wrap lines if too long
      const maxCharsPerLine = 80;
      for (let i = 0; i < qText.length; i += maxCharsPerLine) {
        const line = qText.slice(i, i + maxCharsPerLine);
        page.drawText(line, {
          x: margin + 10,
          y: y,
          size: 9,
          font: fontRegular,
          color: rgb(0.1, 0.1, 0.1),
        });
        y -= 14;
      }
      y -= 5;
    });

    y -= 25;

    // Declaration Block
    page.drawText('DECLARATION:', { x: margin, y: y, size: 9, font: fontBold, color: rgb(0, 0, 0) });
    y -= 15;
    page.drawText('1. I state that the information sought does not fall within the exemptions contained in Section 8 or 9.', {
      x: margin,
      y: y,
      size: 8,
      font: fontRegular,
      color: rgb(0.3, 0.3, 0.3),
    });
    y -= 12;
    page.drawText('2. I am a citizen of India.', { x: margin, y: y, size: 8, font: fontRegular, color: rgb(0.3, 0.3, 0.3) });

    y -= 40;

    // Footer Disclaimer Box
    page.drawRectangle({
      x: margin,
      y: margin,
      width: width - margin * 2,
      height: 35,
      color: rgb(1, 0.96, 0.92),
      borderColor: rgb(0.96, 0.65, 0.2),
      borderWidth: 1,
    });

    page.drawText('DISCLAIMER: Generated by RTI Saathi prototype for Build What Moves India hackathon.', {
      x: margin + 10,
      y: margin + 20,
      size: 8,
      font: fontBold,
      color: rgb(0.7, 0.3, 0),
    });
    page.drawText('This is a simulated document. Not an official government acknowledgement.', {
      x: margin + 10,
      y: margin + 8,
      size: 7.5,
      font: fontRegular,
      color: rgb(0.4, 0.4, 0.4),
    });

    const pdfBytes = await pdfDoc.save();

    return new NextResponse(Buffer.from(pdfBytes), {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${referenceNumber}.pdf"`,
      },
    });
  } catch (error) {
    console.error('PDF Generation error:', error);
    return NextResponse.json({ error: 'Failed to generate PDF' }, { status: 500 });
  }
}
