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

  // AI Analysis endpoint (with credit metering)
  app.post("/api/analyze", async (req, res) => {
    try {
      const { spectrogramImage, peakFrequencies, machineType, handoverContext, projectId } = req.body;
      
      // Check credits
      const { CreditManager } = await import("./creditManager");
      const creditCheck = await CreditManager.checkAndConsumeCredits(projectId || "default", "analyze");
      
      if (!creditCheck.allowed) {
        return res.status(402).json({ 
          error: creditCheck.error,
          remaining: creditCheck.remaining 
        });
      }

      const result = await analyzeSpectrogram(
        spectrogramImage, 
        peakFrequencies, 
        machineType,
        handoverContext
      );
      
      res.json({ ...result, creditsRemaining: creditCheck.remaining });
    } catch (error) {
      console.error("Analysis error:", error);
      res.status(500).json({ error: "Analysis failed" });
    }
  });

  // Get remaining credits
  app.get("/api/credits/:projectId", async (req, res) => {
    try {
      const { CreditManager } = await import("./creditManager");
      const remaining = await CreditManager.getRemainingCredits(req.params.projectId);
      const [project] = await db.select().from(projects).where(eq(projects.id, req.params.projectId)).limit(1);
      res.json({ used: project?.creditsUsed || 0, limit: project?.monthlyCreditsLimit || 100 });
    } catch (error) {
      res.status(500).json({ error: "Failed to get credits" });
    }
  });

  // AppSumo webhook
  app.post("/api/webhooks/appsumo", async (req, res) => {
    try {
      const { handleAppSumoWebhook } = await import("./appsumoWebhook");
      const result = await handleAppSumoWebhook(req.body);
      res.json(result);
    } catch (error) {
      console.error("AppSumo webhook error:", error);
      res.status(500).json({ error: "Webhook processing failed" });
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

  // Admin stats endpoint
  app.get("/api/admin/stats", async (req, res) => {
    try {
      const { projects, users, analyses, apiUsage } = await import("../shared/schema");
      const { count, sum } = await import("drizzle-orm");
      
      const [projectCount] = await db.select({ count: count() }).from(projects);
      const [userCount] = await db.select({ count: count() }).from(users);
      const [analysisCount] = await db.select({ count: count() }).from(analyses);
      const [creditSum] = await db.select({ total: sum(apiUsage.creditsConsumed) }).from(apiUsage);
      
      res.json({
        totalProjects: projectCount?.count || 0,
        totalUsers: userCount?.count || 0,
        totalAnalyses: analysisCount?.count || 0,
        creditsUsed: creditSum?.total || 0
      });
    } catch (error) {
      console.error("Admin stats error:", error);
      res.status(500).json({ error: "Failed to get stats" });
    }
  });

  // use storage to perform CRUD operations on the storage interface
  // e.g. storage.insertUser(user) or storage.getUserByUsername(username)

  return httpServer;
}