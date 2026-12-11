// Checks whether Ale is ready for the exam and sends one Telegram message the first time she is.
// Run from cron as the API user:  node ready.js            (checks; sends once when ready)
//                                 node ready.js --test     (sends a test message)
//                                 node ready.js --status   (prints the numbers, sends nothing)
// Telegram settings come from the environment (TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID), e.g. a file
// loaded by cron, kept outside the repo.
const fs = require('fs'), path = require('path'), vm = require('vm');

const DATA = process.env.AZMATH_DATA || '/var/lib/azmath-api';
const PLAN_JS = process.env.AZMATH_PLAN || path.join(__dirname, '../grade6/training/plan.js');
const ctx = {}; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(PLAN_JS, 'utf8') + ';this.PLAN=PLAN;this.examReady=examReady;', ctx);

// Ready = every topic in the plan is "exam ready" (last 3 exam-level answers right, no hints) AND
// over the last 14 days at least 40 exam-level answers with 80%+ right, at least 10 of them in English
// (the real exam was in English) with 75%+ right, on at least 5 different days.
const RULE = { days: 14, minAnswers: 40, minPct: 0.8, minEn: 10, minEnPct: 0.75, minDays: 5 };

function check(sessions, now = Date.now()) {
  const topics = [...new Set(Object.values(ctx.PLAN).flatMap(p => p.topics))];
  const notReady = topics.filter(t => !ctx.examReady(sessions, t));
  const since = now - RULE.days * 864e5;
  const recent = sessions.filter(s => new Date(s.at) >= since);
  const exam = recent.flatMap(s => s.answers).filter(a => (a.level || 2) === 2);
  const good = l => l.filter(a => a.ok && !a.hint).length;   // a hinted question counts as wrong
  const en = exam.filter(a => a.lang === 'en');
  const daysDone = new Set(recent.map(s => s.at.slice(0, 10))).size;
  const stats = {
    notReady, answers: exam.length, pct: exam.length ? good(exam) / exam.length : 0,
    en: en.length, enPct: en.length ? good(en) / en.length : 0, days: daysDone,
  };
  stats.ready = !notReady.length && stats.answers >= RULE.minAnswers && stats.pct >= RULE.minPct &&
    stats.en >= RULE.minEn && stats.enPct >= RULE.minEnPct && stats.days >= RULE.minDays;
  return stats;
}

async function telegram(text) {
  const { TELEGRAM_BOT_TOKEN: tok, TELEGRAM_CHAT_ID: chat } = process.env;
  if (!tok || !chat) throw new Error('TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID not set');
  const r = await fetch(`https://api.telegram.org/bot${tok}/sendMessage`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: chat, text }),
  });
  if (!r.ok) throw new Error('telegram ' + r.status);
}

async function main() {
  const arg = process.argv[2];
  if (arg === '--test') return telegram('Tes dari AzMath: notifikasi siap ujian Ale tersambung.');
  let sessions = [];
  try { sessions = fs.readFileSync(path.join(DATA, 'sessions.jsonl'), 'utf8').split('\n').filter(Boolean).map(JSON.parse); } catch {}
  const s = check(sessions);
  if (arg === '--status') return console.log(JSON.stringify(s, null, 1));
  const flag = path.join(DATA, 'ready.sent');
  if (!s.ready || fs.existsSync(flag)) return;
  await telegram(`Ale sudah siap ujian matematika menurut AzMath.\n` +
    `• Semua topik latihan: 3 soal level UAS terakhir benar tanpa petunjuk\n` +
    `• ${RULE.days} hari terakhir: ${Math.round(s.pct * 100)}% benar dari ${s.answers} soal level UAS, ` +
    `${Math.round(s.enPct * 100)}% benar dari ${s.en} soal bahasa Inggris\n• ${s.days} hari latihan.\n` +
    `Rincian ada di laporan orang tua: azmath.my.id/grade6/training/`);
  fs.writeFileSync(flag, new Date().toISOString(), { mode: 0o600 });   // only once
}
if (require.main === module) main().catch(e => { console.error(e.message); process.exit(1); });
module.exports = { check, RULE };
