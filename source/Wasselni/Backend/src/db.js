import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

console.log('DB_USER:', process.env.DB_USER); // should print root
console.log('DB_PASSWORD:', process.env.DB_PASSWORD);
console.log('DB_NAME:', process.env.DB_NAME);

const db = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Test the connection
async function testConnection() {
  try {
    await db.query('SELECT 1'); // simple query
    console.log('MySQL connected successfully ✅');
  } catch (err) {
    console.error('MySQL connection failed ❌', err);
  }
}

testConnection();


// Connexion à la base de données
/*db.connect((err) => {
  if (err) {
    console.error('❌ Erreur de connexion à MySQL:', err);
    process.exit(1);
  }
  console.log('✅ Connecté à MySQL');
});*/
//partie backend : Chatbot
// Fonction query compatible avec le système (retourne un objet avec rows)
export async function query(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.query(sql, params, (error, results) => {
      if (error) {
        console.error('Erreur SQL:', error);
        reject(error);
      } else {
        // Adapter la réponse au format attendu par process-query.js
        resolve({
          rows: results,
          rowCount: Array.isArray(results) ? results.length : 0
        });
      }
    });
  });
}

export default db;

