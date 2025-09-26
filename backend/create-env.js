import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const envContent = `PORT=4000
NODE_ENV=development
JWT_SECRET=change_this_development_secret_${Date.now()}

DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=yourpassword
DB_NAME=voting_system

RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX=200
`;

const envPath = path.join(__dirname, '.env');

if (!fs.existsSync(envPath)) {
  fs.writeFileSync(envPath, envContent);
  console.log('✅ Created .env file with default values');
  console.log('⚠️  Please update DB_PASSWORD and other values as needed');
} else {
  console.log('ℹ️  .env file already exists');
}
