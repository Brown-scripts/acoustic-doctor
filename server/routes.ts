import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { analyzeSpectrogram, refineDiagnosisWithAnswers } from "./ai";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // put application routes here
  // prefix all routes with /api

  // AI Analysis endpoint
  app.post("/api/analyze", async (req, res) => {
    try {
      const { spectrogramImage, peakFrequencies } = req.body;
      const result = await analyzeSpectrogram(spectrogramImage, peakFrequencies);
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

  // use storage to perform CRUD operations on the storage interface
  // e.g. storage.insertUser(user) or storage.getUserByUsername(username)

  return httpServer;
}