import { jsPDF } from 'jspdf';
import type {
  AnnouncementItem,
  ApplicationItem,
  OfficialItem,
  ProjectItem,
} from '../types.ts';

export type PdfTemplateId =
  | 'clearance'
  | 'indigency'
  | 'residency'
  | 'business'
  | 'certification'
  | 'info-sheet';

export interface CertificatePdfFields {
  template: PdfTemplateId;
  title: string;
  fullName: string;
  purok: string;
  address: string;
  ageOrYears: string;
  civilStatus: string;
  purpose: string;
  businessName: string;
  businessType: string;
  ctcNumber: string;
  orNumber: string;
  trackingCode: string;
  dateIssued: string;
  punongName: string;
  secretaryName: string;
  showDraftWatermark: boolean;
}

const EMERALD: [number, number, number] = [0, 61, 43];
const EMERALD_LIGHT: [number, number, number] = [0, 91, 59];
const GOLD: [number, number, number] = [232, 189, 53];
const GOLD_DARK: [number, number, number] = [154, 116, 11];
const CHARCOAL: [number, number, number] = [26, 26, 26];
const MUTED: [number, number, number] = [95, 105, 100];

const SEAL_SVG_DATA = `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" viewBox="0 0 200 200">
  <defs>
    <clipPath id="sc"><circle cx="100" cy="100" r="62"/></clipPath>
    <path id="ta" d="M 24,100 A 76,76 0 1,1 176,100" fill="none"/>
    <path id="ba" d="M 22,102 A 78,78 0 0,0 178,102" fill="none"/>
  </defs>
  <circle cx="100" cy="100" r="98" fill="#FFFFFF" stroke="#003D2B" stroke-width="4"/>
  <circle cx="100" cy="100" r="92" fill="none" stroke="#E8BD35" stroke-width="3.5"/>
  <circle cx="100" cy="100" r="66" fill="#003D2B" stroke="#E8BD35" stroke-width="3"/>
  <g clip-path="url(#sc)">
    <rect x="36" y="36" width="128" height="128" fill="#5BB0DF"/>
    <circle cx="100" cy="90" r="18" fill="#FDE047"/>
    <path d="M34 102 L62 72 L86 92 L106 66 L132 90 L152 74 L170 102 Z" fill="#005B3B"/>
    <path d="M34 104 L58 84 L82 98 L108 80 L138 96 L168 86 L170 106 Z" fill="#003D2B"/>
    <rect x="34" y="102" width="132" height="62" fill="#4D9E3F"/>
    <path d="M36 116 Q100 106 164 118 L164 166 L36 166 Z" fill="#005B3B"/>
    <path d="M100 102 L50 164 M100 102 L78 164 M100 102 L100 164 M100 102 L122 164 M100 102 L150 164" stroke="#E8BD35" stroke-width="2.2" opacity="0.8"/>
    <rect x="90" y="88" width="20" height="18" fill="#FEF9C3" stroke="#78350F" stroke-width="1"/>
    <polygon points="88,88 100,79 112,88" fill="#92400E"/>
    <line x1="100" y1="71" x2="100" y2="79" stroke="#E8BD35" stroke-width="2"/>
    <line x1="97" y1="74" x2="103" y2="74" stroke="#E8BD35" stroke-width="2"/>
  </g>
  <circle cx="100" cy="100" r="62" fill="none" stroke="#E8BD35" stroke-width="2"/>
  <text fill="#003D2B" font-size="11.5" font-weight="bold" font-family="Arial, sans-serif" letter-spacing="0.6">
    <textPath href="#ta" startOffset="50%" text-anchor="middle">BARANGAY CASIBARAG NORTE</textPath>
  </text>
  <text fill="#003D2B" font-size="11.5" font-weight="bold" font-family="Arial, sans-serif" letter-spacing="1.2">
    <textPath href="#ba" startOffset="50%" text-anchor="middle">CABAGAN, ISABELA</textPath>
  </text>
</svg>`;

async function getSealPngDataUrl(): Promise<string | null> {
  return new Promise((resolve) => {
    try {
      const img = new Image();
      const svgBlob = new Blob([SEAL_SVG_DATA], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(svgBlob);
      img.onload = () => {
        try {
          const canvas = document.createElement('canvas');
          canvas.width = 240;
          canvas.height = 240;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            URL.revokeObjectURL(url);
            resolve(null);
            return;
          }
          ctx.drawImage(img, 0, 0, 240, 240);
          const png = canvas.toDataURL('image/png');
          URL.revokeObjectURL(url);
          resolve(png);
        } catch {
          URL.revokeObjectURL(url);
          resolve(null);
        }
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        resolve(null);
      };
      img.src = url;
    } catch {
      resolve(null);
    }
  });
}

