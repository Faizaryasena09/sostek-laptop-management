// lib/db.js
import mysql from 'mysql2/promise';
import bcrypt from 'bcrypt';

// This is the connection pool that will be used for all queries.
// It's more efficient than creating a new connection for every query.
const pool = mysql.createPool({
  host: '127.0.0.1',
  port: 3306,
  user: 'root',
  password: '1234',
  database: 'laptop_data', // The pool will connect to this database
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

/**
 * A one-time setup function to ensure the database and tables exist.
 * This should be triggered by the /api/setup endpoint.
 */
export async function initializeDatabase() {
    try {
        // Step 1: Connect to the MySQL server without specifying a database
        const connection = await mysql.createConnection({
            host: '127.0.0.1',
            port: 3306,
            user: 'root',
            password: '1234',
        });
        
        // Step 2: Create the database if it doesn't already exist
        await connection.query(`CREATE DATABASE IF NOT EXISTS laptop_data;`);
        await connection.end();
        
        // Step 3: Now that the database exists, get a connection from the pool
        // The pool is already configured to use the 'laptop_data' database
        const db = await pool.getConnection();

        // Step 4: Create the 'users' table if it doesn't exist
        await db.query(`
            CREATE TABLE IF NOT EXISTS users (
              id INT AUTO_INCREMENT PRIMARY KEY,
              username VARCHAR(255) NOT NULL UNIQUE,
              password VARCHAR(255) NOT NULL,
              role ENUM('Petugas', 'Admin', 'Supervisor') NOT NULL,
              created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
        `);

        // Step 6: Create the 'laptops' table if it doesn't exist
        await db.query(`
            CREATE TABLE IF NOT EXISTS laptops (
                id INT AUTO_INCREMENT PRIMARY KEY,
                nama_pemilik VARCHAR(255) NOT NULL,
                no_loker VARCHAR(50) NOT NULL,
                kelas VARCHAR(100),
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
        `);

        // Step 7: Create the 'kelas' table for class names
        await db.query(`
            CREATE TABLE IF NOT EXISTS kelas (
                id INT AUTO_INCREMENT PRIMARY KEY,
                nama_kelas VARCHAR(100) NOT NULL UNIQUE
            );
        `);

        // Step 8: Conditionally seed the 'kelas' table
        const [existingKelas] = await db.query("SELECT id FROM kelas");
        if (existingKelas.length === 0) {
            await db.query(`
                INSERT INTO kelas (nama_kelas) VALUES 
                ('10 IPA 1'), ('10 IPA 2'), ('10 IPS 1'), 
                ('11 IPA 1'), ('11 IPS 2'), ('11 BAHASA'), 
                ('12 IPA 1'), ('12 IPS 2'), ('12 BAHASA');
            `);
            console.log("Default classes created.");
        } else {
            console.log("Classes already exist. Skipping creation.");
        }
        
        // Step 9: Conditionally seed the database with a default admin user
        const [existingAdmins] = await db.query("SELECT id FROM users WHERE username = 'admin'");

        if (existingAdmins.length === 0) {
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash('admin', salt);
            await db.query(`
                INSERT INTO users (username, password, role) VALUES ('admin', ?, 'Admin');
            `, [hashedPassword]);
            console.log("Default admin user created with a hashed password.");
        } else {
            console.log("Admin user already exists. Skipping creation.");
        }

        // Release the connection back to the pool
        db.release();
        
        console.log("Database initialization successful.");
        return { success: true, message: 'Database and tables are ready.' };
    } catch (error) {
        console.error("Database initialization failed:", error);
        return { success: false, message: error.message };
    }
}

/**
 * Executes a SQL query using the connection pool.
 * @param {string} query The SQL query string.
 * @param {Array} values The values to be escaped and inserted into the query.
 */
export async function query({ query, values = [] }) {
  try {
    // Get a connection from the pool and execute the query
    const [results] = await pool.execute(query, values);
    return results;
  } catch (error) {
    // The error will be caught by the calling API route
    console.error("Query failed:", error);
    throw Error(error.message);
  }
}
