import { exec } from "child_process";
import cors from "cors";
import dotenv from "dotenv";
import voice from "elevenlabs-node";
import express from "express";
import { promises as fs } from "fs";
import Groq from "groq-sdk";

// Financial Services
import financialAnalyzer from "./services/finance/analyzer.service.js";
import riskDetector from "./services/finance/risk-detector.service.js";
import { buildFinancialPrompt, buildScenarioPrompt } from "./services/ai/financial-prompt.js";
import Expense from "./models/expense.model.js";
import Budget from "./models/budget.model.js";
import Insight from "./models/insight.model.js";

dotenv.config();

// Groq AI initialization
const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

if (!process.env.GROQ_API_KEY) {
  console.error("⚠️  GROQ_API_KEY not found in .env file");
  console.log("Please add GROQ_API_KEY=your_api_key to .env file");
} else {
  console.log("✅ Groq initialized successfully");
}

const elevenLabsApiKey = process.env.ELEVEN_LABS_API_KEY;
const voiceID = "EXAVITQu4vr4xnSDxMaL"; // Professional female voice (Bella)

const app = express();
app.use(express.json());
app.use(cors());
const port = 3000;

app.get("/", (req, res) => {
  res.send("ByteBill AI Avatar Financial Advisor - API Running");
});

app.get("/voices", async (req, res) => {
  res.send(await voice.getVoices(elevenLabsApiKey));
});

// Execute shell command
const execCommand = (command) => {
  return new Promise((resolve, reject) => {
    exec(command, (error, stdout, stderr) => {
      if (error) reject(error);
      resolve(stdout);
    });
  });
};

// Generate programmatic lip sync without external dependencies
const lipSyncMessage = async (message, text) => {
  const time = new Date().getTime();
  console.log(`Starting lip sync generation for message ${message}`);
  
  try {
    // Get audio duration using ffprobe
    const durationOutput = await execCommand(
      `ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 audios/message_${message}.mp3`
    );
    const duration = parseFloat(durationOutput.trim());
    
    // Generate phoneme-like mouth cues based on text
    const mouthCues = generateMouthCues(text, duration);
    
    await fs.writeFile(
      `audios/message_${message}.json`,
      JSON.stringify({ mouthCues })
    );
    
    console.log(`✅ Lip sync generated in ${new Date().getTime() - time}ms`);
  } catch (error) {
    console.error(`⚠️ Lip sync generation failed for message ${message}:`, error.message);
    // Fallback to basic animation
    await fs.writeFile(
      `audios/message_${message}.json`,
      JSON.stringify({ mouthCues: [] })
    );
  }
};

// Generate mouth cues based on text analysis
const generateMouthCues = (text, duration) => {
  const mouthCues = [];
  const words = text.split(/\s+/);
  const timePerWord = duration / words.length;
  
  // Mouth shapes for lip sync: A, B, C, D, E, F, G, H, X (rest)
  const mouthShapes = ['A', 'B', 'C', 'D', 'E', 'F'];
  
  let currentTime = 0;
  
  words.forEach((word, index) => {
    const wordDuration = timePerWord;
    const phonemesPerWord = Math.ceil(word.length / 2); // Approximate phonemes
    const timePerPhoneme = wordDuration / phonemesPerWord;
    
    // Generate mouth shapes for each word
    for (let i = 0; i < phonemesPerWord; i++) {
      const shape = mouthShapes[Math.floor(Math.random() * mouthShapes.length)];
      mouthCues.push({
        start: currentTime,
        end: currentTime + timePerPhoneme,
        value: shape
      });
      currentTime += timePerPhoneme;
    }
    
    // Add brief rest between words
    if (index < words.length - 1) {
      mouthCues.push({
        start: currentTime,
        end: currentTime + 0.05,
        value: 'X'
      });
      currentTime += 0.05;
    }
  });
  
  return mouthCues;
};

