// Create or change a login. The password is typed at the prompt, never passed on the command line.
//   node setpass.js ale child
//   node setpass.js ortu parent
const fs = require('fs'), path = require('path'), crypto = require('crypto'), readline = require('readline');
const { hash, DATA } = require('./server');

const [name, role] = process.argv.slice(2);
if (!/^[a-z0-9]{2,20}$/.test(name || '') || !['child', 'parent'].includes(role)) {
  console.log('Usage: node setpass.js <name: a-z 0-9> <child|parent>');
  process.exit(1);
}
const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
let muted = false;
rl._writeToOutput = s => { if (!muted) rl.output.write(s); };
rl.question(`New password for "${name}" (at least 6 characters): `, pw => {
  rl.close();
  console.log('');
  if (pw.length < 6) { console.log('Too short. Nothing changed.'); process.exit(1); }
  fs.mkdirSync(DATA, { recursive: true, mode: 0o700 });
  const file = path.join(DATA, 'users.json');
  let users = {};
  if (fs.existsSync(file)) users = JSON.parse(fs.readFileSync(file, 'utf8'));
  const salt = crypto.randomBytes(16).toString('hex');
  users[name] = { role, salt, hash: hash(pw, salt) };
  fs.writeFileSync(file, JSON.stringify(users), { mode: 0o600 });
  console.log('Saved.');
});
muted = true;
