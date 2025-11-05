import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { z } from "zod";
import {
  fetchGitHubRepoData,
  calculateHealthScore,
  calculateHappinessScore,
} from "./github";
import { generatePetSVG } from "./petGenerator";
import { getRepoCache, upsertRepoCache, logPetRequest } from "./db";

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

  pet: router({
    // Generate pet for a GitHub repository
    generate: publicProcedure
      .input(
        z.object({
          owner: z.string().min(1),
          repo: z.string().min(1),
        })
      )
      .query(async ({ input }) => {
        const { owner, repo } = input;

        // Check cache first (1 hour TTL)
        const cached = await getRepoCache(owner, repo);
        const now = new Date();
        const cacheAge = cached
          ? now.getTime() - new Date(cached.cachedAt).getTime()
          : Infinity;
        const CACHE_TTL = 60 * 60 * 1000; // 1 hour

        let repoData;
        if (cached && cacheAge < CACHE_TTL) {
          // Use cached data
          repoData = cached;
        } else {
          // Fetch fresh data from GitHub
          const githubData = await fetchGitHubRepoData(owner, repo);
          const healthScore = calculateHealthScore(githubData);
          const happinessScore = calculateHappinessScore(githubData);

          repoData = {
            ...githubData,
            healthScore,
            happinessScore,
          };

          // Update cache
          await upsertRepoCache(repoData);
        }

        // Log request for analytics
        await logPetRequest(owner, repo);

        // Generate SVG
        const svg = generatePetSVG({
          healthScore: repoData.healthScore ?? 0,
          happinessScore: repoData.happinessScore ?? 0,
          primaryLanguage: repoData.primaryLanguage ?? null,
          stars: repoData.stars ?? 0,
          contributorCount: repoData.contributorCount ?? 0,
          lastCommitDays: repoData.lastCommitDays ?? 0,
        });

        return {
          svg,
          metrics: {
            healthScore: repoData.healthScore ?? 0,
            happinessScore: repoData.happinessScore ?? 0,
            stars: repoData.stars ?? 0,
            forks: repoData.forks ?? 0,
            openIssues: repoData.openIssues ?? 0,
            primaryLanguage: repoData.primaryLanguage ?? null,
            commitCount30d: repoData.commitCount30d ?? 0,
            contributorCount: repoData.contributorCount ?? 0,
            issueCloseRate: repoData.issueCloseRate ?? 0,
            prMergeRate: repoData.prMergeRate ?? 0,
            lastCommitDays: repoData.lastCommitDays ?? 0,
          },
        };
      }),
  }),
});

export type AppRouter = typeof appRouter;
