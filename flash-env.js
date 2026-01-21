const fs = require('fs');
const path = '.env.local';

const directUrl = "postgres://6cc6ea339360cbb33d86f2e8cbeff0a6a9eb49cc7cee4865a57c3543be088b7c:sk_c-DkEuenpDl3rE9Sx7qjD@db.prisma.io:5432/postgres?sslmode=require";

const envContent = [
    `DATABASE_URL=${directUrl}`,
    `POSTGRES_URL=${directUrl}`,
    'AUTH_SECRET=lingxi-ai-secret-key-change-in-production',
    'NEXTAUTH_URL=http://localhost:3000',
    'WAVESPEED_API_KEY=01KF387ZQNRB2Y567VGZ93FBY0',
    'PRISMA_CLIENT_ENGINE_TYPE=library'
].join('\n');

fs.writeFileSync(path, envContent, 'utf8');
console.log('Flashed clean .env.local (no quotes)');
