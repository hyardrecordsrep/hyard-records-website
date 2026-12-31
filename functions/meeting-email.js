// The report after every Hyard meeting (and the weekly one on Sundays), sent to the owner from
// business@hyardrecords.com. Same look as the demo emails: it uses their layout.
const { shell, block, quote, steps, esc, fmtDate, MONO, BODY } = require('./demo-emails.js');

const CONTACT = 'business@hyardrecords.com';
const str = (v, max = 1500) => String(v ?? '').trim().slice(0, max);
const list = (v, max = 12) => (Array.isArray(v) ? v : []).slice(0, max);
const lines = (v) => list(v).map((s) => str(s, 500)).filter(Boolean);

const bullets = (items) => items.map((s) => `
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
            <td width="24" style="padding:6px 0;vertical-align:top;color:#8a8a8a;font:14px/1.6 Helvetica,Arial,sans-serif;">–</td>
            <td style="padding:6px 0;color:#d6d6d6;font:14px/1.6 Helvetica,Arial,sans-serif;">${esc(s)}</td>
          </tr></table>`).join('');

const numbers = (stats) => `
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid #2a2a2a;">${stats.map((s) => `
            <tr>
              <td style="padding:12px 0;border-bottom:1px solid #2a2a2a;color:#d6d6d6;font:14px/1.5 Helvetica,Arial,sans-serif;">${esc(s.label)}</td>
              <td align="right" style="padding:12px 0 12px 12px;border-bottom:1px solid #2a2a2a;color:#ffffff;font:900 18px/1.2 'Arial Black',Helvetica,Arial,sans-serif;">${esc(s.value)}${s.before ? `<br><span style="color:#8a8a8a;font:12px/1.6 Helvetica,Arial,sans-serif;">${esc(s.before)}</span>` : ''}</td>
            </tr>`).join('')}
          </table>`;

const detail = (k, v) => (v ? `<p style="margin:10px 0 0;color:#d6d6d6;font:14px/1.6 Helvetica,Arial,sans-serif;"><strong style="color:#ffffff;">${esc(k)}:</strong> ${esc(v)}</p>` : '');
const person = (a) => `
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 12px;border:1px solid #2a2a2a;"><tr><td style="padding:18px 20px;">
            <p style="margin:0;color:#ffffff;font:900 18px/1.2 'Arial Black',Helvetica,Arial,sans-serif;text-transform:uppercase;">${esc(a.name)}</p>
            <p style="margin:6px 0 0;color:#8a8a8a;${MONO}">${esc(a.branch)}</p>
            ${a.stance ? `<p style="margin:12px 0 0;color:#ffffff;font:bold 15px/1.5 Helvetica,Arial,sans-serif;">${esc(a.stance)}</p>` : ''}
            <p style="margin:8px 0 0;color:#d6d6d6;${BODY}">${esc(a.opinion)}</p>
            ${detail('Went well', a.good)}${detail('Went wrong', a.wrong)}${detail('Risk', a.risk)}${detail('First step', a.next)}
          </td></tr></table>`;

function meetingReport(d, site) {
  site = site.replace(/\/$/, '');
  const weekly = d.kind === 'weekly';
  const topic = str(d.topic, 140) || 'Hyard meeting';
  const at = new Date(Number(d.at) || Date.now());
  const said = list(d.said, 30).map((a) => ({
    name: str(a.name, 40), branch: str(a.branch, 60), stance: str(a.stance, 160).replace(/^./, (c) => c.toUpperCase()),
    opinion: str(a.opinion), good: str(a.good, 600), wrong: str(a.wrong, 600), risk: str(a.risk, 600), next: str(a.next, 600),
  }));
  const missing = lines(d.missing);
  const stats = list(d.stats, 14).map((s) => ({ label: str(s.label, 60), value: str(s.value, 40), before: str(s.before, 80) })).filter((s) => s.label && s.value);
  const good = lines(d.good), wrong = lines(d.wrong), next = lines(d.next);
  const [summary, risk, split, verdict] = [d.summary, d.risk, d.split, d.verdict].map((v) => str(v));
  const subject = weekly ? `Hyard weekly meeting: ${topic}` : `Meeting report: ${topic}`;
  const rows = [
    ['Topic', topic, { plain: true }],
    ['Date', fmtDate(at, 'en')],
    ['Answered', `${said.length} of ${said.length + missing.length}`],
    ['No answer', missing.join(', '), { plain: true }],
  ];
  const closing = 'These are the opinions of AI agents, not market research. Nothing from this meeting gets done until you say yes in the main Hyard chat.';

  const html = shell({
    lang: 'en', site, title: subject, contact: CONTACT,
    preheader: summary.slice(0, 140),
    kicker: weekly ? 'Weekly meeting' : 'Meeting report',
    heading: weekly ? 'Your week<br>at Hyard' : 'What the<br>team said',
    intro: summary, rows,
    blocks: (stats.length ? block('The numbers', numbers(stats)) : '')
      + (good.length ? block('What went well', bullets(good)) : '')
      + (wrong.length ? block('What went wrong', bullets(wrong)) : '')
      + (risk ? block('Biggest risk', quote(risk)) : '')
      + (next.length ? block(weekly ? 'Next week' : 'Next steps', steps(next)) : '')
      + (split ? block('Where they disagree', `<p style="margin:0;color:#d6d6d6;${BODY}">${esc(split)}</p>`) : '')
      + (verdict ? block("James's verdict", quote(verdict)) : '')
      + block('What everyone said', said.map(person).join('')),
    closing,
  });

  const section = (title, items) => (items.length ? `${title.toUpperCase()}\n${items.join('\n')}\n` : '');
  const text = [
    subject, `${fmtDate(at, 'en')}, ${said.length} of ${said.length + missing.length} answered${missing.length ? ` (no answer: ${missing.join(', ')})` : ''}`, '', summary, '',
    section('The numbers', stats.map((s) => `${s.label}: ${s.value}${s.before ? ` (${s.before})` : ''}`)),
    section('What went well', good.map((s) => `- ${s}`)),
    section('What went wrong', wrong.map((s) => `- ${s}`)),
    section('Biggest risk', risk ? [risk] : []),
    section(weekly ? 'Next week' : 'Next steps', next.map((s, i) => `${i + 1}. ${s}`)),
    section('Where they disagree', split ? [split] : []),
    section("James's verdict", verdict ? [verdict] : []),
    section('What everyone said', said.map((a) => [`${a.name}, ${a.branch}: ${a.stance}`, a.opinion, a.good && `Went well: ${a.good}`, a.wrong && `Went wrong: ${a.wrong}`, a.risk && `Risk: ${a.risk}`, a.next && `First step: ${a.next}`, ''].filter((x) => x !== undefined && x !== false).join('\n'))),
    closing, '', 'Hyard Records · hyardrecords.com',
  ].join('\n').replace(/\n{3,}/g, '\n\n').trim();
  return { subject, html, text };
}

module.exports = { meetingReport, CONTACT };
