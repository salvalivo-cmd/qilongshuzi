const fs = require('fs');
const content = fs.readFileSync('.env.local', 'utf8');
console.log('--- .env.local content ---');
console.log(content);
console.log('--------------------------');
