import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { randomUUID } from "crypto";

function getSessionId(req: Request): string | null {
  return req.headers["x-session-id"] as string || null;
}

async function getPatient(req: Request) {
  const sessionId = getSessionId(req);
  if (!sessionId) return null;
  return storage.getPatientBySessionId(sessionId);
}

const AGENT_RESPONSES: Record<string, { content: string; cards?: any[]; chips?: string[] }> = {
  default: {
    content: "I'm here to help you prevent kidney stones. What would you like to know?",
    chips: ["My diet plan", "Lab results explained", "Hydration tips"],
  },
  "get started": {
    content: "Welcome! I'm your kidney stone prevention agent. I can help you understand your lab results, manage your diet, track your hydration, and stay on top of your medications. What would you like to start with?",
    chips: ["Tell me about my medications", "What should I eat?", "Show my history"],
  },
  "tell me about my medications": {
    content: "Based on your records, here are your current medications for stone prevention:",
    cards: [
      {
        type: "medication",
        icon: "Rx",
        title: "Potassium Citrate",
        dosage: "15 mEq twice daily with meals",
        nextDose: "Next dose: Tonight with dinner",
      },
      {
        type: "medication",
        icon: "Rx",
        title: "Hydrochlorothiazide",
        dosage: "25 mg once daily in the morning",
        nextDose: "Next dose: Tomorrow morning",
      },
    ],
    chips: ["Side effects?", "Can I take with food?", "Refill reminders"],
  },
  "what should i eat?": {
    content: "Here's a personalized dietary guide based on your calcium oxalate stone type:",
    cards: [
      {
        type: "food_list",
        icon: "Nutrition",
        title: "Dietary Recommendations",
        sections: [
          {
            type: "increase",
            header: "Increase These",
            items: ["Citrus fruits (lemons, oranges)", "Low-fat dairy products", "Water-rich vegetables (cucumber, celery)"],
          },
          {
            type: "decrease",
            header: "Limit These",
            items: ["Spinach & rhubarb (high oxalate)", "Excess sodium (processed foods)", "Animal protein (red meat)"],
          },
        ],
      },
    ],
    chips: ["Meal plan ideas", "Snack suggestions", "Restaurant tips"],
  },
  "show my history": {
    content: "Your stone prevention journey has been going well. Your citrate levels have improved 15% over the last 3 months, and your hydration consistency is up. Keep it going!",
    chips: ["View trends", "Recent labs", "What's next?"],
  },
};

