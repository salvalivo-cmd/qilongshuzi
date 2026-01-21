const fs = require('fs');
const path = '.env.local';
const directUrl = "postgres://6cc6ea339360cbb33d86f2e8cbeff0a6a9eb49cc7cee4865a57c3543be088b7c:sk_c-DkEuenpDl3rE9Sx7qjD@db.prisma.io:5432/postgres?sslmode=require";

let content = "";
try {
    content = fs.readFileSync(path, 'utf8');
} catch (e) { }

const newLines = content.split(/\r?\n/).filter(line => {
    const l = line.trim();
    return !l.startsWith('DATABASE_URL=') &&
        !l.startsWith('PRISMA_DATABASE_URL=') &&
        !l.startsWith('POSTGRES_URL=') &&
        !l.startsWith('PRISMA_CLIENT_ENGINE_TYPE=') &&
        !l.startsWith('PRISMA_GENERATE_DATAPROXY=');
});

newLines.push(`DATABASE_URL="${directUrl}"`);
newLines.push(`PRISMA_CLIENT_ENGINE_TYPE=library`);
newLines.push(`PRISMA_GENERATE_DATAPROXY=false`);

fs.writeFileSync(path, newLines.join('\n'), 'utf8');
console.log('Cleaned .env.local');
