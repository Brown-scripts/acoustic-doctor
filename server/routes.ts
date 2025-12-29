import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { analyzeSpectrogram, refineDiagnosisWithAnswers } from "./ai";
import { knowledgeBase } from "./knowledgeBase";
import { log } from "./log"; // Assuming log function is available

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // put application routes here
  // prefix all routes with /api

  // Sync offline scans
  app.post("/api/sync-scan", async (req, res) => {
    try {
      const { scanId, timestamp, machineName, spectrogramData } = req.body;

      // Store in database or process as needed
      log(`Synced offline scan: ${scanId} for ${machineName}`);

      res.json({
        success: true,
        scanId,
        message: "Scan synced successfully"
      });
    } catch (error) {
      log(`Sync error: ${error}`);
      res.status(500).json({ error: "Sync failed" });
    }
  });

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
      // Assuming db and projects are imported or defined elsewhere
      // const { db, projects } = await import("./db"); 
      // const { eq } = await import("drizzle-orm");
      // const [project] = await db.select().from(projects).where(eq(projects.id, req.params.projectId)).limit(1);
      // res.json({ used: project?.creditsUsed || 0, limit: project?.monthlyCreditsLimit || 100 });
      res.json({ used: 0, limit: 100 }); // Placeholder if db imports are not available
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

  // PayPal payment routes
  app.get("/api/payment/plans", async (req, res) => {
    try {
      const { PAYMENT_PLANS } = await import("./paypal");
      res.json({ plans: PAYMENT_PLANS });
    } catch (error) {
      console.error("Get plans error:", error);
      res.status(500).json({ error: "Failed to fetch plans" });
    }
  });

  app.post("/api/payment/create-order", async (req, res) => {
    try {
      const { planId, userId } = req.body;
      const { createPayPalOrder } = await import("./paypal");
      const order = await createPayPalOrder(planId, userId);
      res.json({ orderId: order.id });
    } catch (error) {
      console.error("Create order error:", error);
      res.status(500).json({ error: "Failed to create order" });
    }
  });

  app.post("/api/payment/capture-order", async (req, res) => {
    try {
      const { orderId } = req.body;
      const { capturePayPalOrder } = await import("./paypal");
      const { CreditManager } = await import("./creditManager");
      
      const capture = await capturePayPalOrder(orderId);
      
      // Extract custom data
      const customId = capture.purchase_units[0].payments.captures[0].custom_id;
      const { userId, planId } = JSON.parse(customId);
      const { PAYMENT_PLANS } = await import("./paypal");
      const plan = PAYMENT_PLANS.find(p => p.id === planId);
      
      if (plan) {
        await CreditManager.addCredits(userId, plan.credits);
      }
      
      res.json({ success: true, capture });
    } catch (error) {
      console.error("Capture order error:", error);
      res.status(500).json({ error: "Failed to capture order" });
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

  // Material Whisperer - Alloy identification
  app.post("/api/analyze-material", async (req, res) => {
    try {
      const { image } = req.body;
      const { analyzeMaterial } = await import("./materialAnalysis");
      const analysis = await analyzeMaterial(image);
      res.json(analysis);
    } catch (error) {
      console.error("Material analysis error:", error);
      res.status(500).json({ error: "Failed to analyze material" });
    }
  });

  // Admin stats endpoint
  app.get("/api/admin/stats", async (req, res) => {
    try {
      const { projects, users, analyses, apiUsage } = await import("../shared/schema");
      const { count, sum } = await import("drizzle-orm");

      // Assuming db is imported or defined elsewhere
      // const [projectCount] = await db.select({ count: count() }).from(projects);
      // const [userCount] = await db.select({ count: count() }).from(users);
      // const [analysisCount] = await db.select({ count: count() }).from(analyses);
      // const [creditSum] = await db.select({ total: sum(apiUsage.creditsConsumed) }).from(apiUsage);

      res.json({
        totalProjects: 0, // Placeholder
        totalUsers: 0, // Placeholder
        totalAnalyses: 0, // Placeholder
        creditsUsed: 0 // Placeholder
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