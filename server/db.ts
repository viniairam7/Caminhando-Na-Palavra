import { eq, desc } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { 
  InsertUser, 
  users, 
  userProfiles, 
  InsertUserProfile,
  discipleshipPlans,
  InsertDiscipleshipPlan,
  weeklyStudies,
  InsertWeeklyStudy,
  dailyDevotionals,
  InsertDailyDevotional,
  userProgress,
  InsertUserProgress,
  userNotes,
  InsertUserNote,
  userSettings,
  InsertUserSettings
} from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// ============ USER PROFILES ============
export async function getUserProfile(userId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(userProfiles).where(eq(userProfiles.userId, userId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createUserProfile(profile: InsertUserProfile) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(userProfiles).values(profile);
  return result;
}

export async function updateUserProfile(userId: number, updates: Partial<InsertUserProfile>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(userProfiles).set(updates).where(eq(userProfiles.userId, userId));
}

// ============ DISCIPLESHIP PLANS ============
export async function createDiscipleshipPlan(plan: InsertDiscipleshipPlan) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(discipleshipPlans).values(plan);
  // Buscar o plano criado
  const result = await db.select().from(discipleshipPlans)
    .where(eq(discipleshipPlans.userId, plan.userId))
    .orderBy(desc(discipleshipPlans.createdAt))
    .limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getUserActivePlan(userId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(discipleshipPlans)
    .where(eq(discipleshipPlans.userId, userId))
    .orderBy(desc(discipleshipPlans.createdAt));
  return result.find(p => p.status === "active");
}

export async function getUserPlans(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(discipleshipPlans)
    .where(eq(discipleshipPlans.userId, userId))
    .orderBy(desc(discipleshipPlans.createdAt));
}

export async function getPlanById(planId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(discipleshipPlans)
    .where(eq(discipleshipPlans.id, planId))
    .limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function updatePlanStatus(planId: number, status: "active" | "paused" | "completed" | "cancelled") {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(discipleshipPlans).set({ status }).where(eq(discipleshipPlans.id, planId));
}

export async function updatePlanProgress(planId: number, completedWeeks: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(discipleshipPlans).set({ completedWeeks }).where(eq(discipleshipPlans.id, planId));
}

// ============ WEEKLY STUDIES ============
export async function createWeeklyStudy(study: InsertWeeklyStudy) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(weeklyStudies).values(study);
}

export async function getPlanStudies(planId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(weeklyStudies)
    .where(eq(weeklyStudies.planId, planId))
    .orderBy(weeklyStudies.weekNumber);
}

export async function getStudyByWeek(planId: number, weekNumber: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(weeklyStudies)
    .where(eq(weeklyStudies.planId, planId));
  return result.find(s => s.weekNumber === weekNumber);
}

// ============ DAILY DEVOTIONALS ============
export async function createDailyDevotional(devotional: InsertDailyDevotional) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(dailyDevotionals).values(devotional);
}

export async function getPlanDevotionals(planId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(dailyDevotionals)
    .where(eq(dailyDevotionals.planId, planId))
    .orderBy(dailyDevotionals.dayNumber);
}

export async function getDevotionalByDay(planId: number, dayNumber: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(dailyDevotionals)
    .where(eq(dailyDevotionals.planId, planId));
  return result.find(d => d.dayNumber === dayNumber);
}

// ============ USER PROGRESS ============
export async function createProgress(progress: InsertUserProgress) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(userProgress).values(progress);
}

export async function getStudyProgress(userId: number, studyId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(userProgress)
    .where(eq(userProgress.userId, userId))
    .limit(1);
  return result.find(r => r.studyId === studyId);
}

export async function getDevotionalProgress(userId: number, devotionalId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(userProgress)
    .where(eq(userProgress.userId, userId));
  return result.find(r => r.devotionalId === devotionalId);
}

export async function getPlanProgress(userId: number, planId: number) {
  const db = await getDb();
  if (!db) return [];
  const result = await db.select().from(userProgress)
    .where(eq(userProgress.userId, userId))
    .orderBy(desc(userProgress.createdAt));
  return result.filter(p => p.planId === planId);
}

export async function updateProgress(progressId: number, updates: Partial<InsertUserProgress>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(userProgress).set(updates).where(eq(userProgress.id, progressId));
}

// ============ USER NOTES ============
export async function createNote(note: InsertUserNote) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(userNotes).values(note);
}

export async function getUserNotes(userId: number, planId?: number) {
  const db = await getDb();
  if (!db) return [];
  const result = await db.select().from(userNotes)
    .where(eq(userNotes.userId, userId))
    .orderBy(desc(userNotes.createdAt));
  if (planId) {
    return result.filter(note => note.planId === planId);
  }
  return result;
}

export async function updateNote(noteId: number, content: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(userNotes).set({ content }).where(eq(userNotes.id, noteId));
}

export async function deleteNote(noteId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(userNotes).where(eq(userNotes.id, noteId));
}

// ============ USER SETTINGS ============
export async function getUserSettings(userId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(userSettings)
    .where(eq(userSettings.userId, userId))
    .limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createUserSettings(settings: InsertUserSettings) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(userSettings).values(settings);
  return result;
}

export async function updateUserSettings(userId: number, updates: Partial<InsertUserSettings>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(userSettings).set(updates).where(eq(userSettings.userId, userId));
}
