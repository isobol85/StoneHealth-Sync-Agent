import { sql } from "drizzle-orm";
import { pgTable, text, varchar, boolean, integer, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const patients = pgTable("patients", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  fullName: text("full_name").notNull(),
  phoneNumber: text("phone_number").notNull(),
  email: text("email").notNull().unique(),
  onboardingCode: text("onboarding_code"),
  virtualPhoneNumber: text("virtual_phone_number"),
  sessionId: text("session_id").unique(),
  smsEnabled: boolean("sms_enabled").default(true),
  whatsappEnabled: boolean("whatsapp_enabled").default(false),
  voiceEnabled: boolean("voice_enabled").default(false),
  emailEnabled: boolean("email_enabled").default(true),
  notificationFrequency: text("notification_frequency").default("few_times_week"),
  quietHoursEnabled: boolean("quiet_hours_enabled").default(false),
  quietHoursStart: text("quiet_hours_start").default("22:00"),
  quietHoursEnd: text("quiet_hours_end").default("08:00"),
  pausedCommunications: boolean("paused_communications").default(false),
  recordsConnected: boolean("records_connected").default(false),
  recordsProvider: text("records_provider"),
  recordsLastSynced: timestamp("records_last_synced"),
  recordsLabCount: integer("records_lab_count").default(0),
  recordsMedCount: integer("records_med_count").default(0),
  recordsConditionCount: integer("records_condition_count").default(0),
});

export const messages = pgTable("messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  patientId: varchar("patient_id").notNull(),
  sender: text("sender").notNull(),
  content: text("content").notNull(),
  messageType: text("message_type").default("text"),
  cardData: jsonb("card_data"),
  chips: jsonb("chips"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const labResults = pgTable("lab_results", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  patientId: varchar("patient_id").notNull(),
  metric: text("metric").notNull(),
  value: integer("value").notNull(),
  unit: text("unit").notNull(),
  date: timestamp("date").notNull(),
});

export const interventions = pgTable("interventions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  patientId: varchar("patient_id").notNull(),
  metric: text("metric").notNull(),
  label: text("label").notNull(),
  date: timestamp("date").notNull(),
});

export const insertPatientSchema = createInsertSchema(patients).omit({ id: true });
export const insertMessageSchema = createInsertSchema(messages).omit({ id: true, createdAt: true });
export const insertLabResultSchema = createInsertSchema(labResults).omit({ id: true });
export const insertInterventionSchema = createInsertSchema(interventions).omit({ id: true });

export const onboardSchema = z.object({
  code: z.string().optional(),
  fullName: z.string().min(2, "Please enter your name"),
  phoneNumber: z.string().min(10, "Please enter a valid phone number"),
  email: z.string().email("Please enter a valid email address"),
});

export type Patient = typeof patients.$inferSelect;
export type InsertPatient = z.infer<typeof insertPatientSchema>;
export type Message = typeof messages.$inferSelect;
export type InsertMessage = z.infer<typeof insertMessageSchema>;
export type LabResult = typeof labResults.$inferSelect;
export type InsertLabResult = z.infer<typeof insertLabResultSchema>;
export type Intervention = typeof interventions.$inferSelect;
export type InsertIntervention = z.infer<typeof insertInterventionSchema>;
