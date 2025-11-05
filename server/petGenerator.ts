/**
 * Procedural SVG pet generator
 * Creates a visual pet based on repository metrics
 */

export interface PetMetrics {
  healthScore: number; // 0-100
  happinessScore: number; // 0-100
  primaryLanguage: string | null;
  stars: number;
  contributorCount: number;
  lastCommitDays: number;
}

/**
 * Map programming language to color
 */
function getLanguageColor(language: string | null): string {
  const colorMap: Record<string, string> = {
    JavaScript: "#F7DF1E",
    TypeScript: "#3178C6",
    Python: "#3776AB",
    Java: "#007396",
    Go: "#00ADD8",
    Rust: "#CE422B",
    Ruby: "#CC342D",
    PHP: "#777BB4",
    "C++": "#00599C",
    C: "#A8B9CC",
    "C#": "#239120",
    Swift: "#FA7343",
    Kotlin: "#7F52FF",
    Dart: "#0175C2",
    Shell: "#89E051",
    HTML: "#E34F26",
    CSS: "#1572B6",
  };

  return colorMap[language || ""] || "#808080";
}

/**
 * Get eye expression based on activity
 */
function getEyes(healthScore: number): string {
  if (healthScore >= 80) {
    // Happy eyes ^_^
    return `
      <path d="M 140 160 Q 150 150 160 160" stroke="black" stroke-width="3" fill="none"/>
      <path d="M 240 160 Q 250 150 260 160" stroke="black" stroke-width="3" fill="none"/>
    `;
  } else if (healthScore >= 50) {
    // Content eyes •_•
    return `
      <circle cx="150" cy="160" r="5" fill="black"/>
      <circle cx="250" cy="160" r="5" fill="black"/>
    `;
  } else if (healthScore >= 20) {
    // Tired eyes -_-
    return `
      <line x1="140" y1="160" x2="160" y2="160" stroke="black" stroke-width="3"/>
      <line x1="240" y1="160" x2="260" y2="160" stroke="black" stroke-width="3"/>
    `;
  } else {
    // Sad eyes ;_;
    return `
      <path d="M 140 150 Q 150 160 160 150" stroke="black" stroke-width="3" fill="none"/>
      <path d="M 240 150 Q 250 160 260 150" stroke="black" stroke-width="3" fill="none"/>
      <line x1="150" y1="165" x2="150" y2="175" stroke="black" stroke-width="2"/>
      <line x1="250" y1="165" x2="250" y2="175" stroke="black" stroke-width="2"/>
    `;
  }
}

/**
 * Get mouth based on happiness score
 */
function getMouth(happinessScore: number): string {
  if (happinessScore >= 70) {
    // Big smile
    return `<path d="M 160 220 Q 200 240 240 220" stroke="black" stroke-width="3" fill="none"/>`;
  } else if (happinessScore >= 40) {
    // Small smile
    return `<path d="M 170 220 Q 200 230 230 220" stroke="black" stroke-width="3" fill="none"/>`;
  } else if (happinessScore >= 20) {
    // Neutral
    return `<line x1="170" y1="220" x2="230" y2="220" stroke="black" stroke-width="3"/>`;
  } else {
    // Sad
    return `<path d="M 160 230 Q 200 210 240 230" stroke="black" stroke-width="3" fill="none"/>`;
  }
}

/**
 * Get accessories based on metrics
 */
function getAccessories(metrics: PetMetrics): string {
  let accessories = "";

  // Crown for popular repos (100+ stars)
  if (metrics.stars >= 100) {
    accessories += `
      <g id="crown">
        <path d="M 150 80 L 160 100 L 170 85 L 180 100 L 190 85 L 200 100 L 210 85 L 220 100 L 230 85 L 240 100 L 250 80 L 150 80" 
              fill="#FFD700" stroke="#DAA520" stroke-width="2"/>
        <circle cx="165" cy="85" r="4" fill="#FF6B6B"/>
        <circle cx="200" cy="80" r="4" fill="#FF6B6B"/>
        <circle cx="235" cy="85" r="4" fill="#FF6B6B"/>
      </g>
    `;
  }

  // Glasses for well-documented repos (active contributors)
  if (metrics.contributorCount >= 5) {
    accessories += `
      <g id="glasses">
        <circle cx="150" cy="160" r="20" fill="none" stroke="#333" stroke-width="2"/>
        <circle cx="250" cy="160" r="20" fill="none" stroke="#333" stroke-width="2"/>
        <line x1="170" y1="160" x2="230" y2="160" stroke="#333" stroke-width="2"/>
      </g>
    `;
  }

  // Sparkles for recently active repos
  if (metrics.lastCommitDays <= 7) {
    accessories += `
      <g id="sparkles">
        <path d="M 320 120 L 325 130 L 330 120 L 325 110 Z" fill="#FFD700"/>
        <path d="M 70 120 L 75 130 L 80 120 L 75 110 Z" fill="#FFD700"/>
        <path d="M 200 50 L 205 60 L 210 50 L 205 40 Z" fill="#FFD700"/>
      </g>
    `;
  }

  return accessories;
}

