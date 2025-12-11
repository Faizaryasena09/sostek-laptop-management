// lib/db.js
import mysql from 'mysql2/promise';

export async function query({ query, values = [] }) {
  const dbconnection = await mysql.createConnection({
    host: '127.0.0.1',
    port: 3306,
    database: 'mysql', // it's better to use a specific database
    user: 'root',
    password: '1234',
  });

  try {
    const [results] = await dbconnection.execute(query, values);
    dbconnection.end();
    return results;
  } catch (error) {
    throw Error(error.message);
    return { error };
  }
}
