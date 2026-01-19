import  db from "../db.js";
import { queryAI } from "./queryAIService.js";

/*Le fichier définit une fonction analyzeTable qui analyse une table MySQL existante pour générer un dictionnaire 
de données(data dictionary) 
décrivant chaque colonne et ses caractéristiques, puis envoie ce résumé à un modèle
  LLM pour produire une description lisible.*/

export async function analyzeTable(tableName, sampleSize = 1000, maxDistinctValues = 100) {
  try {
    console.log("je suis dans la fonction analyzeTable");
    // MySQL: use RAND() instead of RANDOM()
    const sampleQuery = `
      SELECT * FROM \`${tableName}\`
      ORDER BY RAND()
      LIMIT ${sampleSize}
    `;
    console.log("sample query:", sampleQuery);
    

    const [result] = await db.query(sampleQuery);
    if (result.length === 0) {
  console.log(`La table ${tableName} est vide, aucune analyse possible.`);
  return {};
}

console.log("sample query result:", result);

    // MySQL returns only rows → get column names from first row
    const firstRow = result[0] || {};
    const columns = Object.keys(firstRow);

    const dataDictionary = {};

    for (const column of columns) {
      const columnData = result.map(row => row[column]);
      const distinctValues = new Set(columnData);
      const nullCount = columnData.filter(value => value === null).length;

      // MySQL: guess the type from the JS value
      const columnType = getHumanReadableType(columnData);

      dataDictionary[column] = {
        type: columnType,
        distinctCount: distinctValues.size,
        nullCount,
        nullPercentage: (nullCount / sampleSize) * 100,
      };

      // If few distinct values → compute top values
      if (distinctValues.size <= maxDistinctValues) {
        const valueCounts = columnData.reduce((acc, value) => {
          acc[value] = (acc[value] || 0) + 1;
          return acc;
        }, {});

        dataDictionary[column].topValues = Object.entries(valueCounts)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 5)
          .map(([value, count]) => ({ value, count }));
      }

      // Numeric columns
      if (columnType === "number") {
        const numericValues = columnData.filter(v => v !== null).map(Number);
        if (numericValues.length > 0) {
          dataDictionary[column].min = Math.min(...numericValues);
          dataDictionary[column].max = Math.max(...numericValues);
        }
      }

      // Date columns
      if (columnType === "date") {
        const dateValues = columnData
          .filter(v => v !== null)
          .map(v => new Date(v));

        if (dateValues.length > 0) {
          dataDictionary[column].min = new Date(Math.min(...dateValues));
          dataDictionary[column].max = new Date(Math.max(...dateValues));
        }
      }
    }

    const llmSummary = await generateLLMSummary(dataDictionary);
    console.log(llmSummary);
    return llmSummary;

  } catch (error) {
    console.error("Error analyzing table:", error);
    throw new Error("Failed to analyze table");
  }
}

async function generateLLMSummary(dataDictionary) {
  const systemPrompt = `
You are a data analyst tasked with providing concise descriptions for every field.
Include data type and notable information. Be brief but complete.
`;

  const userPrompt = `
Given this data dictionary, describe each field:

${JSON.stringify(dataDictionary, null, 2)}

Return a JSON object: { field: description }.
`;

  const response = await queryAI(systemPrompt, userPrompt, true);
  return JSON.parse(response);
}

// MySQL version: infer type from sample
function getHumanReadableType(columnData) {
  const sample = columnData.find(v => v !== null);

  if (sample === undefined) return "unknown";

  if (typeof sample === "number") return "number";
  if (typeof sample === "string") {
    // Detect date strings
    if (!isNaN(Date.parse(sample))) return "date";
    return "text";
  }
  if (sample instanceof Date) return "date";

  return "unknown";
}
