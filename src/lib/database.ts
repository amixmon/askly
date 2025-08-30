/**
 * Database configuration for Mini App
 * Reuses the existing bot database structure
 */

import mysql from 'mysql2/promise';

// Import shared configuration
const appConfig = require('../../config.js');

// Using the same database configuration as the bot
const config = {
  host: appConfig.database.host,
  port: appConfig.database.port,
  user: appConfig.database.user,
  password: appConfig.database.password,
  database: appConfig.database.name,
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
