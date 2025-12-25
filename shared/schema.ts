
import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, jsonb, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const projects = pgTable("projects", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  apiKey: text("api_key").notNull().unique(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  tier: text("tier").notNull().default("tier1"), // tier1, tier2, tier3
  monthlyCreditsLimit: integer("monthly_credits_limit").notNull().default(100),
  creditsUsed: integer("credits_used").notNull().default(0),
  lastResetAt: timestamp("last_reset_at").defaultNow().notNull(),
  appsumoCode: text("appsumo_code"), // For AppSumo license tracking
  source: text("source").notNull().default("direct"), // direct, appsumo
});

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  projectId: varchar("project_id").notNull().references(() => projects.id),
  role: text("role").notNull().default("user"), // admin, user
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const analyses = pgTable("analyses", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  projectId: varchar("project_id").notNull().references(() => projects.id),
  userId: varchar("user_id").notNull().references(() => users.id),
  machineName: text("machine_name").notNull(),
  machineType: text("machine_type").notNull(),
  diagnosis: jsonb("diagnosis").notNull(),
  spectrogramData: jsonb("spectrogram_data").notNull(),
  handoverContext: jsonb("handover_context"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const handovers = pgTable("handovers", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  projectId: varchar("project_id").notNull().references(() => projects.id),
  userId: varchar("user_id").notNull().references(() => users.id),
  transcript: text("transcript").notNull(),
  extractedData: jsonb("extracted_data").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const apiUsage = pgTable("api_usage", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  projectId: varchar("project_id").notNull().references(() => projects.id),
  endpoint: text("endpoint").notNull(),
  creditsConsumed: integer("credits_consumed").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
  projectId: true,
});

export const insertProjectSchema = createInsertSchema(projects);

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type Project = typeof projects.$inferSelect;
export type Analysis = typeof analyses.$inferSelect;
