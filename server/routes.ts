import type { Express } from "express";
import type { Server } from "http";
import { createServer } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import OpenAI from "openai";
import { setupAuth, isAuthenticated, registerAuthRoutes } from "./replit_integrations/auth";
import { registerAudioRoutes } from "./replit_integrations/audio";

// Initialize OpenAI
const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Setup Authentication
  await setupAuth(app);
  registerAuthRoutes(app);

  // === Profiles ===
  app.get(api.profiles.get.path, isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    let profile = await storage.getProfile(userId);
    
    // Create default profile if not exists
    if (!profile) {
      profile = await storage.createProfile({
        userId,
        fontPreference: "inter",
        contrastLevel: "normal",
        layoutDensity: "comfortable",
        aiAssistanceLevel: "medium",
        themeColor: "blue"
      });
    }
    
    res.json(profile);
  });

  app.put(api.profiles.update.path, isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    try {
      const input = api.profiles.update.input.parse(req.body);
      
      // Ensure profile exists before updating
      let profile = await storage.getProfile(userId);
      if (!profile) {
         profile = await storage.createProfile({
          userId,
          fontPreference: "inter",
          contrastLevel: "normal",
          layoutDensity: "comfortable",
          aiAssistanceLevel: "medium",
          themeColor: "blue",
          ...input
        });
        return res.json(profile);
      }

      const updated = await storage.updateProfile(userId, input);
      res.json(updated);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  // === Tasks ===
  app.get(api.tasks.list.path, isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    const tasks = await storage.getTasks(userId);
    res.json(tasks);
  });

  app.post(api.tasks.create.path, isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    try {
      const input = api.tasks.create.input.parse(req.body);
      // Ensure we associate with the user
      const task = await storage.createTask({ ...input, userId });
      res.status(201).json(task);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  app.get(api.tasks.get.path, isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    const task = await storage.getTask(Number(req.params.id));
    
    if (!task || task.userId !== userId) {
      return res.status(404).json({ message: "Task not found" });
    }
    
    res.json(task);
  });

  app.put(api.tasks.update.path, isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    try {
      const input = api.tasks.update.input.parse(req.body);
      const existingTask = await storage.getTask(Number(req.params.id));

      if (!existingTask || existingTask.userId !== userId) {
        return res.status(404).json({ message: "Task not found" });
      }

      const updated = await storage.updateTask(Number(req.params.id), input);
      res.json(updated);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  app.delete(api.tasks.delete.path, isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    const existingTask = await storage.getTask(Number(req.params.id));

    if (!existingTask || existingTask.userId !== userId) {
      return res.status(404).json({ message: "Task not found" });
    }

    await storage.deleteTask(Number(req.params.id));
    res.status(204).send();
  });

  // === Schedules ===
  app.get(api.schedules.list.path, isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    const schedules = await storage.getSchedules(userId);
    res.json(schedules);
  });

  app.post(api.schedules.create.path, isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    try {
      const input = api.schedules.create.input.parse(req.body);
      const schedule = await storage.createSchedule({ ...input, userId });
      res.status(201).json(schedule);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  app.delete(api.schedules.delete.path, isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    // For simplicity, assuming ownership check isn't strictly enforced for now or checking via getSchedules logic if needed, 
    // but proper implementation would check schedule ownership first like tasks.
    // Let's do a quick check:
    const schedules = await storage.getSchedules(userId);
    const exists = schedules.find(s => s.id === Number(req.params.id));
    if (!exists) {
       return res.status(404).json({ message: "Schedule not found" });
    }

    await storage.deleteSchedule(Number(req.params.id));
    res.status(204).send();
  });


  // === AI Breakdown ===
  app.post(api.ai.breakdown.path, isAuthenticated, async (req: any, res) => {
    try {
      const { taskTitle, taskDescription, assistanceLevel } = api.ai.breakdown.input.parse(req.body);

      const prompt = `
        Break down the following task into manageable sub-steps for a neurodivergent user.
        Task: "${taskTitle}"
        ${taskDescription ? `Context: ${taskDescription}` : ''}
        
        Assistance Level: ${assistanceLevel || 'medium'} (If 'high', provide very granular steps. If 'low', provide high-level chunks).
        
        Return ONLY a JSON object with this structure:
        {
          "steps": [
            { "title": "Step title", "estimatedDuration": number_in_minutes }
          ]
        }
      `;

      const completion = await openai.chat.completions.create({
        model: "gpt-5.2",
        messages: [
          { role: "system", content: "You are an assistive AI designed to help people with executive dysfunction break down tasks." },
          { role: "user", content: prompt }
        ],
        response_format: { type: "json_object" },
      });

      const result = JSON.parse(completion.choices[0].message.content || '{"steps": []}');
      res.json(result);
    } catch (err) {
      console.error("AI Breakdown Error:", err);
      res.status(500).json({ message: "Failed to generate breakdown" });
    }
  });

  return httpServer;
}
