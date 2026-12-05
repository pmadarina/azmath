// AzMath training API: login + practice results. No dependencies.
// Data lives in AZMATH_DATA, which must stay OUTSIDE the web root and the git repo.
const http = require('http'), fs = require('fs'), path = require('path'), crypto = require('crypto');

const DATA = process.env.AZMATH_DATA || '/var/lib/azmath-api';
const PORT = +(process.env.PORT || 8092);
const SECURE = process.env.INSECURE_COOKIE ? '' : ' Secure;';
const DAYS = 60;
const USERS = () => path.join(DATA, 'users.json');
const LOG = () => path.join(DATA, 'sessions.jsonl');

const readUsers = () => { try { return JSON.parse(fs.readFileSync(USERS(), 'utf8')); } catch { return {}; } };
const readSessions = () => {
  try { return fs.readFileSync(LOG(), 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l)); }
  catch (e) { if (e.code === 'ENOENT') return []; throw e; }
};
const hash = (pw, salt) => crypto.scryptSync(pw, salt, 32).toString('hex');

function secret() {
  const f = path.join(DATA, 'secret');
  if (!fs.existsSync(f)) fs.writeFileSync(f, crypto.randomBytes(32).toString('hex'), { mode: 0o600 });
  return fs.readFileSync(f, 'utf8');
}
const sign = s => crypto.createHmac('sha256', secret()).update(s).digest('base64url');
// the password hash is part of the signature, so changing a password logs old cookies out
const token = (name, u) => {
  const body = `${name}.${Date.now() + DAYS * 864e5}`;
  return `${body}.${sign(body + u.hash)}`;
};
function whoami(req) {
  const m = /(?:^|;\s*)azs=([a-z0-9]+)\.(\d+)\.([\w-]+)/.exec(req.headers.cookie || '');
  if (!m) return null;
  const [, name, exp, sig] = m, users = readUsers();
  if (!Object.hasOwn(users, name) || +exp < Date.now()) return null;
  const want = Buffer.from(sign(`${name}.${exp}` + users[name].hash)), got = Buffer.from(sig);
  return want.length === got.length && crypto.timingSafeEqual(want, got) ? { name, role: users[name].role } : null;
}

const fails = new Map(); // ip -> [timestamps]
const recentFails = ip => (fails.get(ip) || []).filter(t => Date.now() - t < 15 * 60e3);

function send(res, code, obj, headers) {
  res.writeHead(code, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...headers });
  res.end(JSON.stringify(obj));
}
function body(req) {
  return new Promise((ok, no) => {
    let s = '';
    req.on('data', d => { s += d; if (s.length > 20000) { no(new Error('too big')); req.destroy(); } });
    req.on('end', () => { try { ok(JSON.parse(s)); } catch (e) { no(e); } });
    req.on('error', no);
  });
}

// keep only the fields we expect, so nothing else ends up in the log
function cleanSession(b, user) {
  if (!b || typeof b.id !== 'string' || !/^[a-z0-9-]{8,40}$/.test(b.id)) return null;
  if (!Array.isArray(b.answers) || !b.answers.length || b.answers.length > 30) return null;
  const answers = [];
  for (const a of b.answers) {
    if (!a || typeof a.topic !== 'string' || !/^[a-z0-9_]{2,40}$/.test(a.topic)) return null;
    const num = v => (typeof v === 'string' && /^[-−\d.,]{1,20}$/.test(v) ? v : undefined);
    answers.push({
      topic: a.topic, ok: a.ok === true, hint: a.hint === true,
      lang: a.lang === 'id' ? 'id' : 'en',
      level: a.level === 1 ? 1 : 2, typed: num(a.typed), key: num(a.key),
      sec: Math.max(0, Math.min(3600, Math.round(+a.sec) || 0)),
    });
  }
  return { id: b.id, user, at: new Date().toISOString(), plan: String(b.plan || '').slice(0, 40), answers };
}

async function handle(req, res) {
  const url = req.url.split('?')[0], ip = req.headers['x-real-ip'] || req.socket.remoteAddress;

  if (req.method === 'POST' && url === '/api/login') {
    if (recentFails(ip).length >= 10) return send(res, 429, { error: 'too many tries' });
    const b = await body(req), users = readUsers();
    const name = String(b?.user || '').toLowerCase(), u = Object.hasOwn(users, name) ? users[name] : null;
    if (!u || hash(String(b?.password || ''), u.salt) !== u.hash) {
      fails.set(ip, [...recentFails(ip), Date.now()]);
      return send(res, 401, { error: 'wrong login' });
    }
    return send(res, 200, { name, role: u.role },
      { 'Set-Cookie': `azs=${token(name, u)}; Path=/api; HttpOnly;${SECURE} SameSite=Strict; Max-Age=${DAYS * 86400}` });
  }
  if (req.method === 'POST' && url === '/api/logout')
    return send(res, 200, {}, { 'Set-Cookie': `azs=; Path=/api; HttpOnly;${SECURE} SameSite=Strict; Max-Age=0` });

  const me = whoami(req);
  if (!me) return send(res, 401, { error: 'login first' });

  if (req.method === 'GET' && url === '/api/me') return send(res, 200, me);

  if (req.method === 'POST' && url === '/api/session') {
    if (me.role !== 'child') return send(res, 403, { error: 'only the child account records practice' });
    const s = cleanSession(await body(req), me.name);
    if (!s) return send(res, 400, { error: 'bad data' });
    if (!readSessions().some(x => x.id === s.id && x.user === s.user)) // a retry is not a second session
      fs.appendFileSync(LOG(), JSON.stringify(s) + '\n', { mode: 0o600 });
    return send(res, 200, { saved: true });
  }
  if (req.method === 'GET' && url === '/api/sessions') {
    const all = readSessions();
    return send(res, 200, me.role === 'parent' ? all : all.filter(s => s.user === me.name));
  }
  send(res, 404, { error: 'not found' });
}

const server = http.createServer((req, res) => handle(req, res).catch(e => {
  console.error(e.message);
  if (!res.headersSent) send(res, 400, { error: 'bad request' });
}));

if (require.main === module) {
  fs.mkdirSync(DATA, { recursive: true, mode: 0o700 });
  server.listen(PORT, '127.0.0.1', () => console.log('azmath api on', PORT));
}
module.exports = { server, hash, DATA };