function getAgentResponse(input: string) {
  const lower = input.toLowerCase().trim();
  for (const [key, value] of Object.entries(AGENT_RESPONSES)) {
    if (key !== "default" && lower.includes(key)) {
      return value;
    }
  }
  return AGENT_RESPONSES.default;
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  app.post("/api/onboard", async (req: Request, res: Response) => {
    try {
      const { fullName, phoneNumber, email, code } = req.body;

      if (!fullName || !phoneNumber || !email) {
        return res.status(400).json({ message: "Missing required fields" });
      }

      const existing = await storage.getPatientByEmail(email.toLowerCase());
      if (existing) {
        return res.status(409).json({ message: "Email already registered" });
      }

      const sessionId = randomUUID();
      const areaCode = phoneNumber.replace(/\D/g, "").slice(1, 4) || "555";
      const virtualPhoneNumber = `+1${areaCode}555${Math.floor(1000 + Math.random() * 9000)}`;

      const patient = await storage.createPatient({
        fullName,
        phoneNumber,
        email: email.toLowerCase(),
        onboardingCode: code || null,
        sessionId,
        virtualPhoneNumber,
      });

      await storage.createMessage({
        patientId: patient.id,
        sender: "agent",
        content: `Hi ${fullName.split(" ")[0]}! I'm your Stone prevention agent. I'm here to help you understand your lab results, manage your diet, and prevent future kidney stones. How can I help you today?`,
        messageType: "text",
        chips: ["Get started", "Tell me about my medications", "What should I eat?"],
      });

      res.json({
        success: true,
        sessionId,
        virtualPhoneNumber,
      });
    } catch (error: any) {
      console.error("Onboard error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/messages", async (req: Request, res: Response) => {
    const patient = await getPatient(req);
    if (!patient) return res.status(401).json({ message: "Unauthorized" });

    const msgs = await storage.getMessages(patient.id);
    res.json(msgs);
  });

  app.post("/api/messages", async (req: Request, res: Response) => {
    const patient = await getPatient(req);
    if (!patient) return res.status(401).json({ message: "Unauthorized" });

    const { content } = req.body;
    if (!content) return res.status(400).json({ message: "Content is required" });

    await storage.createMessage({
      patientId: patient.id,
      sender: "user",
      content,
      messageType: "text",
    });

    const agentResponse = getAgentResponse(content);
    const agentMsg = await storage.createMessage({
      patientId: patient.id,
      sender: "agent",
      content: agentResponse.content,
      messageType: agentResponse.cards ? "card" : "text",
      cardData: agentResponse.cards || null,
      chips: agentResponse.chips || null,
    });

    res.json(agentMsg);
  });

  app.get("/api/labs/:metric", async (req: Request, res: Response) => {
    const patient = await getPatient(req);
    if (!patient) return res.status(401).json({ message: "Unauthorized" });

    const { metric } = req.params;
    const results = await storage.getLabResults(patient.id, metric);
    const ivs = await storage.getInterventions(patient.id, metric);

    if (results.length === 0) {
      return res.json({
        metric,
        unit: "",
        targetMin: 0,
        targetMax: 0,
        dataPoints: [],
        interventions: [],
        annotation: "",
      });
    }

    const metricConfigs: Record<string, { unit: string; targetMin: number; targetMax: number; displayName: string }> = {
      ss_caox: { unit: "DG", targetMin: 0, targetMax: 2, displayName: "CaOx supersaturation" },
      ss_caphos: { unit: "DG", targetMin: 0, targetMax: 1, displayName: "CaP supersaturation" },
      ss_ua: { unit: "DG", targetMin: 0, targetMax: 1, displayName: "uric acid supersaturation" },
      citrate: { unit: "mg/day", targetMin: 320, targetMax: 640, displayName: "citrate" },
      oxalate: { unit: "mg/day", targetMin: 10, targetMax: 40, displayName: "oxalate" },
      calcium: { unit: "mg/day", targetMin: 100, targetMax: 300, displayName: "calcium" },
      sodium: { unit: "mEq/day", targetMin: 50, targetMax: 150, displayName: "sodium" },
      ph: { unit: "", targetMin: 6.0, targetMax: 7.0, displayName: "pH" },
      volume: { unit: "L/day", targetMin: 2.0, targetMax: 3.0, displayName: "volume" },
      uun: { unit: "g/day", targetMin: 6, targetMax: 14, displayName: "urea nitrogen" },
      sulfate: { unit: "mEq/day", targetMin: 15, targetMax: 30, displayName: "sulfate" },
      ammonium: { unit: "mEq/day", targetMin: 15, targetMax: 40, displayName: "ammonium" },
      phosphorus: { unit: "mg/day", targetMin: 600, targetMax: 1100, displayName: "phosphorus" },
    };

    const config = metricConfigs[metric] || { unit: "", targetMin: 0, targetMax: 100, displayName: metric };
    const lastValue = results[results.length - 1];
    const lastActual = lastValue.value / 100;
    const inRange = lastActual >= config.targetMin && lastActual <= config.targetMax;

    res.json({
      metric,
      unit: config.unit,
      targetMin: config.targetMin,
      targetMax: config.targetMax,
      dataPoints: results.map((r) => ({ date: r.date, value: r.value })),
      interventions: ivs.map((i) => ({ date: i.date, label: i.label })),
      annotation: inRange
        ? `Your ${config.displayName} is within the target range. Keep up the good work!`
        : `Alert: Your ${config.displayName} is outside the target range. Discuss with your provider.`,
    });
  });

  app.get("/api/records/status", async (req: Request, res: Response) => {
    const patient = await getPatient(req);
    if (!patient) return res.status(401).json({ message: "Unauthorized" });

    res.json({
      connected: patient.recordsConnected || false,
      provider: patient.recordsProvider || null,
      lastSynced: patient.recordsLastSynced || null,
      summary: patient.recordsConnected
        ? {
            labs: patient.recordsLabCount || 0,
            medications: patient.recordsMedCount || 0,
            conditions: patient.recordsConditionCount || 0,
          }
        : null,
    });
  });

  app.post("/api/oauth/initiate", async (req: Request, res: Response) => {
    const patient = await getPatient(req);
    if (!patient) return res.status(401).json({ message: "Unauthorized" });

    const { providerId } = req.body;

    const providerNames: Record<string, string> = {
      urology_va: "Urology of Virginia",
      sentara: "Sentara MyChart",
      epic: "Epic MyChart",
      cerner: "Cerner Patient Portal",
      mayo: "Mayo Clinic MyChart",
      kaiser: "Kaiser Permanente",
      cleveland: "Cleveland Clinic MyChart",
      duke: "Duke MyChart",
    };

    await storage.updatePatient(patient.id, {
      recordsConnected: true,
      recordsProvider: providerNames[providerId] || "MyChart",
      recordsLastSynced: new Date(),
      recordsLabCount: 12,
      recordsMedCount: 3,
      recordsConditionCount: 2,
    });

    const now = new Date();
    const seedMetrics: Record<string, { base: number; range: number; unit: string; interventionLabel?: string }> = {
      ss_caox: { base: 180, range: 150, unit: "DG", interventionLabel: "Started potassium citrate" },
      ss_caphos: { base: 80, range: 60, unit: "DG", interventionLabel: "Increased fluid intake" },
      ss_ua: { base: 120, range: 100, unit: "DG", interventionLabel: "Reduced purine intake" },
      citrate: { base: 38000, range: 20000, unit: "mg/day", interventionLabel: "Started potassium citrate" },
      oxalate: { base: 3200, range: 2000, unit: "mg/day", interventionLabel: "Low-oxalate diet started" },
      calcium: { base: 20000, range: 10000, unit: "mg/day" },
      sodium: { base: 12000, range: 6000, unit: "mEq/day", interventionLabel: "Low-sodium diet counseling" },
      ph: { base: 620, range: 80, unit: "" },
      volume: { base: 220, range: 60, unit: "L/day", interventionLabel: "Increased water intake goal" },
      uun: { base: 1000, range: 400, unit: "g/day", interventionLabel: "Protein intake reduced" },
      sulfate: { base: 2200, range: 800, unit: "mEq/day", interventionLabel: "Reduced animal protein" },
      ammonium: { base: 2800, range: 1200, unit: "mEq/day" },
      phosphorus: { base: 85000, range: 30000, unit: "mg/day" },
    };

    for (const [metric, conf] of Object.entries(seedMetrics)) {
      for (let i = 5; i >= 0; i--) {
        const date = new Date(now);
        date.setMonth(date.getMonth() - i);
        const trend = (5 - i) * (conf.range / 15);
        const value = Math.round(conf.base + trend + (Math.random() - 0.5) * conf.range * 0.3);
        await storage.createLabResult({
          patientId: patient.id,
          metric,
          value,
          unit: conf.unit,
          date,
        });
      }

      if (conf.interventionLabel && Math.random() > 0.3) {
        const interventionDate = new Date(now);
        interventionDate.setMonth(interventionDate.getMonth() - 3);
        await storage.createIntervention({
          patientId: patient.id,
          metric,
          label: conf.interventionLabel,
          date: interventionDate,
        });
      }
    }

    res.json({ success: true });
  });

  app.post("/api/oauth/disconnect", async (req: Request, res: Response) => {
    const patient = await getPatient(req);
    if (!patient) return res.status(401).json({ message: "Unauthorized" });

    await storage.updatePatient(patient.id, {
      recordsConnected: false,
      recordsProvider: null,
      recordsLastSynced: null,
      recordsLabCount: 0,
      recordsMedCount: 0,
      recordsConditionCount: 0,
    });

    res.json({ success: true });
  });

  app.post("/api/oauth/resync", async (req: Request, res: Response) => {
    const patient = await getPatient(req);
    if (!patient) return res.status(401).json({ message: "Unauthorized" });

    await storage.updatePatient(patient.id, {
      recordsLastSynced: new Date(),
    });

    res.json({ success: true });
  });

  app.get("/api/profile", async (req: Request, res: Response) => {
    const patient = await getPatient(req);
    if (!patient) return res.status(401).json({ message: "Unauthorized" });

    res.json({
      name: patient.fullName,
      phone: patient.phoneNumber,
      email: patient.email,
      communicationChannels: {
        sms: patient.smsEnabled ?? true,
        whatsapp: patient.whatsappEnabled ?? false,
        voice: patient.voiceEnabled ?? false,
        email: patient.emailEnabled ?? true,
      },
      notificationFrequency: patient.notificationFrequency || "few_times_week",
      quietHours: {
        enabled: patient.quietHoursEnabled ?? false,
        startTime: patient.quietHoursStart || "22:00",
        endTime: patient.quietHoursEnd || "08:00",
      },
      recordsConnected: {
        connected: patient.recordsConnected || false,
        provider: patient.recordsProvider || null,
        lastSynced: patient.recordsLastSynced || null,
      },
      pausedCommunications: patient.pausedCommunications || false,
    });
  });

  app.patch("/api/profile", async (req: Request, res: Response) => {
    const patient = await getPatient(req);
    if (!patient) return res.status(401).json({ message: "Unauthorized" });

    const updates: Partial<any> = {};

    if (req.body.name) updates.fullName = req.body.name;
    if (req.body.phone) updates.phoneNumber = req.body.phone;
    if (req.body.email) updates.email = req.body.email;
    if (req.body.notificationFrequency) updates.notificationFrequency = req.body.notificationFrequency;
    if (typeof req.body.pausedCommunications === "boolean") updates.pausedCommunications = req.body.pausedCommunications;

    if (req.body.communicationChannels) {
      const ch = req.body.communicationChannels;
      if (typeof ch.sms === "boolean") updates.smsEnabled = ch.sms;
      if (typeof ch.whatsapp === "boolean") updates.whatsappEnabled = ch.whatsapp;
      if (typeof ch.voice === "boolean") updates.voiceEnabled = ch.voice;
      if (typeof ch.email === "boolean") updates.emailEnabled = ch.email;
    }

    if (req.body.quietHours) {
      const qh = req.body.quietHours;
      if (typeof qh.enabled === "boolean") updates.quietHoursEnabled = qh.enabled;
      if (qh.startTime) updates.quietHoursStart = qh.startTime;
      if (qh.endTime) updates.quietHoursEnd = qh.endTime;
    }

    await storage.updatePatient(patient.id, updates);
    res.json({ success: true });
  });

  app.post("/api/account/delete", async (req: Request, res: Response) => {
    const patient = await getPatient(req);
    if (!patient) return res.status(401).json({ message: "Unauthorized" });

    if (!req.body.confirmed) {
      return res.status(400).json({ message: "Confirmation required" });
    }

    await storage.deletePatient(patient.id);
    res.json({ success: true });
  });

  return httpServer;
}
