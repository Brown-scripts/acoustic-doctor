
import { db } from "./storage";
import { projects } from "../shared/schema";
import { eq } from "drizzle-orm";

interface AppSumoWebhookPayload {
  action: "activate" | "enhance_tier" | "reduce_tier" | "refund";
  plan_id: string;
  activation_email: string;
  uuid: string; // License code
  invoice_item_uuid: string;
}

const TIER_LIMITS = {
  tier1: { codes: 1, credits: 100 },
  tier2: { codes: 2, credits: 300 },
  tier3: { codes: 10, credits: 1000 },
};

export async function handleAppSumoWebhook(payload: AppSumoWebhookPayload) {
  const { action, uuid, activation_email, plan_id } = payload;

  switch (action) {
    case "activate": {
      // Create new project with AppSumo license
      const tier = `tier${plan_id.split("_")[1] || "1"}` as keyof typeof TIER_LIMITS;
      const limits = TIER_LIMITS[tier];

      await db.insert(projects).values({
        name: `AppSumo - ${activation_email}`,
        apiKey: `appsumo_${uuid}`,
        tier,
        monthlyCreditsLimit: limits.credits,
        appsumoCode: uuid,
        source: "appsumo",
      });

      return { success: true, message: "License activated" };
    }

    case "enhance_tier": {
      const newTier = `tier${plan_id.split("_")[1]}` as keyof typeof TIER_LIMITS;
      const limits = TIER_LIMITS[newTier];

      await db
        .update(projects)
        .set({
          tier: newTier,
          monthlyCreditsLimit: limits.credits,
        })
        .where(eq(projects.appsumoCode, uuid));

      return { success: true, message: "Tier upgraded" };
    }

    case "reduce_tier": {
      const reducedTier = `tier${plan_id.split("_")[1]}` as keyof typeof TIER_LIMITS;
      const limits = TIER_LIMITS[reducedTier];

      await db
        .update(projects)
        .set({
          tier: reducedTier,
          monthlyCreditsLimit: limits.credits,
        })
        .where(eq(projects.appsumoCode, uuid));

      return { success: true, message: "Tier downgraded" };
    }

    case "refund": {
      // Deactivate license (soft delete)
      await db
        .update(projects)
        .set({
          tier: "tier1",
          monthlyCreditsLimit: 0,
        })
        .where(eq(projects.appsumoCode, uuid));

      return { success: true, message: "License refunded" };
    }

    default:
      return { success: false, message: "Unknown action" };
  }
}
