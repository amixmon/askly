/**
 * Database configuration for Mini App
 * Reuses the existing bot database structure
 */

import mysql from 'mysql2/promise';

const config = {
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '3306'),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'askly',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
};

// Create connection pool
const pool = mysql.createPool(config);

export default pool;

// Helper function to execute queries
export async function executeQuery(query: string, params: any[] = []) {
  try {
    const [rows] = await pool.execute(query, params);
    return rows;
  } catch (error) {
    console.error('Database query error:', error);
    throw error;
  }
}

// Helper function to get a single row
export async function getOne(query: string, params: any[] = []) {
  const rows = await executeQuery(query, params) as any[];
  return rows[0] || null;
}

// Helper function to get multiple rows
export async function getMany(query: string, params: any[] = []) {
  return await executeQuery(query, params) as any[];
}
