import { NextRequest, NextResponse } from 'next/server';
import nodemailer from 'nodemailer';

// Simple in-memory rate limiting
const requestCounts = new Map<string, { count: number; resetTime: number }>();

function getIp(request: NextRequest): string {
  return (
    request.headers.get('x-forwarded-for')?.split(',')[0].trim() ||
    request.headers.get('x-real-ip') ||
    'unknown'
  );
}

function checkRateLimit(ip: string, limit: number = 5): boolean {
  const key = `form:${ip}`;
  const now = Date.now();
  const record = requestCounts.get(key);

  if (!record || now > record.resetTime) {
    requestCounts.set(key, { count: 1, resetTime: now + 3600000 }); // 1 hour
    return true;
  }

  if (record.count < limit) {
    record.count++;
    return true;
  }

  return false;
}

function validateInput(
  sessionId: unknown,
  noCount: unknown,
  fullName: unknown,
  address: unknown,
  note: unknown
): { valid: boolean; error?: string } {
  if (typeof sessionId !== 'string' || sessionId.length === 0) {
    return { valid: false, error: 'Invalid sessionId' };
  }

  if (typeof noCount !== 'number' || noCount < 0) {
    return { valid: false, error: 'Invalid noCount' };
  }

  if (typeof fullName !== 'string' || fullName.length > 100) {
    return { valid: false, error: 'Invalid fullName' };
  }

  if (typeof address !== 'string' || !address.trim() || address.length > 500) {
    return { valid: false, error: 'Invalid address' };
  }

  if (typeof note !== 'string' || note.length > 300) {
    return { valid: false, error: 'Invalid note' };
  }

  return { valid: true };
}

async function sendEmail(
  sessionId: string,
  noCount: number,
  fullName: string,
  address: string,
  note: string,
  userAgent: string,
  ip: string
) {
  const {
    SMTP_HOST,
    SMTP_PORT,
    SMTP_SECURE,
    SMTP_USER,
    SMTP_PASS,
    MAIL_TO,
    MAIL_FROM,
  } = process.env;

  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
    throw new Error('Missing SMTP configuration');
  }

  const transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port: Number(SMTP_PORT || 587),
    secure: SMTP_SECURE === 'true',
    auth: {
      user: SMTP_USER,
      pass: SMTP_PASS,
    },
  });

  const timestamp = new Date();
  const localTime = timestamp.toLocaleString();
  const isoTime = timestamp.toISOString();

  const htmlContent = `
    <h2>📬 Valentine Address Submitted</h2>
    <p><strong>Timestamp (Local):</strong> ${localTime}</p>
    <p><strong>Timestamp (ISO):</strong> ${isoTime}</p>
    <p><strong>Session ID:</strong> ${sessionId}</p>
    <p><strong>No Button Clicks:</strong> ${noCount}</p>
    ${fullName ? `<p><strong>Full Name:</strong> ${fullName}</p>` : ''}
    <p><strong>Address:</strong></p>
    <pre style="background: #f5f5f5; padding: 10px; border-radius: 5px;">${address}</pre>
    ${note ? `<p><strong>Note:</strong></p><pre style="background: #f5f5f5; padding: 10px; border-radius: 5px;">${note}</pre>` : ''}
    <p><strong>User Agent:</strong> ${userAgent}</p>
    <p><strong>IP Address:</strong> ${ip}</p>
  `;

  const textContent = `
Valentine Address Submitted

Timestamp (Local): ${localTime}
Timestamp (ISO): ${isoTime}
Session ID: ${sessionId}
No Button Clicks: ${noCount}
${fullName ? `Full Name: ${fullName}` : ''}
Address:
${address}
${note ? `Note:\n${note}` : ''}
User Agent: ${userAgent}
IP Address: ${ip}
  `.trim();

  await transporter.sendMail({
    from: MAIL_FROM || SMTP_USER,
    to: MAIL_TO || 'mabileaunadir@gmail.com',
    subject: '📬 Valentine address submitted',
    html: htmlContent,
    text: textContent,
  });
}

export async function POST(request: NextRequest) {
  try {
    const ip = getIp(request);

    // Rate limiting
    if (!checkRateLimit(ip, 5)) {
      return NextResponse.json(
        { error: 'Too many requests' },
        { status: 429 }
      );
    }

    // Parse request body
    const body = await request.json();
    const { sessionId, noCount, fullName = '', address = '', note = '' } = body;

    // Validate input
    const validation = validateInput(sessionId, noCount, fullName, address, note);
    if (!validation.valid) {
      return NextResponse.json(
        { error: validation.error || 'Validation failed' },
        { status: 400 }
      );
    }

    // Get user agent
    const userAgent = request.headers.get('user-agent') || 'Unknown';

    // Send email (best effort - don't fail the form submission if email fails)
    try {
      await sendEmail(sessionId, noCount, fullName, address, note, userAgent, ip);
    } catch (emailError) {
      console.warn('Non-critical: Failed to send email notification:', emailError instanceof Error ? emailError.message : emailError);
      // Continue anyway - form is still valid
    }

    return NextResponse.json(
      { success: true, message: 'Address received! 💝' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error in valentine endpoint:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