// Chat endpoint - Now with financial context
app.post("/chat", async (req, res) => {
  const userMessage = req.body.message;
  const financialContext = req.body.context || {}; // Financial data from frontend
  
  if (!userMessage) {
    res.send({
      messages: [
        {
          text: "Hello! I'm your ByteBill financial advisor. How can I help you manage your finances today?",
          audio: await audioFileToBase64("audios/intro_0.wav"),
          lipsync: await readJsonTranscript("audios/intro_0.json"),
          facialExpression: "smile",
          animation: "Talking_1",
        },
        {
          text: "I can help with budgeting, expense analysis, investment education, and financial planning!",
          audio: await audioFileToBase64("audios/intro_1.wav"),
          lipsync: await readJsonTranscript("audios/intro_1.json"),
          facialExpression: "professional",
          animation: "Talking_1",
        },
      ],
    });
    return;
  }

  if (!elevenLabsApiKey) {
    res.send({
      messages: [
        {
          text: "Please add your ElevenLabs API key to enable voice responses!",
          audio: await audioFileToBase64("audios/api_0.wav"),
          lipsync: await readJsonTranscript("audios/api_0.json"),
          facialExpression: "concerned",
          animation: "Talking_1",
        },
      ],
    });
    return;
  }

  if (!process.env.GROQ_API_KEY) {
    return res.status(500).send({
      error: "GROQ_API_KEY not configured - please add it to .env file",
    });
  }

  try {
    // Build financial context-aware prompt
    const systemPrompt = buildFinancialPrompt({
      income: financialContext.income || 0,
      savings: financialContext.savings || 0,
      expenses: financialContext.expenses || [],
      literacyLevel: financialContext.literacyLevel || 'intermediate',
      topCategory: financialContext.topCategory,
      topAmount: financialContext.topAmount,
      savingsRate: financialContext.savingsRate || 0,
      risks: financialContext.risks || [],
      goals: financialContext.goals || [],
      previousMessages: financialContext.previousMessages || []
    });

    // Call Groq API with financial context
    const completion = await groq.chat.completions.create({
      messages: [
        {
          role: "system",
          content: systemPrompt
        },
        {
          role: "user",
          content: userMessage
        }
      ],
      model: "llama-3.3-70b-versatile",
      temperature: 0.7,
      max_tokens: 1024,
    });

    console.log("Groq response received");

    let messages;
    try {
      const responseText = completion.choices[0].message.content;
      console.log("Raw AI response:", responseText);
      
      // Clean JSON response (remove code blocks if present)
      const cleanJsonString = responseText
        .replace(/^```json\s*\n/, "")
        .replace(/\n```$/, "")
        .trim();

      messages = JSON.parse(cleanJsonString);
      console.log("Parsed JSON response:", messages);
    } catch (error) {
      console.error("Error parsing AI response:", error);
      throw new Error("Error parsing response from Groq API");
    }

    // Handle if response is wrapped in messages object
    if (messages.messages) {
      messages = messages.messages;
    }

    // Generate audio and lipsync for each message
    for (let i = 0; i < messages.length; i++) {
      try {
        const message = messages[i];
        const fileName = `audios/message_${i}.mp3`;
        
        // Generate audio
        await voice.textToSpeech(elevenLabsApiKey, voiceID, fileName, message.text);
        
        // Generate lipsync (with built-in error handling)
        await lipSyncMessage(i, message.text);
        
        // Add results to message
        message.audio = await audioFileToBase64(fileName);
        message.lipsync = await readJsonTranscript(`audios/message_${i}.json`);
        
      } catch (error) {
        console.error(`⚠️ Failed to process message ${i}:`, error.message);
        
        // Add fallback animation
        try {
          const lipSyncData = await readJsonTranscript(`audios/message_${i}.json`);
          messages[i].lipsync = lipSyncData.length > 0 ? lipSyncData : [{ time: 0, value: "X" }];
        } catch {
          messages[i].lipsync = [{ time: 0, value: "X" }];
        }
        
        // Mark as partial failure
        messages[i].processingWarning = "Lip sync generation failed";
      }
    }

    res.send({ messages });
  } catch (error) {
    console.error("Error handling /chat request:", error);
    res.status(500).send({ error: error.message });
  }
});

