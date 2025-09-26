import mysql from 'mysql2/promise';

let pool;

export async function createPoolAndTestConnection() {
  if (pool) return pool;
  
  try {
    pool = mysql.createPool({
      host: process.env.DB_HOST || '127.0.0.1',
      port: Number(process.env.DB_PORT || 3306),
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'voting_system',
      connectionLimit: 10,
      waitForConnections: true,
      timezone: 'Z'
    });
    
    const conn = await pool.getConnection();
    await conn.ping();
    conn.release();
    console.log('✅ Database connected successfully');
    return pool;
  } catch (err) {
    console.error('❌ Database connection failed:', err.message);
    console.error('Please check:');
    console.error('1. MySQL is running');
    console.error('2. Database "voting_system" exists');
    console.error('3. User credentials in .env are correct');
    console.error('4. Tables are created (run schema.sql)');
    throw err;
  }
}

export async function query(sql, params = []) {
  if (!pool) await createPoolAndTestConnection();
  const [rows] = await pool.execute(sql, params);
  return rows;
}

export async function withTransaction(work) {
  if (!pool) await createPoolAndTestConnection();
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const result = await work(conn);
    await conn.commit();
    return result;
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

export async function logAudit({ userId = null, action, entity = null, entityId = null, meta = null, ip = null }) {
  const metaJson = meta ? JSON.stringify(meta) : null;
  await query(
    'INSERT INTO audit_log (user_id, action, entity, entity_id, meta, ip) VALUES (?,?,?,?,?,?)',
    [userId, action, entity, entityId, metaJson, ip]
  );
}



