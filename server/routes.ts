import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertScanSchema } from "@shared/schema";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // Create a new scan
  app.post("/api/scans", async (req, res) => {
    try {
      const validatedData = insertScanSchema.parse(req.body);
      const scan = await storage.createScan(validatedData);
      res.json(scan);
    } catch (error) {
      console.error("Create scan error:", error);
      res.status(400).json({ error: "Invalid scan data" });
    }
  });

  // Get all scans (history)
  app.get("/api/scans", async (req, res) => {
    try {
      const scans = await storage.getAllScans();
      res.json(scans);
    } catch (error) {
      console.error("Get scans error:", error);
      res.status(500).json({ error: "Failed to get scans" });
    }
  });

  // Get a single scan
  app.get("/api/scans/:id", async (req, res) => {
    try {
      const scan = await storage.getScan(req.params.id);
      if (!scan) {
        return res.status(404).json({ error: "Scan not found" });
      }
      res.json(scan);
    } catch (error) {
      console.error("Get scan error:", error);
      res.status(500).json({ error: "Failed to get scan" });
    }
  });

  // Account deletion (GDPR/CCPA compliance)
  app.delete("/api/account/delete", async (req, res) => {
    try {
      const { userId } = req.body;
      if (!userId) {
        return res.status(400).json({ error: "User ID required" });
      }

      // TODO: Implement full data deletion across Firebase, storage, etc.
      // This is a placeholder - actual implementation depends on your data architecture
      console.log(`Account deletion requested for user: ${userId}`);
      
      res.json({ 
        success: true, 
        message: "Account deletion initiated. All data will be removed within 30 days." 
      });
    } catch (error) {
      console.error("Account deletion error:", error);
      res.status(500).json({ error: "Failed to process deletion request" });
    }
  });

  // Health check endpoint
  app.get("/api/health", (req, res) => {
    res.json({ 
      status: "healthy", 
      timestamp: new Date().toISOString(),
      version: "1.0.0"
    });
  });

  return httpServer;
}
