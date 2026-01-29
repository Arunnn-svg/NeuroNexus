import { pgTable, text, serial, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

// Import Auth and Chat models
export * from "./models/auth";
export * from "./models/chat";

import { users } from "./models/auth";

// === PROFILES ===
export const profiles = pgTable("profiles", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull().references(() => users.id),
  displayName: text("display_name"),
  bio: text("bio"),
  // Neuro-inclusive preferences
  fontPreference: text("font_preference").default("inter").notNull(), // inter, dyslexia-friendly, etc.
  contrastLevel: text("contrast_level").default("normal").notNull(), // normal, high
  layoutDensity: text("layout_density").default("comfortable").notNull(), // comfortable, compact, spacious
  aiAssistanceLevel: text("ai_assistance_level").default("medium").notNull(), // low, medium, high (for task breakdown detail)
  themeColor: text("theme_color").default("blue").notNull(),
});

// === TASKS ===
export const tasks = pgTable("tasks", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull().references(() => users.id),
  title: text("title").notNull(),
  description: text("description"),
  status: text("status").default("todo").notNull(), // todo, in_progress, completed
  priority: text("priority").default("medium").notNull(), // low, medium, high
  dueDate: timestamp("due_date"),
  estimatedDuration: integer("estimated_duration"), // in minutes
  parentId: integer("parent_id"), // Self-reference for subtasks
  position: integer("position").default(0), // For ordering
  createdAt: timestamp("created_at").defaultNow(),
});

// === SCHEDULES/ROUTINES ===
export const schedules = pgTable("schedules", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull().references(() => users.id),
  title: text("title").notNull(),
  startTime: text("start_time").notNull(), // HH:mm format
  daysOfWeek: jsonb("days_of_week").$type<string[]>(), // ["monday", "tuesday", ...]
  isActive: boolean("is_active").default(true),
});

// === RELATIONS ===
export const profilesRelations = relations(profiles, ({ one }) => ({
  user: one(users, {
    fields: [profiles.userId],
    references: [users.id],
  }),
}));

export const tasksRelations = relations(tasks, ({ one, many }) => ({
  user: one(users, {
    fields: [tasks.userId],
    references: [users.id],
  }),
  parent: one(tasks, {
    fields: [tasks.parentId],
    references: [tasks.id],
    relationName: "subtasks",
  }),
  subtasks: many(tasks, {
    relationName: "subtasks",
  }),
}));

export const schedulesRelations = relations(schedules, ({ one }) => ({
  user: one(users, {
    fields: [schedules.userId],
    references: [users.id],
  }),
}));

// === ZOD SCHEMAS ===
export const insertProfileSchema = createInsertSchema(profiles).omit({ id: true, userId: true });
export const insertTaskSchema = createInsertSchema(tasks).omit({ id: true, createdAt: true, userId: true });
export const insertScheduleSchema = createInsertSchema(schedules).omit({ id: true, userId: true });

// === EXPLICIT TYPES ===
export type Profile = typeof profiles.$inferSelect;
export type InsertProfile = z.infer<typeof insertProfileSchema>;

export type Task = typeof tasks.$inferSelect;
export type InsertTask = z.infer<typeof insertTaskSchema>;

export type Schedule = typeof schedules.$inferSelect;
export type InsertSchedule = z.infer<typeof insertScheduleSchema>;

// === API CONTRACT TYPES ===
export type CreateTaskRequest = InsertTask;
export type UpdateTaskRequest = Partial<InsertTask>;

export type CreateScheduleRequest = InsertSchedule;
export type UpdateScheduleRequest = Partial<InsertSchedule>;

export type CreateProfileRequest = InsertProfile;
export type UpdateProfileRequest = Partial<InsertProfile>;

export type TaskBreakdownRequest = {
  taskTitle: string;
  taskDescription?: string;
  assistanceLevel?: string;
};

export type TaskBreakdownResponse = {
  steps: { title: string; estimatedDuration: number }[];
};
