import { Router } from "express";
import { processQuery } from "../services/processQueryService.js";
import db from "../db.js";
import { analyzeTable } from "../services/tableAnalyserService.js";
const router = Router();


// 🔥 ROUTE CHATBOT (check table + réponse LLM)
router.post("/api/chat", async (req, res) => {
  try {
    const { message } = req.body;

    if (!message) {
      return res.status(400).json({ error: "Le message est requis" });
    }

    console.log(`💬 Question reçue: ${message}`);

    // Vérifier si la table TABLE_SCHEMA existe
    const [results] = await db.query(
      "SELECT * FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ?",
      ["wasselni", "TABLE_SCHEMA"]
    );

    if (results.length === 0) {
      console.log("La table TABLE_SCHEMA n'existe pas.");
      await initializeTableSchema();
    } else {
      console.log("La table TABLE_SCHEMA existe déjà.");
    }

    // 🔥 Appeler ton LLM
    const result = await processQuery(message);

    // Assure un format cohérent pour Angular:
    res.json({ reply: result });

  } catch (error) {
    console.error("Erreur lors du traitement de la requête:", error);
    res.status(500).json({ error: "Échec du traitement de la requête" });
  }
});



// ✅ Fonction pour créer la table (ASYNC + AWAIT)
async function initializeTableSchema() {
  const createTableSQL = `
    CREATE TABLE IF NOT EXISTS TABLE_SCHEMA (
      table_name VARCHAR(255) PRIMARY KEY,
      analysis JSON NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `;

  await db.query(createTableSQL);
  console.log("✅ Table TABLE_SCHEMA initialisée");
}



// ⚙️ ROUTE analyser une seule table
router.post("/api/analyze-table", async (req, res) => {
  try {
    const { tableName } = req.body;

    if (!tableName) {
      return res.status(400).json({ error: "Le nom de la table est requis" });
    }

    // Vérifier l'existence
    const [check] = await db.query(
      `SELECT COUNT(*) AS count FROM information_schema.tables 
       WHERE table_schema = DATABASE() AND table_name = ?`,
      [tableName]
    );

    if (check[0].count === 0) {
      return res.status(404).json({ error: `La table ${tableName} n'existe pas` });
    }

    console.log(`🔍 Analyse de la table ${tableName}...`);

    // Analyse via LLM
    const analysis = await analyzeTable(tableName);
    const analysisJSON = JSON.stringify(analysis);

    // Insert ou update
    await db.query(
      `INSERT INTO TABLE_SCHEMA (table_name, analysis)
        VALUES (?, ?)
        ON DUPLICATE KEY UPDATE analysis = ?, updated_at = CURRENT_TIMESTAMP`,
      [tableName, analysisJSON, analysisJSON]
    );

    res.json({
      message: `Table ${tableName} analysée avec succès`,
      tableName,
      analysis
    });

  } catch (error) {
    console.error("❌ Erreur:", error);
    res.status(500).json({ error: error.message });
  }
});



// ⚙️ ROUTE analyser toutes les tables
router.post("/api/analyze-all-tables", async (req, res) => {
  try {
    const [results] = await db.query(`
  SELECT table_name 
  FROM information_schema.tables 
  WHERE table_schema = DATABASE()
    AND table_name != 'TABLE_SCHEMA'
`);
console.log('🔍 Raw results:', results);
    //console.log(`🔍 Tables trouvées: ${results}`);
     

 const tables = results
  .map(row => row.table_name || row.TABLE_NAME) // supporte majuscules
console.log(`🔍 Tables trouvées: ${tables.join(', ')}`)
    const allResults = [];

    for (const tableName of tables) {
      try {
        console.log(`🔍 Analyse de la table ${tableName}...`);

        const analysis = await analyzeTable(tableName);
        const analysisJSON = JSON.stringify(analysis);

        await db.query(
          `INSERT INTO TABLE_SCHEMA (table_name, analysis)
            VALUES (?, ?)
            ON DUPLICATE KEY UPDATE analysis = ?, updated_at = CURRENT_TIMESTAMP`,
          [tableName, analysisJSON, analysisJSON]
        );

        allResults.push({
          tableName,
          status: "success",
          analysis
        });

      } catch (error) {
        console.error(`❌ Erreur analyse ${tableName}:`, error);
        allResults.push({
          tableName,
          status: "error",
          error: error.message
        });
      }
    }

    res.json({
      message: "Analyse complète terminée",
      totalTables: tables.length,
      results: allResults
    });

  } catch (error) {
    console.error("❌ Erreur:", error);
    res.status(500).json({ error: error.message });
  }
});


export default router;
