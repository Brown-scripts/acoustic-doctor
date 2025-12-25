import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { analyzeSpectrogram, refineDiagnosisWithAnswers } from "./ai";
import { knowledgeBase } from "./knowledgeBase";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // put application routes here
  // prefix all routes with /api

  // AI Analysis endpoint
  app.post("/api/analyze", async (req, res) => {
    try {
      const { spectrogramImage, peakFrequencies, machineType, handoverContext } = req.body;
      const result = await analyzeSpectrogram(
        spectrogramImage, 
        peakFrequencies, 
        machineType,
        handoverContext
      );
      res.json(result);
    } catch (error) {
      console.error("Analysis error:", error);
      res.status(500).json({ error: "Analysis failed" });
    }
  });

  // Refined diagnosis endpoint
  app.post("/api/refine-diagnosis", async (req, res) => {
    try {
      const { spectrogramImage, peakFrequencies, questionsAndAnswers } = req.body;
      const result = await refineDiagnosisWithAnswers(
        spectrogramImage,
        peakFrequencies,
        questionsAndAnswers
      );
      res.json(result);
    } catch (error) {
      console.error("Refinement error:", error);
      res.status(500).json({ error: "Diagnosis refinement failed" });
    }
  });

  // Feedback endpoint
  app.post("/api/feedback", async (req, res) => {
    try {
      const { diagnosisId, faultType, accuracy, resolution, spectrogramSignature, peakFrequencies, machineType, machineName } = req.body;
      
      const successCase = await knowledgeBase.addSuccessCase(
        machineType || "generic",
        machineName || "Unknown",
        faultType,
        spectrogramSignature || "",
        peakFrequencies || [],
        accuracy === "correct" ? "Correct" : accuracy === "partially" ? "Partially Correct" : "Incorrect",
        resolution
      );
      
      res.json({ success: true, caseId: successCase.id });
    } catch (error) {
      console.error("Feedback error:", error);
      res.status(500).json({ error: "Failed to save feedback" });
    }
  });

  // Get similar cases
  app.post("/api/similar-cases", async (req, res) => {
    try {
      const { peakFrequencies, machineType } = req.body;
      const cases = knowledgeBase.findSimilarCases(peakFrequencies, machineType);
      res.json({ cases });
    } catch (error) {
      console.error("Similar cases error:", error);
      res.status(500).json({ error: "Failed to find similar cases" });
    }
  });

  // Shift handover processing
  app.post("/api/process-handover", async (req, res) => {
    try {
      const { transcript, machineContext } = req.body;
      const { processShiftHandover } = await import("./handover");
      const report = await processShiftHandover(transcript, machineContext);
      res.json(report);
    } catch (error) {
      console.error("Handover processing error:", error);
      res.status(500).json({ error: "Failed to process handover" });
    }
  });

  // use storage to perform CRUD operations on the storage interface
  // e.g. storage.insertUser(user) or storage.getUserByUsername(username)

  return httpServer;
}