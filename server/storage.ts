import { eq, and, desc } from "drizzle-orm";
import { db } from "./db";
import {
  patients, messages, labResults, interventions,
  type Patient, type InsertPatient,
  type Message, type InsertMessage,
  type LabResult, type InsertLabResult,
  type Intervention, type InsertIntervention,
} from "@shared/schema";

export interface IStorage {
  createPatient(data: InsertPatient): Promise<Patient>;
  getPatientByEmail(email: string): Promise<Patient | undefined>;
  getPatientBySessionId(sessionId: string): Promise<Patient | undefined>;
  updatePatient(id: string, data: Partial<Patient>): Promise<Patient | undefined>;
  deletePatient(id: string): Promise<void>;

  getMessages(patientId: string): Promise<Message[]>;
  createMessage(data: InsertMessage): Promise<Message>;

  getLabResults(patientId: string, metric?: string): Promise<LabResult[]>;
  createLabResult(data: InsertLabResult): Promise<LabResult>;

  getInterventions(patientId: string, metric?: string): Promise<Intervention[]>;
  createIntervention(data: InsertIntervention): Promise<Intervention>;
}

export class DatabaseStorage implements IStorage {
  async createPatient(data: InsertPatient): Promise<Patient> {
    const [patient] = await db.insert(patients).values(data).returning();
    return patient;
  }

  async getPatientByEmail(email: string): Promise<Patient | undefined> {
    const [patient] = await db.select().from(patients).where(eq(patients.email, email));
    return patient;
  }

  async getPatientBySessionId(sessionId: string): Promise<Patient | undefined> {
    const [patient] = await db.select().from(patients).where(eq(patients.sessionId, sessionId));
    return patient;
  }

  async updatePatient(id: string, data: Partial<Patient>): Promise<Patient | undefined> {
    const [patient] = await db.update(patients).set(data).where(eq(patients.id, id)).returning();
    return patient;
  }

  async deletePatient(id: string): Promise<void> {
    await db.delete(messages).where(eq(messages.patientId, id));
    await db.delete(labResults).where(eq(labResults.patientId, id));
    await db.delete(interventions).where(eq(interventions.patientId, id));
    await db.delete(patients).where(eq(patients.id, id));
  }

  async getMessages(patientId: string): Promise<Message[]> {
    return db.select().from(messages).where(eq(messages.patientId, patientId)).orderBy(messages.createdAt);
  }

  async createMessage(data: InsertMessage): Promise<Message> {
    const [message] = await db.insert(messages).values(data).returning();
    return message;
  }

  async getLabResults(patientId: string, metric?: string): Promise<LabResult[]> {
    if (metric) {
      return db.select().from(labResults)
        .where(and(eq(labResults.patientId, patientId), eq(labResults.metric, metric)))
        .orderBy(labResults.date);
    }
    return db.select().from(labResults).where(eq(labResults.patientId, patientId)).orderBy(labResults.date);
  }

  async createLabResult(data: InsertLabResult): Promise<LabResult> {
    const [result] = await db.insert(labResults).values(data).returning();
    return result;
  }

  async getInterventions(patientId: string, metric?: string): Promise<Intervention[]> {
    if (metric) {
      return db.select().from(interventions)
        .where(and(eq(interventions.patientId, patientId), eq(interventions.metric, metric)))
        .orderBy(interventions.date);
    }
    return db.select().from(interventions).where(eq(interventions.patientId, patientId)).orderBy(interventions.date);
  }

  async createIntervention(data: InsertIntervention): Promise<Intervention> {
    const [intervention] = await db.insert(interventions).values(data).returning();
    return intervention;
  }
}

export const storage = new DatabaseStorage();
