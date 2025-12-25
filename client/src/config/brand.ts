
export const BRAND_CONFIG = {
  app: {
    name: "Acoustic Doctor",
    tagline: "AI-Powered Machinery Diagnostics",
    description: "Transform acoustic signatures into actionable maintenance insights",
  },
  colors: {
    primary: "hsl(180, 100%, 38%)", // #00C2C2 (cyan)
    secondary: "hsl(240, 5%, 26%)", // Dark gray
    accent: "hsl(45, 100%, 51%)", // Gold for alerts
    success: "hsl(142, 71%, 45%)", // Green
    warning: "hsl(38, 92%, 50%)", // Orange
    danger: "hsl(0, 84%, 60%)", // Red
    muted: "hsl(240, 5%, 96%)", // Light gray
  },
  logo: {
    url: "/favicon.png",
    alt: "Acoustic Doctor Logo",
  },
  social: {
    opengraph: "/opengraph.jpg",
    twitterCard: "summary_large_image",
  },
  company: {
    name: "Your Company Name",
    url: "https://yourcompany.com",
    email: "support@yourcompany.com",
  },
};

// Dynamic CSS variable injection
export function injectBrandColors() {
  if (typeof document === "undefined") return;
  
  const root = document.documentElement;
  Object.entries(BRAND_CONFIG.colors).forEach(([key, value]) => {
    root.style.setProperty(`--brand-${key}`, value);
  });
}
