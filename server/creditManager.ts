
import { db } from "./storage";
import { projects, apiUsage } from "../shared/schema";
import { eq, and, gte, sql } from "drizzle-orm";

export class CreditManager {
  private static CREDIT_COSTS = {
    analyze: 10, // 10 credits per AI analysis
    refine: 5,   // 5 credits per refinement
    handover: 3, // 3 credits per handover processing
  };

  static async checkAndConsumeCredits(
    projectId: string,
    action: keyof typeof CreditManager.CREDIT_COSTS
  ): Promise<{ allowed: boolean; remaining: number; error?: string }> {
    const cost = this.CREDIT_COSTS[action];

    // Get project
    const [project] = await db
      .select()
      .from(projects)
      .where(eq(projects.id, projectId))
      .limit(1);

    if (!project) {
      return { allowed: false, remaining: 0, error: "Invalid project" };
    }

    // Reset credits if month has passed
    const now = new Date();
    const lastReset = new Date(project.lastResetAt);
    const monthsSinceReset = (now.getFullYear() - lastReset.getFullYear()) * 12 + 
                            (now.getMonth() - lastReset.getMonth());

    if (monthsSinceReset >= 1) {
      await db
        .update(projects)
        .set({
          creditsUsed: 0,
          lastResetAt: now,
        })
        .where(eq(projects.id, projectId));
      
      project.creditsUsed = 0;
    }

    const remaining = project.monthlyCreditsLimit - project.creditsUsed;

    if (remaining < cost) {
      return {
        allowed: false,
        remaining,
        error: `Insufficient credits. Need ${cost}, have ${remaining}. Resets on ${new Date(project.lastResetAt.getTime() + 30 * 24 * 60 * 60 * 1000).toLocaleDateString()}`
      };
    }

    // Consume credits
    await db
      .update(projects)
      .set({
        creditsUsed: sql`${projects.creditsUsed} + ${cost}`,
      })
      .where(eq(projects.id, projectId));

    // Log usage
    await db.insert(apiUsage).values({
      projectId,
      endpoint: action,
      creditsConsumed: cost,
    });

    return {
      allowed: true,
      remaining: remaining - cost,
    };
  }

  static async getRemainingCredits(projectId: string): Promise<number> {
    const [project] = await db
      .select()
      .from(projects)
      .where(eq(projects.id, projectId))
      .limit(1);

    if (!project) return 0;
    return project.monthlyCreditsLimit - project.creditsUsed;
  }
}
