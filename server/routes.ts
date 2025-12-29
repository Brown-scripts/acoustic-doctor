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

  // Delete user account and all data (GDPR/CCPA compliance)
  app.delete("/api/account/delete", async (req, res) => {
    try {
      const userId = req.headers.authorization?.replace('Bearer ', '');
      if (!userId) {
        return res.status(401).json({ error: "Unauthorized" });
      }

      // Delete all user data from storage
      await storage.deleteUserData(userId);

      // Note: Firebase Auth user deletion should be handled client-side
      // or via Firebase Admin SDK

      res.json({ success: true, message: "Account deleted successfully" });
    } catch (error) {
      console.error("Account deletion error:", error);
      res.status(500).json({ error: "Failed to delete account" });
    }
  });

  // Export user data (GDPR/CCPA compliance)
  app.get("/api/account/export", async (req, res) => {
    try {
      const userId = req.headers.authorization?.replace('Bearer ', '');
      if (!userId) {
        return res.status(401).json({ error: "Unauthorized" });
      }

      const userData = await storage.exportUserData(userId);

      res.setHeader('Content-Type', 'application/json');
      res.setHeader('Content-Disposition', 'attachment; filename=user-data.json');
      res.json(userData);
    } catch (error) {
      console.error("Data export error:", error);
      res.status(500).json({ error: "Failed to export data" });
    }
  });

  // Admin stats endpoint
  app.get("/api/admin/stats", async (req, res) => {
    try {
      const stats = await storage.getAdminStats();
      res.json(stats);
    } catch (error) {
      console.error("Admin stats error:", error);
      res.status(500).json({ error: "Failed to get stats" });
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