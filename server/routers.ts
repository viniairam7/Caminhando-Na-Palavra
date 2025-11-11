import { z } from "zod";
import { COOKIE_NAME } from "@shared/const";
import * as db from "./db";
import * as contentGenerator from "./contentGenerator";
import * as discipleshipThemes from "./discipleshipThemes";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";

export const appRouter = router({
    // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // Rotas de perfil do usuário
  profile: router({
    get: protectedProcedure.query(async ({ ctx }) => {
      return await db.getUserProfile(ctx.user.id);
    }),
    create: protectedProcedure
      .input(z.object({
        age: z.number().optional(),
        city: z.string().optional(),
        church: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        await db.createUserProfile({
          userId: ctx.user.id,
          ...input,
          completedOnboarding: 1
        });
        return { success: true };
      }),
    update: protectedProcedure
      .input(z.object({
        age: z.number().optional(),
        city: z.string().optional(),
        church: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        await db.updateUserProfile(ctx.user.id, input);
        return { success: true };
      }),
  }),

  // Rotas de planos de discipulado
  plans: router({
    create: protectedProcedure
      .input(z.object({
        theme: z.string(),
        customTheme: z.string().optional(),
        weeksDuration: z.number().min(1).max(12),
      }))
      .mutation(async ({ ctx, input }) => {
        const startDate = new Date();
        const endDate = new Date();
        endDate.setDate(endDate.getDate() + (input.weeksDuration * 7));

        const plan = await db.createDiscipleshipPlan({
          userId: ctx.user.id,
          theme: input.theme,
          customTheme: input.customTheme,
          weeksDuration: input.weeksDuration,
          startDate,
          endDate,
          status: "active",
          completedWeeks: 0
        });

        // Gerar estudos e devocionais automaticamente
        if (plan && plan.id) {
          try {
            // Gerar estudos para cada semana
            for (let week = 1; week <= input.weeksDuration; week++) {
              const study = await contentGenerator.generateWeeklyStudy(
                input.theme,
                week,
                input.weeksDuration,
                input.customTheme || undefined
              );
              await db.createWeeklyStudy({
                planId: plan.id,
                weekNumber: week,
                ...study
              });
            }

            // Gerar devocionais para cada dia
            const totalDays = input.weeksDuration * 7;
            for (let day = 1; day <= totalDays; day++) {
              const devotional = await contentGenerator.generateDailyDevotional(
                input.theme,
                day,
                input.customTheme || undefined
              );
              await db.createDailyDevotional({
                planId: plan.id,
                dayNumber: day,
                ...devotional
              });
            }
          } catch (error) {
            console.error("Erro ao gerar conteudo:", error);
          }
        }

        return { success: true };
      }),
    getActive: protectedProcedure.query(async ({ ctx }) => {
      return await db.getUserActivePlan(ctx.user.id);
    }),
    getAll: protectedProcedure.query(async ({ ctx }) => {
      return await db.getUserPlans(ctx.user.id);
    }),
    updateStatus: protectedProcedure
      .input(z.object({
        planId: z.number(),
        status: z.enum(["active", "paused", "completed", "cancelled"])
      }))
      .mutation(async ({ ctx, input }) => {
        const plan = await db.getPlanById(input.planId);
        if (!plan || plan.userId !== ctx.user.id) {
          throw new Error("Plano não encontrado");
        }
        await db.updatePlanStatus(input.planId, input.status);
        return { success: true };
      }),
  }),

  // Rotas de estudos semanais
  studies: router({
    generate: protectedProcedure
      .input(z.object({
        planId: z.number(),
        weekNumber: z.number()
      }))
      .mutation(async ({ ctx, input }) => {
        const plan = await db.getPlanById(input.planId);
        if (!plan || plan.userId !== ctx.user.id) {
          throw new Error("Plano não encontrado");
        }

        // Verificar se já existe estudo para esta semana
        const existing = await db.getStudyByWeek(input.planId, input.weekNumber);
        if (existing) {
          return existing;
        }

        // Gerar novo estudo
        const study = await contentGenerator.generateWeeklyStudy(
          plan.theme,
          input.weekNumber,
          plan.weeksDuration,
          plan.customTheme || undefined
        );

        await db.createWeeklyStudy({
          planId: input.planId,
          weekNumber: input.weekNumber,
          ...study
        });

        return await db.getStudyByWeek(input.planId, input.weekNumber);
      }),
    getByPlan: protectedProcedure
      .input(z.object({ planId: z.number() }))
      .query(async ({ ctx, input }) => {
        const plan = await db.getPlanById(input.planId);
        if (!plan || plan.userId !== ctx.user.id) {
          throw new Error("Plano não encontrado");
        }
        return await db.getPlanStudies(input.planId);
      }),
    getByWeek: protectedProcedure
      .input(z.object({ planId: z.number(), weekNumber: z.number() }))
      .query(async ({ ctx, input }) => {
        const plan = await db.getPlanById(input.planId);
        if (!plan || plan.userId !== ctx.user.id) {
          throw new Error("Plano não encontrado");
        }
        return await db.getStudyByWeek(input.planId, input.weekNumber);
      }),
  }),

  // Rotas de devocionais diários
  devotionals: router({
    generate: protectedProcedure
      .input(z.object({
        planId: z.number(),
        dayNumber: z.number()
      }))
      .mutation(async ({ ctx, input }) => {
        const plan = await db.getPlanById(input.planId);
        if (!plan || plan.userId !== ctx.user.id) {
          throw new Error("Plano não encontrado");
        }

        // Verificar se já existe devocional para este dia
        const existing = await db.getDevotionalByDay(input.planId, input.dayNumber);
        if (existing) {
          return existing;
        }

        // Gerar novo devocional
        const devotional = await contentGenerator.generateDailyDevotional(
          plan.theme,
          input.dayNumber,
          plan.customTheme || undefined
        );

        await db.createDailyDevotional({
          planId: input.planId,
          dayNumber: input.dayNumber,
          ...devotional
        });

        return await db.getDevotionalByDay(input.planId, input.dayNumber);
      }),
    getByPlan: protectedProcedure
      .input(z.object({ planId: z.number() }))
      .query(async ({ ctx, input }) => {
        const plan = await db.getPlanById(input.planId);
        if (!plan || plan.userId !== ctx.user.id) {
          throw new Error("Plano não encontrado");
        }
        return await db.getPlanDevotionals(input.planId);
      }),
    getToday: protectedProcedure.query(async ({ ctx }) => {
      const plan = await db.getUserActivePlan(ctx.user.id);
      if (!plan) return null;

      // Calcular dia atual do plano
      const daysSinceStart = Math.floor(
        (new Date().getTime() - new Date(plan.startDate).getTime()) / (1000 * 60 * 60 * 24)
      );
      const dayNumber = daysSinceStart + 1;

      return await db.getDevotionalByDay(plan.id, dayNumber);
    }),
  }),

  // Rotas de progresso
  progress: router({
    markStudyComplete: protectedProcedure
      .input(z.object({
        planId: z.number(),
        studyId: z.number(),
        learnings: z.string().optional(),
        challenges: z.string().optional(),
        applied: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const existing = await db.getStudyProgress(ctx.user.id, input.studyId);
        
        if (existing) {
          await db.updateProgress(existing.id, {
            completed: 1,
            completedAt: new Date(),
            learnings: input.learnings,
            challenges: input.challenges,
            applied: input.applied
          });
        } else {
          await db.createProgress({
            userId: ctx.user.id,
            planId: input.planId,
            studyId: input.studyId,
            type: "study",
            completed: 1,
            completedAt: new Date(),
            learnings: input.learnings,
            challenges: input.challenges,
            applied: input.applied
          });
        }

        return { success: true };
      }),
    markDevotionalComplete: protectedProcedure
      .input(z.object({
        planId: z.number(),
        devotionalId: z.number(),
      }))
      .mutation(async ({ ctx, input }) => {
        const existing = await db.getDevotionalProgress(ctx.user.id, input.devotionalId);
        
        if (existing) {
          await db.updateProgress(existing.id, {
            completed: 1,
            completedAt: new Date()
          });
        } else {
          await db.createProgress({
            userId: ctx.user.id,
            planId: input.planId,
            devotionalId: input.devotionalId,
            type: "devotional",
            completed: 1,
            completedAt: new Date()
          });
        }

        return { success: true };
      }),
    getByPlan: protectedProcedure
      .input(z.object({ planId: z.number() }))
      .query(async ({ ctx, input }) => {
        return await db.getPlanProgress(ctx.user.id, input.planId);
      }),
    getStats: protectedProcedure
      .input(z.object({ planId: z.number() }))
      .query(async ({ ctx, input }) => {
        const plan = await db.getPlanById(input.planId);
        if (!plan || plan.userId !== ctx.user.id) {
          throw new Error("Plano não encontrado");
        }

        const progress = await db.getPlanProgress(ctx.user.id, input.planId);
        const studies = await db.getPlanStudies(input.planId);
        
        const completedStudies = progress.filter(p => p.type === "study" && p.completed === 1).length;
        const completedDevotionals = progress.filter(p => p.type === "devotional" && p.completed === 1).length;
        
        const totalStudies = plan.weeksDuration;
        const totalDevotionals = plan.weeksDuration * 7;
        
        const percentage = Math.round(
          ((completedStudies / totalStudies) * 100)
        );

        return {
          completedStudies,
          totalStudies,
          completedDevotionals,
          totalDevotionals,
          percentage,
          weeksRemaining: plan.weeksDuration - plan.completedWeeks
        };
      }),
  }),

  // Rotas de anotações
  notes: router({
    create: protectedProcedure
      .input(z.object({
        content: z.string(),
        planId: z.number().optional(),
        studyId: z.number().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        await db.createNote({
          userId: ctx.user.id,
          content: input.content,
          planId: input.planId,
          studyId: input.studyId
        });
        return { success: true };
      }),
    getAll: protectedProcedure
      .input(z.object({ planId: z.number().optional() }))
      .query(async ({ ctx, input }) => {
        return await db.getUserNotes(ctx.user.id, input.planId);
      }),
    update: protectedProcedure
      .input(z.object({
        noteId: z.number(),
        content: z.string()
      }))
      .mutation(async ({ ctx, input }) => {
        await db.updateNote(input.noteId, input.content);
        return { success: true };
      }),
    delete: protectedProcedure
      .input(z.object({ noteId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        await db.deleteNote(input.noteId);
        return { success: true };
      }),
  }),

  // Rotas de configurações
  settings: router({
    get: protectedProcedure.query(async ({ ctx }) => {
      let settings = await db.getUserSettings(ctx.user.id);
      if (!settings) {
        await db.createUserSettings({ userId: ctx.user.id });
        settings = await db.getUserSettings(ctx.user.id);
      }
      return settings;
    }),
    update: protectedProcedure
      .input(z.object({
        devotionalTime: z.enum(["morning", "afternoon", "evening"]).optional(),
        devotionalHour: z.number().min(0).max(23).optional(),
        enableNotifications: z.number().min(0).max(1).optional(),
        enableAudio: z.number().min(0).max(1).optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        await db.updateUserSettings(ctx.user.id, input);
        return { success: true };
      }),
  }),

  // Temas disponíveis
  themes: router({
    getAll: publicProcedure.query(() => {
      return discipleshipThemes.DISCIPLESHIP_THEMES;
    }),
  }),
});

export type AppRouter = typeof appRouter;
