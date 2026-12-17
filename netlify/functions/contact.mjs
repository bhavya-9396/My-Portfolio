import { createHash } from 'node:crypto';

const fail = status => Response.json({sent: false}, {status});
const limits = {name: 100, email: 254, subject: 150, message: 4000};

export default async function contact(request) {
  if (request.method !== 'POST') return fail(405);
  if (!request.headers.get('content-type')?.startsWith('application/json')) return fail(415);
  const raw = await request.text();
  if (raw.length > 30000) return fail(413);
  let data;
  try { data = JSON.parse(raw); } catch { return fail(400); }
  if (!data || data.website) return fail(400);
  for (const [field, max] of Object.entries(limits)) {
    if (typeof data[field] !== 'string' || !data[field].trim() || data[field].length > max) return fail(400);
  }
  const {name, email, subject, message} = data;
  if (/[\r\n]/.test(name + subject) || !/^[^@\s<>,;]+@[^@\s<>,;]+\.[^@\s<>,;]+$/.test(email)) return fail(400);

  const key = process.env.RESEND_API_KEY;
  const from = process.env.CONTACT_FROM;
  if (!key || !from) return fail(503);
  const body = JSON.stringify({
    from, to: ['bhavyasaisreeguduri@gmail.com'], reply_to: email,
    subject: '[Portfolio] ' + subject,
    text: 'Name: ' + name + '\nEmail: ' + email + '\nSubject: ' + subject + '\n\n' + message
  });
  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST', body, signal: AbortSignal.timeout(9000),
      headers: {
        Authorization: 'Bearer ' + key,
        'Content-Type': 'application/json',
        'Idempotency-Key': createHash('sha256').update(body).digest('hex')
      }
    });
    if (!response.ok) return fail(response.status === 429 ? 429 : 502);
    const {id} = await response.json();
    return typeof id === 'string' && id ? Response.json({id}) : fail(502);
  } catch { return fail(502); }
}
