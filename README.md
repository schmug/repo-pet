# 🐾 Repo Pet - GitHub Repository Health Visualizer

Generate a unique procedural pet that represents your GitHub repository's health, activity, and community engagement. Perfect for adding visual flair to your README!

![Repo Pet Example](https://via.placeholder.com/400x400?text=Repo+Pet)

## ✨ Features

- **Procedural Generation**: Each pet is uniquely generated based on your repository's metrics
- **Health & Happiness Scores**: Visual representation of repo activity and community engagement
- **Language-Based Colors**: Pet color reflects your primary programming language
- **Dynamic Expressions**: Pet's mood changes based on repository health
- **Automatic Updates**: Pets refresh automatically (cached for 1 hour)
- **Easy Embedding**: Simple markdown/HTML embedding in your README

## 🎨 How It Works

The pet's appearance is determined by various repository metrics:

### Health Score (0-100)
Calculated from:
- **Recent Commits** (30 points): Activity in the last 30 days
- **Issue Close Rate** (20 points): Percentage of closed vs. open issues
- **Active Contributors** (20 points): Number of unique contributors
- **PR Merge Rate** (20 points): Percentage of merged pull requests
- **Maintenance** (10 points): Recency of last commit

### Happiness Score (0-100)
Calculated from:
- **Community Engagement** (40 points): Stars and forks
- **Language Diversity** (30 points): Presence of primary language
- **Active Community** (30 points): Number of contributors

### Visual Elements

- **Body Color**: Determined by primary programming language
  - JavaScript: Yellow (#F7DF1E)
  - TypeScript: Blue (#3178C6)
  - Python: Blue (#3776AB)
  - And many more...

- **Expression**: Based on health score
  - 80-100: Happy eyes (^_^)
  - 50-79: Content eyes (•_•)
  - 20-49: Tired eyes (-_-)
  - 0-19: Sad eyes (;_;)

- **Accessories**:
  - 👑 Crown: 100+ stars
  - 👓 Glasses: 5+ contributors
  - ✨ Sparkles: Active (commit within 7 days)

## 🚀 Usage

### Web Interface

Visit the web app and enter your repository details:

1. Enter repository owner (e.g., `facebook`)
2. Enter repository name (e.g., `react`)
3. Click "Generate Pet"
4. Copy the embed code

### Direct Embedding

#### Markdown
```markdown
![Repo Pet](https://your-domain.com/api/pet/OWNER/REPO.svg)
```

#### HTML
```html
<img src="https://your-domain.com/api/pet/OWNER/REPO.svg" alt="Repo Pet" />
```

### Example

```markdown
![Repo Pet](https://your-domain.com/api/pet/facebook/react.svg)
```

## 📊 API Endpoints

### GET `/api/pet/:owner/:repo.svg`

Returns an SVG image of the generated pet.

**Parameters:**
- `owner` (string): GitHub repository owner
- `repo` (string): GitHub repository name

**Response:**
- Content-Type: `image/svg+xml`
- Cache-Control: `public, max-age=3600` (1 hour)

**Example:**
```
GET /api/pet/facebook/react.svg
```

### tRPC Endpoint: `pet.generate`

Returns pet SVG and detailed metrics.

**Input:**
```typescript
{
  owner: string;
  repo: string;
}
```

**Output:**
```typescript
{
  svg: string;
  metrics: {
    healthScore: number;
    happinessScore: number;
    stars: number;
    forks: number;
    openIssues: number;
    primaryLanguage: string | null;
    commitCount30d: number;
    contributorCount: number;
    issueCloseRate: number;
    prMergeRate: number;
    lastCommitDays: number;
  };
}
```

## 🛠️ Technical Stack

- **Frontend**: React 19 + TypeScript + Tailwind CSS
- **Backend**: Node.js + Express + tRPC
- **Database**: MySQL (TiDB) with Drizzle ORM
- **API**: GitHub REST API v3
- **Graphics**: Procedural SVG generation

## 📦 Project Structure

```
repo-pet/
├── client/              # Frontend React application
│   └── src/
│       ├── pages/       # Page components
│       └── components/  # Reusable UI components
├── server/              # Backend Express server
│   ├── github.ts        # GitHub API integration
│   ├── petGenerator.ts  # SVG generation logic
│   ├── petEndpoint.ts   # Express routes
│   ├── db.ts            # Database queries
│   └── routers.ts       # tRPC procedures
├── drizzle/             # Database schema
└── shared/              # Shared types and constants
```

## 🔧 Development

### Prerequisites

- Node.js 22+
- pnpm
- MySQL database

### Setup

1. Clone the repository
2. Install dependencies:
   ```bash
   pnpm install
   ```

3. Set up environment variables (automatically configured in Manus platform)

4. Push database schema:
   ```bash
   pnpm db:push
   ```

5. Start development server:
   ```bash
   pnpm dev
   ```

### Environment Variables

The following environment variables are automatically configured:

- `DATABASE_URL`: MySQL connection string
- `JWT_SECRET`: Session signing secret
- `VITE_APP_TITLE`: Application title
- Other OAuth and platform-specific variables

## 🎯 Metrics Calculation Details

### Health Score Breakdown

| Metric | Weight | Calculation |
|--------|--------|-------------|
| Recent Commits (30d) | 30 points | 10+ commits = full points |
| Issue Close Rate | 20 points | Percentage of closed issues |
| Active Contributors | 20 points | 5+ contributors = full points |
| PR Merge Rate | 20 points | Percentage of merged PRs |
| Last Commit Recency | 10 points | <7 days = 10pts, <30 days = 7pts, <90 days = 4pts |

### Happiness Score Breakdown

| Metric | Weight | Calculation |
|--------|--------|-------------|
| Stars | 20 points | 100+ stars = full points |
| Forks | 20 points | 50+ forks = full points |
| Language Presence | 30 points | Has primary language = 30pts |
| Community Size | 30 points | 10+ contributors = full points |

## 🚦 Caching Strategy

- Repository data is cached for **1 hour**
- Cache is stored in the database
- Fresh data is fetched from GitHub API when cache expires
- HTTP response includes cache headers for browser caching

## ⚠️ Rate Limits

The MVP uses **unauthenticated GitHub API requests** with a limit of 60 requests/hour per IP.

For production use, consider:
- Adding GitHub token authentication (5,000 requests/hour)
- Implementing request queuing
- Extending cache duration for popular repositories

## 🎨 Customization

The pet generation system is modular and can be extended:

- Add new visual components in `server/petGenerator.ts`
- Modify scoring algorithms in `server/github.ts`
- Add new language colors to the color map
- Create alternative pet styles/themes

## 📝 License

This project is built on the Manus platform and follows its licensing terms.

## 🤝 Contributing

Contributions are welcome! Feel free to:

- Report bugs
- Suggest new features
- Submit pull requests
- Improve documentation

## 🌟 Examples

Try these popular repositories:

- [facebook/react](https://your-domain.com/api/pet/facebook/react.svg)
- [microsoft/vscode](https://your-domain.com/api/pet/microsoft/vscode.svg)
- [vercel/next.js](https://your-domain.com/api/pet/vercel/next.js.svg)

## 💡 Future Enhancements

- [ ] GitHub webhook support for real-time updates
- [ ] Evolution system based on long-term metrics
- [ ] Multiple pet styles and themes
- [ ] User customization options
- [ ] Gallery of popular repo pets
- [ ] Animated SVG variations
- [ ] Dark mode support
- [ ] Additional platform integrations (GitLab, Bitbucket)

## 📧 Support

For questions or issues, please open a GitHub issue or contact the maintainers.

---

Built with ❤️ for the GitHub community
