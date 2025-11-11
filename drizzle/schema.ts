import { int, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Perfil estendido do usuário com informações para discipulado
 */
export const userProfiles = mysqlTable("user_profiles", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  age: int("age"),
  city: varchar("city", { length: 255 }),
  church: varchar("church", { length: 255 }),
  completedOnboarding: int("completed_onboarding").default(0).notNull(), // 0 = false, 1 = true
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type UserProfile = typeof userProfiles.$inferSelect;
export type InsertUserProfile = typeof userProfiles.$inferInsert;

/**
 * Planos de discipulado escolhidos pelos usuários
 */
export const discipleshipPlans = mysqlTable("discipleship_plans", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  theme: varchar("theme", { length: 255 }).notNull(), // Tema escolhido
  customTheme: text("custom_theme"), // Tema personalizado se aplicável
  weeksDuration: int("weeks_duration").notNull(), // 1-12 semanas
  startDate: timestamp("start_date").notNull(),
  endDate: timestamp("end_date").notNull(),
  status: mysqlEnum("status", ["active", "paused", "completed", "cancelled"]).default("active").notNull(),
  completedWeeks: int("completed_weeks").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type DiscipleshipPlan = typeof discipleshipPlans.$inferSelect;
export type InsertDiscipleshipPlan = typeof discipleshipPlans.$inferInsert;

/**
 * Estudos semanais gerados para cada plano
 */
export const weeklyStudies = mysqlTable("weekly_studies", {
  id: int("id").autoincrement().primaryKey(),
  planId: int("plan_id").notNull().references(() => discipleshipPlans.id, { onDelete: "cascade" }),
  weekNumber: int("week_number").notNull(), // 1-12
  title: varchar("title", { length: 500 }).notNull(),
  bibleText: text("bible_text").notNull(), // Texto bíblico principal
  bibleReference: varchar("bible_reference", { length: 255 }).notNull(), // Ex: João 3:16-18
  explanation: text("explanation").notNull(), // Explicação do texto
  reflection: text("reflection").notNull(), // Reflexão prática
  weeklyChallenge: text("weekly_challenge").notNull(), // Desafio da semana
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type WeeklyStudy = typeof weeklyStudies.$inferSelect;
export type InsertWeeklyStudy = typeof weeklyStudies.$inferInsert;

/**
 * Devocionais diários gerados
 */
export const dailyDevotionals = mysqlTable("daily_devotionals", {
  id: int("id").autoincrement().primaryKey(),
  planId: int("plan_id").notNull().references(() => discipleshipPlans.id, { onDelete: "cascade" }),
  dayNumber: int("day_number").notNull(), // Dia relativo ao plano
  verse: text("verse").notNull(), // Versículo do dia
  verseReference: varchar("verse_reference", { length: 255 }).notNull(),
  explanation: text("explanation").notNull(), // Breve explicação
  prayer: text("prayer").notNull(), // Oração guiada
  practicalApplication: text("practical_application").notNull(), // Aplicação prática
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type DailyDevotional = typeof dailyDevotionals.$inferSelect;
export type InsertDailyDevotional = typeof dailyDevotionals.$inferInsert;

/**
 * Progresso do usuário nos estudos e devocionais
 */
export const userProgress = mysqlTable("user_progress", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  planId: int("plan_id").notNull().references(() => discipleshipPlans.id, { onDelete: "cascade" }),
  studyId: int("study_id").references(() => weeklyStudies.id, { onDelete: "cascade" }),
  devotionalId: int("devotional_id").references(() => dailyDevotionals.id, { onDelete: "cascade" }),
  type: mysqlEnum("type", ["study", "devotional"]).notNull(),
  completed: int("completed").default(0).notNull(), // 0 = false, 1 = true
  completedAt: timestamp("completed_at"),
  learnings: text("learnings"), // O que aprendeu
  challenges: text("challenges"), // Desafios enfrentados
  applied: text("applied"), // O que colocou em prática
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type UserProgress = typeof userProgress.$inferSelect;
export type InsertUserProgress = typeof userProgress.$inferInsert;

/**
 * Anotações pessoais do usuário
 */
export const userNotes = mysqlTable("user_notes", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  planId: int("plan_id").references(() => discipleshipPlans.id, { onDelete: "cascade" }),
  studyId: int("study_id").references(() => weeklyStudies.id, { onDelete: "cascade" }),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type UserNote = typeof userNotes.$inferSelect;
export type InsertUserNote = typeof userNotes.$inferInsert;

/**
 * Configurações personalizáveis do usuário
 */
export const userSettings = mysqlTable("user_settings", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("user_id").notNull().unique().references(() => users.id, { onDelete: "cascade" }),
  devotionalTime: mysqlEnum("devotional_time", ["morning", "afternoon", "evening"]).default("morning").notNull(),
  devotionalHour: int("devotional_hour").default(8).notNull(), // Hora específica (0-23)
  enableNotifications: int("enable_notifications").default(1).notNull(), // 0 = false, 1 = true
  enableAudio: int("enable_audio").default(0).notNull(), // 0 = false, 1 = true
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type UserSettings = typeof userSettings.$inferSelect;
export type InsertUserSettings = typeof userSettings.$inferInsert;