/**
 * Get body size based on health score
 */
function getBodySize(healthScore: number): number {
  // Body radius ranges from 80 to 120
  return 80 + (healthScore / 100) * 40;
}

/**
 * Generate health bar
 */
function getHealthBar(healthScore: number, happinessScore: number): string {
  const healthWidth = (healthScore / 100) * 180;
  const happinessWidth = (happinessScore / 100) * 180;

  return `
    <g id="stats">
      <!-- Health bar -->
      <text x="110" y="330" font-family="Arial" font-size="12" fill="#333">Health</text>
      <rect x="110" y="335" width="180" height="12" fill="#E0E0E0" rx="6"/>
      <rect x="110" y="335" width="${healthWidth}" height="12" fill="#4CAF50" rx="6"/>
      <text x="295" y="345" font-family="Arial" font-size="10" fill="#333">${healthScore}</text>
      
      <!-- Happiness bar -->
      <text x="110" y="360" font-family="Arial" font-size="12" fill="#333">Happiness</text>
      <rect x="110" y="365" width="180" height="12" fill="#E0E0E0" rx="6"/>
      <rect x="110" y="365" width="${happinessWidth}" height="12" fill="#FF9800" rx="6"/>
      <text x="295" y="375" font-family="Arial" font-size="10" fill="#333">${happinessScore}</text>
    </g>
  `;
}

/**
 * Generate complete SVG pet
 */
export function generatePetSVG(metrics: PetMetrics): string {
  const bodyColor = getLanguageColor(metrics.primaryLanguage);
  const bodySize = getBodySize(metrics.healthScore);
  const eyes = getEyes(metrics.healthScore);
  const mouth = getMouth(metrics.happinessScore);
  const accessories = getAccessories(metrics);
  const healthBar = getHealthBar(metrics.healthScore, metrics.happinessScore);

  // Lighter shade for body highlight
  const highlightColor = bodyColor + "80"; // Add transparency

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400">
  <defs>
    <radialGradient id="bodyGradient">
      <stop offset="0%" style="stop-color:${highlightColor};stop-opacity:1" />
      <stop offset="100%" style="stop-color:${bodyColor};stop-opacity:1" />
    </radialGradient>
  </defs>
  
  <!-- Background -->
  <rect width="400" height="400" fill="#F5F5F5"/>
  
  <!-- Body -->
  <ellipse cx="200" cy="180" rx="${bodySize}" ry="${bodySize * 1.1}" fill="url(#bodyGradient)" stroke="#333" stroke-width="3"/>
  
  <!-- Ears -->
  <ellipse cx="140" cy="120" rx="25" ry="35" fill="${bodyColor}" stroke="#333" stroke-width="2"/>
  <ellipse cx="260" cy="120" rx="25" ry="35" fill="${bodyColor}" stroke="#333" stroke-width="2"/>
  
  <!-- Face -->
  ${eyes}
  ${mouth}
  
  <!-- Blush marks -->
  <ellipse cx="120" cy="190" rx="15" ry="10" fill="#FFB6C1" opacity="0.6"/>
  <ellipse cx="280" cy="190" rx="15" ry="10" fill="#FFB6C1" opacity="0.6"/>
  
  <!-- Accessories -->
  ${accessories}
  
  <!-- Stats -->
  ${healthBar}
  
  <!-- Watermark -->
  <text x="200" y="395" font-family="Arial" font-size="10" fill="#999" text-anchor="middle">Repo Pet</text>
</svg>`;
}
