const fs = require('fs');
const content = fs.readFileSync('.env.local', 'utf8');
const lines = content.split(/\r?\n/);
const filtered = lines.filter(l =>
    !l.startsWith('DATABASE_URL=') &&
    !l.startsWith('PRISMA_DATABASE_URL=') &&
    !l.startsWith('PRISMA_CLIENT_ENGINE_TYPE=')
);
filtered.push('DATABASE_URL="postgres://6cc6ea339360cbb33d86f2e8cbeff0a6a9eb49cc7cee4865a57c3543be088b7c:sk_c-DkEuenpDl3rE9Sx7qjD@db.prisma.io:5432/postgres?sslmode=require"');
filtered.push('PRISMA_CLIENT_ENGINE_TYPE=library');
fs.writeFileSync('.env.local', filtered.join('\n'), 'utf8');
console.log('.env.local updated');
