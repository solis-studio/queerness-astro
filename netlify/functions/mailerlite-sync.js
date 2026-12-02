// Netlify Forms sends every form submission here as an "Outgoing webhook"
// notification (configured in the Netlify dashboard, not in code — see
// Site configuration > Forms > Form notifications). We only forward the
// forms we actually want feeding MailerLite; everything else is ignored.
//
// Custom fields used below (tour, trip, wpath_interests) must exist in
// MailerLite first — Subscribers > Fields > add a field with that exact
// key — otherwise MailerLite will reject or silently drop unknown fields.
const SYNCED_FORMS = new Set(['contact', 'camp-queerness-waitlist', 'work-with-me', 'wpath-2026', 'wpath-camp-info', 'wpath-guidebook', 'join-activity']);

// Group IDs each form's subscribers get added to, so MailerLite automations
// (triggered on "subscriber joins group") can send the right thank-you email.
const FORM_GROUPS = {
  contact: ['197907418221380958'], // Tour Inquiries
  'camp-queerness-waitlist': ['198417408306709811'], // Camp Queerness Waitlist
  'wpath-2026': ['197907562547381585'], // WPATH Inquiries
  'wpath-camp-info': ['200837699321464245'], // WPATH Camp Interest
  'wpath-guidebook': ['200837699321464245'], // WPATH attendees who want the free Tulum guidebook code (same group for now)
  'join-activity': ['201059260753249618'], // Activity Invites
};

// Camp info call requests also become a to-do in Santi's Notion "Brain Dump".
// Needs NOTION_TOKEN in Netlify (Site configuration > Environment variables) and
// the Brain Dump database shared with that Notion integration.
const NOTION_TODO_DB = '91f9501d68654d2bb731848b2d777785';

async function addWaitlistTodo(data) {
  const token = process.env.NOTION_TOKEN;
  if (!token) return;
  const name = [data['first-name'], data['last-name']].filter(Boolean).join(' ') || data.email || 'Someone';
  const camp = [].concat(data.camp || []).join(', ') || 'no camp picked';
  const lines = [
    ['Camp', camp],
    ['Email', data.email],
    ['Phone', data.phone],
    ['Pronouns', data.pronouns],
    ['Call times', data['call-times']],
    ['Dates', data.dates],
    ['How many', data['group-size']],
    ['Excited about', data.reason],
  ].filter(([, v]) => v);
  const text = (content) => [{ type: 'text', text: { content: String(content).slice(0, 1900) } }];
  try {
    const res = await fetch('https://api.notion.com/v1/pages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
        'Notion-Version': '2022-06-28',
      },
      body: JSON.stringify({
        parent: { database_id: NOTION_TODO_DB },
        properties: {
          Task: { title: text(`Camp info call: ${name} (${camp})`) },
          Business: { select: { name: 'Queer Experiences' } },
          Quadrant: { select: { name: '1 · Do now' } },
          'Why it matters': { select: { name: '💰 Converts clients' } },
          Owner: { select: { name: 'Santi' } },
          Due: { date: { start: new Date().toISOString().slice(0, 10) } },
        },
        children: lines.map(([k, v]) => ({
          object: 'block',
          type: 'paragraph',
          paragraph: { rich_text: text(`${k}: ${v}`) },
        })),
      }),
    });
    if (!res.ok) console.error('Notion to-do failed:', res.status, await res.text());
  } catch (err) {
    // A Notion problem must never stop the email signup.
    console.error('Notion to-do failed:', err);
  }
}

function wpathInterests(data) {
  const labels = {
    'date-cooking-class': 'Cooking class',
    'date-roma-condesa': 'Roma market and queer dinner',
    'date-polanco-food': 'Polanco food tour',
    'date-market': 'Market',
    'date-mezcal': 'Mezcal',
    'date-sapphic-shopping': 'Sapphic, trans and non-binary brunch',
    'date-custom': 'Custom tour',
  };
  return Object.entries(labels)
    .filter(([key]) => data[key])
    .map(([key, label]) => `${label}: ${data[key]}`)
    .join(' | ');
}

export async function handler(event) {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method Not Allowed' };
  }

  let payload;
  try {
    payload = JSON.parse(event.body);
  } catch {
    return { statusCode: 400, body: 'Invalid JSON' };
  }

  const formName = payload.form_name || payload.data?.['form-name'];
  if (!SYNCED_FORMS.has(formName)) {
    return { statusCode: 200, body: 'Skipped (form not synced)' };
  }

  const data = payload.data || {};
  if (formName === 'camp-queerness-waitlist') await addWaitlistTodo(data);

  const apiKey = process.env.MAILERLITE_API_KEY;
  if (!apiKey) {
    console.error('MAILERLITE_API_KEY is not set');
    return { statusCode: 500, body: 'Missing MailerLite API key' };
  }

  const email = data.email;
  if (!email) {
    return { statusCode: 200, body: 'Skipped (no email)' };
  }

  const name = [data['first-name'], data['last-name']].filter(Boolean).join(' ');

  // Which tour/trip this person wants, so you can filter MailerLite's
  // subscriber list down to just the people interested in one tour and
  // send them a targeted confirmation + deposit-link email.
  let interest;
  if (formName === 'contact') {
    interest = Array.isArray(data.tour) ? data.tour.join(', ') : data.tour;
  } else if (formName === 'wpath-2026') {
    interest = wpathInterests(data);
  }

  const fields = { name: name || undefined, last_name: data['last-name'] || undefined };
  if (formName === 'contact') fields.tour = interest || undefined;
  if (formName === 'wpath-2026') fields.wpath_interests = interest || undefined;
  if (formName === 'camp-queerness-waitlist') {
    fields.phone = data.phone || undefined;
    fields.camp_group_size = data['group-size'] || undefined;
    const camps = Array.isArray(data.camp) ? data.camp.join(', ') : data.camp;
    fields.camp_reason = [camps && `Camps: ${camps}`, data.reason].filter(Boolean).join(' | ') || undefined;
  }

  const groups = FORM_GROUPS[formName];

  const res = await fetch('https://connect.mailerlite.com/api/subscribers', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({ email, fields, groups }),
  });

  if (!res.ok) {
    const errText = await res.text();
    console.error('MailerLite sync failed:', res.status, errText);
    return { statusCode: 502, body: 'MailerLite sync failed' };
  }

  return { statusCode: 200, body: 'Synced' };
}
