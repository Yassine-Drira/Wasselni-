/*import { GoogleGenerativeAI }  from "@google/generative-ai";
import dotenv from "dotenv";
dotenv.config();

const gemini_api_key=process.env.API_KEY;

const googleAI = new GoogleGenerativeAI(gemini_api_key);
const geminiConfig={
    temperature: 0.7,
    //maxOutputTokens: 1024,

}
const geminiModel= googleAI.getGenerativeModel({
    model:"gemini-pro",
    geminiConfig
})
export async function queryAI(systemPrompt,userPrompt,jsonModel=false){
   try{

    const model= googleAI.getGenerativeModel({
       // model:"gemini-2.5-flash"
       model:"gemini-2.0-flash-lite",
    })
    const generationConfig={
            temperature : 0.7,
            responseMimeType:
            jsonModel? "application/json": "text/plain"

    }

systemPrompt += jsonModel ? "\nYour response MUST be only a valid JSON object." :"";
 const response =await model.generateContent({
    contents:[
        {role :"user",
            parts:[
                {text: systemPrompt+ "\n"+userPrompt}
            ],
        },
    ],
    generationConfig,
 });
 return response.response.text();

   }catch (error){
    console.error("Error querying AI:", error);
    throw error;
   }
}

  
    
export async function runExamples() {
    // 1. Regular Text Mode
    console.log("--- Text Mode Response ---");
    const textSystem = "You are a concise, creative writer.";
    const textUser = "Write a one-sentence summary of the movie Inception.";
    const textResult = await queryAI(textSystem, textUser, false);
    console.log(textResult);

    // 2. JSON Mode
    console.log("\n--- JSON Mode Response ---");
    const jsonSystem = "You are a data extraction bot.";
    const jsonUser = "Extract the item and price from this text: 'The total order includes a new laptop for $1200 and a mouse for $25.'";
    const jsonResult = await queryAI(jsonSystem, jsonUser, true);
    
    // Since the output is guaranteed to be a string of valid JSON, you can parse it:
    try {
        const parsedJson = JSON.parse(jsonResult);
        console.log("Parsed JSON Object:", parsedJson);
    } catch (e) {
        console.error("Failed to parse JSON:", jsonResult);
    }
}

//runExamples();*/
import dotenv from "dotenv";
dotenv.config();

const mistral_api_key = process.env.API_KEY;

export async function queryAI(systemPrompt, userPrompt, jsonModel = false) {
  try {
    const url = "https://api.mistral.ai/v1/chat/completions";
    const headers = {
      "Content-Type": "application/json",
      Authorization: `Bearer ${mistral_api_key}`,
    };

    // Mistral-specific parameters
    const body = {
      model: "mistral-medium", // or "mistral-small", "mistral-medium", etc.
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      temperature: 0.7,
      response_format: jsonModel ? { type: "json_object" } : { type: "text" },
    };

    const response = await fetch(url, {
      method: "POST",
      headers,
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      throw new Error(`API request failed: ${response.statusText}`);
    }

    const data = await response.json();
    return jsonModel ? data.choices[0].message.content : data.choices[0].message.content;
  } catch (error) {
    console.error("Error querying AI:", error);
    throw error;
  }
}

// Example usage
export async function runExamples() {
  // 1. Regular Text Mode
  console.log("--- Text Mode Response ---");
  const textSystem = "You are a concise, creative writer.";
  const textUser = "Write a one-sentence summary of the movie Inception.";
  const textResult = await queryAI(textSystem, textUser, false);
  console.log(textResult);

  // 2. JSON Mode
  console.log("\n--- JSON Mode Response ---");
  const jsonSystem = "You are a data extraction bot.";
  const jsonUser = "Extract the item and price from this text: 'The total order includes a new laptop for $1200 and a mouse for $25.'";
  const jsonResult = await queryAI(jsonSystem, jsonUser, true);

  // Since the output is guaranteed to be a string of valid JSON, you can parse it:
  try {
    const parsedJson = JSON.parse(jsonResult);
    console.log("Parsed JSON Object:", parsedJson);
  } catch (e) {
    console.error("Failed to parse JSON:", jsonResult);
  }
}

// Uncomment to run examples
// runExamples();
