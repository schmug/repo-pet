/**
 * Express endpoint for serving pet SVG images directly
 * This allows embedding via /api/pet/:owner/:repo.svg
 */

import { Router } from "express";
import {
  fetchGitHubRepoData,
  calculateHealthScore,
  calculateHappinessScore,
} from "./github";
import { generatePetSVG } from "./petGenerator";
import { getRepoCache, upsertRepoCache, logPetRequest } from "./db";

export const petRouter = Router();

petRouter.get("/pet/:owner/:repo.svg", async (req, res) => {
  try {
    const { owner, repo } = req.params;

    if (!owner || !repo) {
      return res.status(400).send("Missing owner or repo parameter");
    }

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

    // Set cache headers
    res.setHeader("Content-Type", "image/svg+xml");
    res.setHeader("Cache-Control", "public, max-age=3600"); // Cache for 1 hour
    res.send(svg);
  } catch (error) {
    console.error("Error generating pet:", error);
    
    // Return error SVG
    const errorSvg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="400" height="200" viewBox="0 0 400 200">
  <rect width="400" height="200" fill="#f5f5f5"/>
  <text x="200" y="100" font-family="Arial" font-size="16" fill="#666" text-anchor="middle">
    Error: Repository not found
  </text>
  <text x="200" y="130" font-family="Arial" font-size="12" fill="#999" text-anchor="middle">
    ${req.params.owner}/${req.params.repo}
  </text>
</svg>`;
    
    res.setHeader("Content-Type", "image/svg+xml");
    res.status(404).send(errorSvg);
  }
});