function drawCertificateFrameAndHeader(
  doc: jsPDF,
  sealPng: string | null,
  controlCode: string,
): number {
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();

  // Outer emerald double frame
  doc.setDrawColor(...EMERALD);
  doc.setLineWidth(1.4);
  doc.rect(10, 10, pageW - 20, pageH - 20);
  doc.setLineWidth(0.5);
  doc.rect(12.2, 12.2, pageW - 24.4, pageH - 24.4);

  // Subtle top gold corner accents
  doc.setFillColor(...GOLD);
  doc.rect(12.2, 12.2, pageW - 24.4, 2.2, 'F');

  // Seal image left
  if (sealPng) {
    doc.addImage(sealPng, 'PNG', 19, 19, 26, 26);
  }

  // Control badge right
  doc.setDrawColor(...EMERALD);
  doc.setFillColor(245, 247, 244);
  doc.setLineWidth(0.4);
  doc.roundedRect(pageW - 48, 22, 29, 18, 2, 2, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7);
  doc.setTextColor(...EMERALD);
  doc.text('CONTROL NO.', pageW - 33.5, 28, { align: 'center' });
  doc.setFont('courier', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(...CHARCOAL);
  doc.text(controlCode.slice(-12), pageW - 33.5, 34, { align: 'center' });

  // Letterhead text center
  const cx = pageW / 2;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(70, 70, 70);
  doc.text('REPUBLIC OF THE PHILIPPINES', cx, 23, { align: 'center' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.text('Province of Isabela  •  Municipality of Cabagan', cx, 28.5, { align: 'center' });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(17.5);
  doc.setTextColor(...EMERALD);
  doc.text('BARANGAY CASIBARAG NORTE', cx, 36.5, { align: 'center' });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(...GOLD_DARK);
  doc.text('OFFICE OF THE PUNONG BARANGAY', cx, 42, { align: 'center' });

  // Double divider under header
  doc.setDrawColor(...GOLD);
  doc.setLineWidth(1.1);
  doc.line(18, 48, pageW - 18, 48);
  doc.setDrawColor(...EMERALD);
  doc.setLineWidth(0.7);
  doc.line(18, 50.2, pageW - 18, 50.2);

  return 58;
}

function drawDraftWatermark(doc: jsPDF) {
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  doc.saveGraphicsState();
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(48);
  doc.setTextColor(225, 232, 228);
  doc.text('DRAFT PREVIEW', pageW / 2, pageH / 2 + 12, {
    align: 'center',
    angle: 35,
  });
  doc.restoreGraphicsState();
}

function safeFileSlug(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 48);
}

export async function downloadCertificatePdf(
  fields: CertificatePdfFields,
  settings: Record<string, string>,
  officials: OfficialItem[],
): Promise<string> {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const cx = pageW / 2;
  const sealPng = await getSealPngDataUrl();

  if (fields.template !== 'info-sheet' && fields.showDraftWatermark) {
    drawDraftWatermark(doc);
  }

  let y = drawCertificateFrameAndHeader(
    doc,
    sealPng,
    fields.trackingCode || 'BCN-2026',
  );

  if (fields.template === 'info-sheet') {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(17);
    doc.setTextColor(...EMERALD);
    doc.text('OFFICIAL INFORMATION & EMERGENCY DIRECTORY', cx, y + 6, { align: 'center' });
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(10);
    doc.setTextColor(...EMERALD_LIGHT);
    doc.text('"Serving Our Community, Building Our Future."', cx, y + 12.5, { align: 'center' });

    y += 22;

    // Two info boxes side by side
    const boxW = (pageW - 44) / 2;
    doc.setFillColor(245, 247, 244);
    doc.setDrawColor(...EMERALD);
    doc.setLineWidth(0.5);
    doc.roundedRect(18, y, boxW, 44, 2, 2, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(...EMERALD);
    doc.text('BARANGAY HALL OFFICE', 23, y + 8);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(...CHARCOAL);
    doc.text('Casibarag Norte, Cabagan, Isabela', 23, y + 16);
    doc.text(`Hours: ${settings['office_hours'] || 'Mon – Fri: 8:00 AM – 5:00 PM'}`, 23, y + 23);
    doc.text(`Phone: ${(settings['phone_display'] || '+63 912 345 6789').replace(' (Placeholder)', '')}`, 23, y + 30);
    doc.text(`Email: ${(settings['email_display'] || 'casibaragnorte@barangay.gov.ph').replace(' (Placeholder)', '')}`, 23, y + 37);

    // Hotlines box
    const rx = 18 + boxW + 8;
    doc.setFillColor(255, 252, 238);
    doc.setDrawColor(...GOLD);
    doc.setLineWidth(0.8);
    doc.roundedRect(rx, y, boxW, 44, 2, 2, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(...EMERALD);
    doc.text('EMERGENCY HOTLINES', rx + 5, y + 8);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(...CHARCOAL);
    doc.text(`Barangay: ${(settings['emergency_barangay'] || '0912-345-6789').replace(' (Placeholder)', '')}`, rx + 5, y + 16);
    doc.text(`Police (PNP): ${(settings['emergency_police'] || '911').replace(' (Placeholder)', '')}`, rx + 5, y + 23);
    doc.text(`Fire (BFP): ${(settings['emergency_fire'] || '160').replace(' (Placeholder)', '')}`, rx + 5, y + 30);
    doc.text(`Rescue: ${(settings['emergency_rescue'] || '117').replace(' (Placeholder)', '')}`, rx + 5, y + 37);

    y += 54;

    // Online Services box
    doc.setDrawColor(200, 210, 205);
    doc.setFillColor(255, 255, 255);
    doc.roundedRect(18, y, pageW - 36, 36, 2, 2, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(...EMERALD);
    doc.text('AVAILABLE BARANGAY SERVICES', 23, y + 8);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(...CHARCOAL);
    const services = [
      '• Barangay Clearance',
      '• Certificate of Indigency',
      '• Certificate of Residency',
      '• Business Clearance',
      '• Barangay Certification',
      '• Other Special Requests',
    ];
    services.forEach((s, i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      doc.text(s, 25 + col * 85, y + 17 + row * 7);
    });

    y += 46;

    // Officials Directory
    doc.setDrawColor(200, 210, 205);
    doc.roundedRect(18, y, pageW - 36, 82, 2, 2, 'S');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(...EMERALD);
    doc.text('BARANGAY OFFICIALS DIRECTORY', 23, y + 9);

    officials.slice(0, 6).forEach((o, i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const ox = 23 + col * 85;
      const oy = y + 20 + row * 20;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.5);
      doc.setTextColor(...EMERALD);
      doc.text(o.position, ox, oy);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.5);
      doc.setTextColor(...CHARCOAL);
      doc.text(o.fullName, ox, oy + 5);
      doc.setFontSize(7.5);
      doc.setTextColor(...MUTED);
      doc.text(o.committee, ox, oy + 9.5);
      doc.setDrawColor(230, 234, 231);
      doc.line(ox, oy + 12.5, ox + 75, oy + 12.5);
    });

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(...MUTED);
    doc.text(
      `Posted for public reference • Barangay Casibarag Norte Digital Portal • ${fields.dateIssued}`,
      cx,
      pageH - 18,
      { align: 'center' },
    );

    const filename = 'barangay-casibarag-norte-info-directory.pdf';
    doc.save(filename);
    return filename;
  }

  // Certificate title
  const applicant = (fields.fullName.trim() || '[APPLICANT FULL NAME]').toUpperCase();
  y += 12;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(19);
  doc.setTextColor(...EMERALD);
  doc.text(fields.title, cx, y, { align: 'center' });
  const titleW = doc.getTextWidth(fields.title);
  doc.setDrawColor(...GOLD);
  doc.setLineWidth(1.2);
  doc.line(cx - titleW / 2 - 4, y + 2.5, cx + titleW / 2 + 4, y + 2.5);

  y += 18;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(...CHARCOAL);
  doc.text('TO WHOM IT MAY CONCERN:', 22, y);

  y += 11;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11.5);
  doc.setTextColor(...CHARCOAL);

  const paragraphs: string[] = [];
  if (fields.template === 'clearance') {
    paragraphs.push(
      `        This is to certify that ${applicant}, of legal age, ${fields.civilStatus.toLowerCase()}, Filipino citizen, is a bonafide resident of ${fields.purok}, ${fields.address}.`,
    );
    paragraphs.push(
      '        Based on records available in this office, the above-named person is known to be of good moral character and has no derogatory record or pending administrative/civil case filed before the Lupong Tagapamayapa as of this date.',
    );
    paragraphs.push(
      `        This clearance is issued upon the request of the subject for ${fields.purpose || 'general / legal purposes'}.`,
    );
  } else if (fields.template === 'indigency') {
    paragraphs.push(
      `        This is to certify that ${applicant}, of legal age, ${fields.civilStatus.toLowerCase()}, and a resident of ${fields.purok}, ${fields.address}, belongs to an indigent family in this barangay whose household income is barely sufficient to meet basic daily needs.`,
    );
    paragraphs.push(
      `        This Certificate of Indigency is issued free of charge to support the applicant's request for ${fields.purpose || 'medical / educational assistance'}.`,
    );
  } else if (fields.template === 'residency') {
    paragraphs.push(
      `        This is to certify that ${applicant}, Filipino citizen, has been a peaceful and law-abiding resident of ${fields.purok}, ${fields.address} for the past ${fields.ageOrYears || '___'} years.`,
    );
    paragraphs.push(
      `        This certification is issued upon the request of the interested party for ${fields.purpose || 'official residency verification'}.`,
    );
  } else if (fields.template === 'business') {
    paragraphs.push(
      `        Pursuant to the Local Government Code of 1991 (RA 7160), Barangay Business Clearance is hereby granted to ${(fields.businessName.trim() || '[BUSINESS NAME]').toUpperCase()}, engaged in ${fields.businessType}, owned and operated by ${applicant}, located at ${fields.purok}, ${fields.address}.`,
    );
    paragraphs.push(
      `        Issued for ${fields.purpose || 'Business Permit Application / Renewal'}, subject to compliance with existing barangay ordinances, sanitation, and safety regulations.`,
    );
  } else {
    paragraphs.push(
      `        This is to certify that ${applicant}, of legal age, ${fields.civilStatus.toLowerCase()}, residing at ${fields.purok}, ${fields.address}, is duly recognized by this Office as a bonafide resident of Barangay Casibarag Norte, Cabagan, Isabela.`,
    );
    paragraphs.push(
      `        This certification is issued upon the request of the above-named resident for ${fields.purpose || 'special endorsement purposes'}.`,
    );
  }

  paragraphs.push(
    `        Issued this ${fields.dateIssued} at the Barangay Hall of Casibarag Norte, Municipality of Cabagan, Province of Isabela, Philippines.`,
  );

  const textWidth = pageW - 44;
  for (const p of paragraphs) {
    const lines = doc.splitTextToSize(p, textWidth) as string[];
    doc.text(lines, 22, y, { lineHeightFactor: 1.55 });
    y += lines.length * 7.2 + 6;
  }

  // Signature Blocks
  const sigY = Math.max(y + 22, 200);
  doc.setDrawColor(60, 60, 60);
  doc.setLineWidth(0.5);

  // Applicant signature (left)
  doc.line(25, sigY, 85, sigY);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(...CHARCOAL);
  doc.text(applicant.slice(0, 32), 55, sigY + 5, { align: 'center' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...MUTED);
  doc.text("Applicant's Signature / Thumbmark", 55, sigY + 9.5, { align: 'center' });

  // Punong Barangay signature (right)
  doc.line(pageW - 92, sigY, pageW - 24, sigY);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(...EMERALD);
  doc.text(fields.punongName.toUpperCase(), pageW - 58, sigY + 5.5, { align: 'center' });
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(...CHARCOAL);
  doc.text('Punong Barangay', pageW - 58, sigY + 10, { align: 'center' });

  // Reference Footer inside border
  const footY = pageH - 42;
  doc.setDrawColor(205, 212, 208);
  doc.setLineWidth(0.4);
  doc.line(20, footY, pageW - 20, footY);

  doc.setFont('courier', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(65, 65, 65);
  doc.text(`CTC / Cedula No.: ${fields.ctcNumber || '__________________'}`, 22, footY + 7);
  doc.text(`O.R. No.:         ${fields.orNumber || '__________________'}`, 22, footY + 12.5);
  doc.text(`Ref / Tracking:   ${fields.trackingCode}`, 22, footY + 18);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(...EMERALD);
  doc.text(fields.secretaryName, pageW - 22, footY + 8, { align: 'right' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...MUTED);
  doc.text('Attested by: Barangay Secretary', pageW - 22, footY + 12.5, { align: 'right' });
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(7.5);
  doc.text('Not valid without official Barangay dry seal', pageW - 22, footY + 18, { align: 'right' });

  const filename = `${safeFileSlug(fields.template)}-${safeFileSlug(fields.trackingCode || 'bcn')}.pdf`;
  doc.save(filename);
  return filename;
}

export async function downloadTrackingSlipPdf(app: Partial<ApplicationItem>): Promise<string> {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageW = doc.internal.pageSize.getWidth();
  const sealPng = await getSealPngDataUrl();
  let y = drawCertificateFrameAndHeader(doc, sealPng, app.trackingCode || 'BCN');

  y += 12;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(17);
  doc.setTextColor(...EMERALD);
  doc.text('APPLICATION TRACKING SLIP', pageW / 2, y, { align: 'center' });

  y += 14;
  const rows: Array<[string, string]> = [
    ['Tracking Code', app.trackingCode || '—'],
    ['Applicant', app.applicantName || '—'],
    ['Purok', app.purok || '—'],
    ['Document Type', app.serviceType || '—'],
    ['Purpose', app.purpose || '—'],
    ['Reference Fee', app.feeLabel || '—'],
    ['Current Status', app.status || '—'],
    ['Barangay Remarks', app.adminRemarks || 'In queue for processing.'],
  ];

  rows.forEach(([label, val]) => {
    doc.setFillColor(245, 247, 244);
    doc.rect(22, y - 5, 48, 10, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(...EMERALD);
    doc.text(label, 25, y + 1.5);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(...CHARCOAL);
    const wrapped = doc.splitTextToSize(val, pageW - 98) as string[];
    doc.text(wrapped, 74, y + 1.5);
    doc.setDrawColor(225, 230, 227);
    doc.line(22, y + 6.5 + Math.max(0, wrapped.length - 1) * 4.5, pageW - 22, y + 6.5 + Math.max(0, wrapped.length - 1) * 4.5);
    y += 11 + Math.max(0, wrapped.length - 1) * 4.5;
  });

  doc.setFont('helvetica', 'italic');
  doc.setFontSize(9);
  doc.setTextColor(...MUTED);
  doc.text(
    'Please bring this tracking slip and one valid government-issued ID when claiming your document.',
    pageW / 2,
    y + 12,
    { align: 'center' },
  );

  const filename = `tracking-slip-${safeFileSlug(app.trackingCode || 'bcn')}.pdf`;
  doc.save(filename);
  return filename;
}

export async function downloadAnnouncementPdf(item: AnnouncementItem): Promise<string> {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageW = doc.internal.pageSize.getWidth();
  const sealPng = await getSealPngDataUrl();
  let y = drawCertificateFrameAndHeader(doc, sealPng, `ANN-${item.id}`);

  y += 12;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(...GOLD_DARK);
  doc.text(`${item.category.toUpperCase()}  •  ${item.publishedDate}`, 22, y);

  y += 9;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(17);
  doc.setTextColor(...EMERALD);
  const titleLines = doc.splitTextToSize(item.title, pageW - 44) as string[];
  doc.text(titleLines, 22, y);
  y += titleLines.length * 8 + 4;

  doc.setFont('helvetica', 'italic');
  doc.setFontSize(9.5);
  doc.setTextColor(...MUTED);
  doc.text(`Issued by: ${item.authorName}`, 22, y);
  y += 10;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  doc.setTextColor(...CHARCOAL);
  const bodyLines = doc.splitTextToSize(item.content, pageW - 44) as string[];
  doc.text(bodyLines, 22, y, { lineHeightFactor: 1.5 });

  const filename = `announcement-${safeFileSlug(item.title)}.pdf`;
  doc.save(filename);
  return filename;
}

export async function downloadProjectBriefPdf(item: ProjectItem): Promise<string> {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageW = doc.internal.pageSize.getWidth();
  const sealPng = await getSealPngDataUrl();
  let y = drawCertificateFrameAndHeader(doc, sealPng, `PRJ-${item.id}`);

  y += 12;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(...GOLD_DARK);
  doc.text(`COMMUNITY PROJECT BRIEF  •  ${item.category.toUpperCase()}`, 22, y);

  y += 9;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.setTextColor(...EMERALD);
  const tLines = doc.splitTextToSize(item.title, pageW - 44) as string[];
  doc.text(tLines, 22, y);
  y += tLines.length * 8 + 6;

  const meta: Array<[string, string]> = [
    ['Status', item.status],
    ['Estimated Progress', `${item.progressPercent}%`],
    ['Location', item.location],
    ['Budget Reference', item.budgetLabel],
    ['Implementing Unit', item.contractorLabel],
    ['Target Completion', item.targetDate],
  ];

  meta.forEach(([k, v]) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(...EMERALD);
    doc.text(`${k}:`, 22, y);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(...CHARCOAL);
    doc.text(v, 68, y);
    y += 7;
  });

  y += 6;
  doc.setDrawColor(...GOLD);
  doc.line(22, y, pageW - 22, y);
  y += 9;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  doc.setTextColor(...CHARCOAL);
  const descLines = doc.splitTextToSize(item.description, pageW - 44) as string[];
  doc.text(descLines, 22, y, { lineHeightFactor: 1.5 });

  const filename = `project-${safeFileSlug(item.title)}.pdf`;
  doc.save(filename);
  return filename;
}
