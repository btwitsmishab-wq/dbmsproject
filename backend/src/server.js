import app from './app.js';
import { createPoolAndTestConnection } from './services/db.js';

const port = process.env.PORT || 4000;

async function start() {
  try {
    await createPoolAndTestConnection();
    
    const server = app.listen(port, () => {
      console.log(`✅ API listening on http://localhost:${port}`);
      console.log(`📊 Health check: http://localhost:${port}/api/health`);
    });

    server.on('error', (err) => {
      if (err.code === 'EADDRINUSE') {
        console.error(`❌ Port ${port} is already in use!`);
        console.error('💡 Solutions:');
        console.error('   1. Kill the process using the port:');
        console.error(`      netstat -ano | findstr :${port}`);
        console.error(`      taskkill /PID <PID> /F`);
        console.error('   2. Or change the port in .env file:');
        console.error(`      PORT=${port + 1}`);
        process.exit(1);
      } else {
        console.error('❌ Server error:', err.message);
        process.exit(1);
      }
    });

  } catch (err) {
    console.error('❌ Failed to start server:', err.message);
    process.exit(1);
  }
}

start();
