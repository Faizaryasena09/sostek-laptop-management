// lib/db.js
import mysql from 'mysql2/promise';

// --- IMPORTANT ---
// Please ensure you have a database named 'laptop_data' in your MariaDB.
// If not, you can create it with a query like: CREATE DATABASE laptop_data;

export async function query({ query, values = [] }) {
  const dbconnection = await mysql.createConnection({
    host: '127.0.0.1',
    port: 3306,
    database: 'laptop_data', // Using the specified 'laptop_data' database
    user: 'root',
    password: '1234',
  });

  try {
    const [results] = await dbconnection.execute(query, values);
    dbconnection.end();
    return results;
  } catch (error) {
    throw Error(error.message);
  }
}
