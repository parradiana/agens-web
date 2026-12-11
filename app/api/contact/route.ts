import { NextResponse } from 'next/server';
import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

const MAX_BODY_BYTES = 16 * 1024;
const FIELD_LIMITS = { name: 100, company: 100, email: 254, subject: 150, message: 5000 };
const EMAIL_PATTERN = /^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/;

// Tope de envíos por dirección IP. Vive en memoria de cada instancia: frena ráfagas,
// y se complementa con una regla de límite de frecuencia en el firewall de Vercel.
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX_REQUESTS = 5;
const RATE_MAX_TRACKED_IPS = 1000;
const recentRequestsByIp = new Map<string, number[]>();

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** Devuelve el texto recortado de un campo, o `null` si no es un texto o supera el largo permitido. */
function readField(value: unknown, maxLength: number): string | null {
  if (value === undefined || value === null) {
    return '';
  }
  if (typeof value !== 'string') {
    return null;
  }
  const trimmed = value.trim();
  if (trimmed.length > maxLength) {
    return null;
  }
  return trimmed;
}

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (recentRequestsByIp.get(ip) ?? []).filter((time) => now - time < RATE_WINDOW_MS);

  if (recent.length >= RATE_MAX_REQUESTS) {
    recentRequestsByIp.set(ip, recent);
    return true;
  }

  if (recentRequestsByIp.size >= RATE_MAX_TRACKED_IPS) {
    recentRequestsByIp.clear();
  }
  recent.push(now);
  recentRequestsByIp.set(ip, recent);
  return false;
}

/** El formulario sólo se envía desde el propio sitio: se rechaza un pedido iniciado desde otro origen. */
function isCrossOrigin(request: Request): boolean {
  const origin = request.headers.get('origin');
  if (!origin) {
    return false;
  }
  try {
    return new URL(origin).host !== request.headers.get('host');
  } catch {
    return true;
  }
}

function badRequest() {
  return NextResponse.json({ error: 'Datos inválidos' }, { status: 400 });
}

export async function POST(request: Request) {
  try {
    if (isCrossOrigin(request)) {
      return NextResponse.json({ error: 'Origen no permitido' }, { status: 403 });
    }

    const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
    if (isRateLimited(ip)) {
      return NextResponse.json({ error: 'Demasiados envíos' }, { status: 429 });
    }

    const rawBody = await request.text();
    if (rawBody.length > MAX_BODY_BYTES) {
      return NextResponse.json({ error: 'Mensaje demasiado largo' }, { status: 413 });
    }

    let body: Record<string, unknown>;
    try {
      const parsed: unknown = JSON.parse(rawBody);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        return badRequest();
      }
      body = parsed as Record<string, unknown>;
    } catch {
      return badRequest();
    }

    // Campo trampa: las personas no lo ven; si llega completo lo llenó un bot y no se envía nada.
    if (typeof body.website === 'string' && body.website.trim()) {
      return NextResponse.json({ success: true });
    }

    const name = readField(body.name, FIELD_LIMITS.name);
    const company = readField(body.company, FIELD_LIMITS.company);
    const email = readField(body.email, FIELD_LIMITS.email);
    const subjectField = readField(body.subject, FIELD_LIMITS.subject);
    const message = readField(body.message, FIELD_LIMITS.message);

    if (
      name === null ||
      company === null ||
      email === null ||
      subjectField === null ||
      message === null
    ) {
      return badRequest();
    }

    if (!name || !email || !message) {
      return NextResponse.json({ error: 'Faltan campos requeridos' }, { status: 400 });
    }

    if (!EMAIL_PATTERN.test(email)) {
      return badRequest();
    }

    const to = process.env.CONTACT_EMAIL_TO;
    if (!to) {
      console.error('CONTACT_EMAIL_TO is not set');
      return NextResponse.json({ error: 'Error al enviar el email' }, { status: 500 });
    }

    // El asunto y el nombre van a encabezados del mail: se les quitan los saltos de línea
    const subject = subjectField.replace(/[\r\n]+/g, ' ');
    const senderName = name.replace(/[\r\n]+/g, ' ');

    const { error } = await resend.emails.send({
      from: 'Agens Web <noreply@agens.agency>',
      to,
      replyTo: email,
      subject: subject || `Nuevo mensaje de ${senderName}`,
      html: `
        <h2>Nuevo mensaje desde el formulario de contacto</h2>
        <p><strong>Nombre:</strong> ${escapeHtml(name)}</p>
        ${company ? `<p><strong>Empresa:</strong> ${escapeHtml(company)}</p>` : ''}
        <p><strong>Email:</strong> ${escapeHtml(email)}</p>
        ${subject ? `<p><strong>Asunto:</strong> ${escapeHtml(subject)}</p>` : ''}
        <p><strong>Mensaje:</strong></p>
        <p>${escapeHtml(message).replace(/\n/g, '<br>')}</p>
      `,
    });

    if (error) {
      console.error('Resend rejected the contact email:', error.name, error.message);
      return NextResponse.json({ error: 'Error al enviar el email' }, { status: 502 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error sending email:', error);
    return NextResponse.json({ error: 'Error al enviar el email' }, { status: 500 });
  }
}
