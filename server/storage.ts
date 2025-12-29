import { type Scan, type InsertScan } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  createScan(scan: InsertScan): Promise<Scan>;
  getScan(id: string): Promise<Scan | undefined>;
  getAllScans(): Promise<Scan[]>;
}

export class MemStorage implements IStorage {
  private scans: Map<string, Scan>;

  constructor() {
    this.scans = new Map();
  }

  async createScan(insertScan: InsertScan): Promise<Scan> {
    const id = randomUUID();
    const scan: Scan = {
      id,
      machineName: insertScan.machineName,
      audioData: insertScan.audioData ?? null,
      healthScore: insertScan.healthScore,
      status: insertScan.status,
      primaryIssue: insertScan.primaryIssue ?? null,
      details: insertScan.details ?? null,
      createdAt: new Date(),
    };
    this.scans.set(id, scan);
    return scan;
  }

  async getScan(id: string): Promise<Scan | undefined> {
    return this.scans.get(id);
  }

  async getAllScans(): Promise<Scan[]> {
    return Array.from(this.scans.values()).sort(
      (a, b) => b.createdAt.getTime() - a.createdAt.getTime()
    );
  }
}

export const storage = new MemStorage();
