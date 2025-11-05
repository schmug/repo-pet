/**
 * GitHub API integration for fetching repository data
 */

export interface GitHubRepoData {
  owner: string;
  repo: string;
  stars: number;
  forks: number;
  openIssues: number;
  primaryLanguage: string | null;
  commitCount30d: number;
  contributorCount: number;
  issueCloseRate: number;
  prMergeRate: number;
  lastCommitDays: number;
}

interface GitHubAPIError {
  message: string;
  status?: number;
}

/**
 * Fetch repository data from GitHub API
 * Uses unauthenticated requests (60/hour limit) for MVP
 * TODO: Add GitHub token support for higher rate limits
 */
export async function fetchGitHubRepoData(
  owner: string,
  repo: string
): Promise<GitHubRepoData> {
  const baseUrl = "https://api.github.com";
  const headers = {
    Accept: "application/vnd.github.v3+json",
    "User-Agent": "Repo-Pet-MVP",
  };

  try {
    // Fetch basic repo info
    const repoResponse = await fetch(`${baseUrl}/repos/${owner}/${repo}`, {
      headers,
    });

    if (!repoResponse.ok) {
      const error: GitHubAPIError = await repoResponse.json();
      throw new Error(
        `GitHub API error: ${error.message || repoResponse.statusText}`
      );
    }

    const repoData = await repoResponse.json();

    // Fetch contributors
    const contributorsResponse = await fetch(
      `${baseUrl}/repos/${owner}/${repo}/contributors?per_page=100`,
      { headers }
    );
    const contributors = contributorsResponse.ok
      ? await contributorsResponse.json()
      : [];

    // Fetch commit activity (last year)
    const commitActivityResponse = await fetch(
      `${baseUrl}/repos/${owner}/${repo}/stats/commit_activity`,
      { headers }
    );

    let commitCount30d = 0;
    if (commitActivityResponse.ok) {
      const commitActivity = await commitActivityResponse.json();
      // GitHub returns 52 weeks of data, we want last ~4 weeks
      if (Array.isArray(commitActivity) && commitActivity.length > 0) {
        const last4Weeks = commitActivity.slice(-4);
        commitCount30d = last4Weeks.reduce(
          (sum: number, week: { total: number }) => sum + week.total,
          0
        );
      }
    }

    // Fetch issues (open and closed)
    const [openIssuesResponse, closedIssuesResponse] = await Promise.all([
      fetch(
        `${baseUrl}/repos/${owner}/${repo}/issues?state=open&per_page=1`,
        { headers }
      ),
      fetch(
        `${baseUrl}/repos/${owner}/${repo}/issues?state=closed&per_page=100`,
        { headers }
      ),
    ]);

    const openIssuesCount = openIssuesResponse.ok
      ? parseInt(
          openIssuesResponse.headers.get("link")?.match(/page=(\d+)>; rel="last"/)?.[1] || "0"
        ) || repoData.open_issues_count
      : 0;

    const closedIssues = closedIssuesResponse.ok
      ? await closedIssuesResponse.json()
      : [];
    const closedIssuesCount = Array.isArray(closedIssues)
      ? closedIssues.length
      : 0;

    const totalIssues = openIssuesCount + closedIssuesCount;
    const issueCloseRate =
      totalIssues > 0 ? Math.round((closedIssuesCount / totalIssues) * 100) : 0;

    // Fetch pull requests
    const [openPRsResponse, closedPRsResponse] = await Promise.all([
      fetch(
        `${baseUrl}/repos/${owner}/${repo}/pulls?state=open&per_page=1`,
        { headers }
      ),
      fetch(
        `${baseUrl}/repos/${owner}/${repo}/pulls?state=closed&per_page=100`,
        { headers }
      ),
    ]);

    const openPRsCount = openPRsResponse.ok
      ? parseInt(
          openPRsResponse.headers.get("link")?.match(/page=(\d+)>; rel="last"/)?.[1] || "0"
        ) || 0
      : 0;

    const closedPRs = closedPRsResponse.ok
      ? await closedPRsResponse.json()
      : [];
    const mergedPRsCount = Array.isArray(closedPRs)
      ? closedPRs.filter((pr: { merged_at: string | null }) => pr.merged_at).length
      : 0;

    const totalPRs = openPRsCount + (Array.isArray(closedPRs) ? closedPRs.length : 0);
    const prMergeRate =
      totalPRs > 0 ? Math.round((mergedPRsCount / totalPRs) * 100) : 0;

    // Calculate days since last commit
    const lastCommitDate = new Date(repoData.pushed_at);
    const now = new Date();
    const lastCommitDays = Math.floor(
      (now.getTime() - lastCommitDate.getTime()) / (1000 * 60 * 60 * 24)
    );

    return {
      owner,
      repo,
      stars: repoData.stargazers_count || 0,
      forks: repoData.forks_count || 0,
      openIssues: repoData.open_issues_count || 0,
      primaryLanguage: repoData.language || null,
      commitCount30d,
      contributorCount: Array.isArray(contributors) ? contributors.length : 0,
      issueCloseRate,
      prMergeRate,
      lastCommitDays,
    };
  } catch (error) {
    console.error("Error fetching GitHub data:", error);
    throw error;
  }
}

/**
 * Calculate health score (0-100) based on repo metrics
 */
export function calculateHealthScore(data: GitHubRepoData): number {
  let score = 0;

  // Recent commits (30 points max)
  // 10+ commits in 30 days = full points
  const commitScore = Math.min((data.commitCount30d / 10) * 30, 30);
  score += commitScore;

  // Issue close rate (20 points max)
  score += (data.issueCloseRate / 100) * 20;

  // Active contributors (20 points max)
  // 5+ contributors = full points
  const contributorScore = Math.min((data.contributorCount / 5) * 20, 20);
  score += contributorScore;

  // PR merge rate (20 points max)
  score += (data.prMergeRate / 100) * 20;

  // Maintenance - last commit recency (10 points max)
  let maintenanceScore = 0;
  if (data.lastCommitDays <= 7) {
    maintenanceScore = 10;
  } else if (data.lastCommitDays <= 30) {
    maintenanceScore = 7;
  } else if (data.lastCommitDays <= 90) {
    maintenanceScore = 4;
  }
  score += maintenanceScore;

  return Math.round(score);
}

/**
 * Calculate happiness score (0-100) based on community engagement
 */
export function calculateHappinessScore(data: GitHubRepoData): number {
  let score = 0;

  // Community engagement - stars and forks (40 points max)
  const starScore = Math.min((data.stars / 100) * 20, 20);
  const forkScore = Math.min((data.forks / 50) * 20, 20);
  score += starScore + forkScore;

  // Language diversity (30 points max)
  // Having a primary language is good
  const languageScore = data.primaryLanguage ? 30 : 10;
  score += languageScore;

  // Active community - based on contributors (30 points max)
  const communityScore = Math.min((data.contributorCount / 10) * 30, 30);
  score += communityScore;

  return Math.round(score);
}