// Financial Analysis Endpoint
app.post("/analyze-expenses", async (req, res) => {
  try {
    const { expenses, income } = req.body;

    if (!expenses || !Array.isArray(expenses)) {
      return res.status(400).send({ error: "Expenses array is required" });
    }

    // Analyze expenses
    const analysis = financialAnalyzer.analyzeExpenses(expenses, income);
    
    // Generate insights
    const insights = financialAnalyzer.generateInsights(analysis, income);
    
    // Get budget recommendations
    const budgetRecommendations = income 
      ? financialAnalyzer.getBudgetRecommendations(income)
      : null;

    res.json({
      analysis,
      insights,
      budgetRecommendations
    });
  } catch (error) {
    console.error("Error analyzing expenses:", error);
    res.status(500).send({ error: error.message });
  }
});

// Risk Detection Endpoint
app.post("/detect-risks", async (req, res) => {
  try {
    const userData = req.body;

    if (!userData) {
      return res.status(400).send({ error: "User financial data is required" });
    }

    // Detect risks
    const risks = riskDetector.detectRisks(userData);
    
    // Get risk score and summary
    const riskScore = riskDetector.calculateRiskScore(risks);
    const riskSummary = riskDetector.getRiskSummary(risks);

    res.json({
      risks,
      riskScore,
      summary: riskSummary
    });
  } catch (error) {
    console.error("Error detecting risks:", error);
    res.status(500).send({ error: error.message });
  }
});

// Generate Insights Endpoint
app.post("/generate-insights", async (req, res) => {
  try {
    const { expenses, income, savings, userData } = req.body;

    // Analyze expenses
    const analysis = financialAnalyzer.analyzeExpenses(expenses, income);
    
    // Detect risks
    const risks = riskDetector.detectRisks({
      income,
      savings,
      expenses,
      totalSpending: analysis.totalSpending,
      ...userData
    });

    // Create insight objects
    const analysisInsights = Insight.createFromAnalysis(analysis, userData || {});
    const riskInsights = Insight.createFromRisks(risks, userData || {});

    const allInsights = [...analysisInsights, ...riskInsights]
      .sort((a, b) => a.priority - b.priority)
      .slice(0, 5); // Top 5 insights

    res.json({
      insights: allInsights.map(i => i.toJSON()),
      count: allInsights.length
    });
  } catch (error) {
    console.error("Error generating insights:", error);
    res.status(500).send({ error: error.message });
  }
});

// Create Budget Endpoint
app.post("/create-budget", async (req, res) => {
  try {
    const budgetData = req.body;

    const budget = new Budget(budgetData);
    const validation = budget.validate();

    if (!validation.isValid) {
      return res.status(400).send({ errors: validation.errors });
    }

    // Apply budget rule
    budget.applyRule(budgetData.rule);

    res.json({
      budget: budget.toJSON(),
      progress: budget.getProgress()
    });
  } catch (error) {
    console.error("Error creating budget:", error);
    res.status(500).send({ error: error.message });
  }
});

// Update Budget Progress Endpoint
app.post("/update-budget-progress", async (req, res) => {
  try {
    const { budgetId, expenses } = req.body;

    // In a real app, you'd fetch the budget from a database
    // For now, create a budget from the request data
    const budget = new Budget(req.body.budget);
    
    budget.updateSpending(expenses);
    const progress = budget.getProgress();

    res.json({
      budget: budget.toJSON(),
      progress
    });
  } catch (error) {
    console.error("Error updating budget:", error);
    res.status(500).send({ error: error.message });
  }
});

// Get Expense Categories Endpoint
app.get("/expense-categories", (req, res) => {
  res.json({
    categories: Expense.getDefaultCategories()
  });
});

// Read JSON transcript
const readJsonTranscript = async (file) => {
  const data = await fs.readFile(file, "utf8");
  return JSON.parse(data);
};

// Convert audio file to base64
const audioFileToBase64 = async (file) => {
  const data = await fs.readFile(file);
  return data.toString("base64");
};

// Start server
app.listen(port, () => {
  console.log(`\n💰 ByteBill AI Avatar Financial Bot - Backend Server`);
  console.log(`📍 Port: ${port}`);
  console.log(`🤖 AI Provider: Groq (Llama 3.3 70B)`);
  console.log(`🎤 Voice: ElevenLabs (Professional Female)`);
  console.log(`💼 Financial Services: Active`);
  console.log(`\n✅ Ready to provide financial guidance!\n`);
});
