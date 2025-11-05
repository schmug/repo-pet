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

// Cached repository data for rate limiting and performance
export const repoCaches = mysqlTable("repoCaches", {
  id: int("id").autoincrement().primaryKey(),
  owner: varchar("owner", { length: 255 }).notNull(),
  repo: varchar("repo", { length: 255 }).notNull(),
  // Raw GitHub API data
  stars: int("stars").default(0),
  forks: int("forks").default(0),
  openIssues: int("openIssues").default(0),
  primaryLanguage: varchar("primaryLanguage", { length: 100 }),
  // Computed metrics
  healthScore: int("healthScore").default(0),
  happinessScore: int("happinessScore").default(0),
  commitCount30d: int("commitCount30d").default(0),
  contributorCount: int("contributorCount").default(0),
  issueCloseRate: int("issueCloseRate").default(0),
  prMergeRate: int("prMergeRate").default(0),
  lastCommitDays: int("lastCommitDays").default(0),
  // Cache metadata
  cachedAt: timestamp("cachedAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type RepoCache = typeof repoCaches.$inferSelect;
export type InsertRepoCache = typeof repoCaches.$inferInsert;

// Analytics for tracking pet generation requests
export const petRequests = mysqlTable("petRequests", {
  id: int("id").autoincrement().primaryKey(),
  owner: varchar("owner", { length: 255 }).notNull(),
  repo: varchar("repo", { length: 255 }).notNull(),
  requestedAt: timestamp("requestedAt").defaultNow().notNull(),
});

export type PetRequest = typeof petRequests.$inferSelect;
export type InsertPetRequest = typeof petRequests.$inferInsert;