export type DomainIcon = "globe" | "layout" | "server" | "layers" | "code" | "coffee" | "chart" | "brain" | "sparkles" | "smartphone" | "shield" | "cloud" | "palette" | "bar";
export type DomainCategory = "Development" | "AI & Data" | "Infrastructure & Security" | "Design";

export interface LandingDomain {
  slug: string;
  name: string;
  category: DomainCategory;
  description: string;
  skills: string[];
  outcomes: string[];
  icon: DomainIcon;
  /** Allowed durations in weeks. */
  durations: number[];
  available: boolean;
  popular?: boolean;
}

export const domainCategories: DomainCategory[] = ["Development", "AI & Data", "Infrastructure & Security", "Design"];

/** Shared mock domain catalogue for the public website (demo data). */
export const landingDomains: LandingDomain[] = [
  { slug: "web-development", name: "Web Development", category: "Development", icon: "globe", durations: [4, 6, 8], available: true, popular: true, description: "Build responsive, accessible websites from layout to deployment.", skills: ["HTML", "CSS", "JavaScript"], outcomes: ["Semantic, accessible markup", "Responsive layouts", "Deploying a static site"] },
  { slug: "frontend-development", name: "Frontend Development", category: "Development", icon: "layout", durations: [4, 6, 8], available: true, description: "Craft interactive user interfaces with modern component frameworks.", skills: ["React", "Next.js", "JavaScript"], outcomes: ["Component-driven UI", "State management", "Consuming REST APIs"] },
  { slug: "backend-development", name: "Backend Development", category: "Development", icon: "server", durations: [4, 6, 8], available: true, description: "Design APIs, work with databases and handle server-side logic.", skills: ["Node.js", "Express", "SQL"], outcomes: ["REST API design", "Database modelling", "Authentication basics"] },
  { slug: "full-stack-development", name: "Full Stack Development", category: "Development", icon: "layers", durations: [6, 8], available: true, popular: true, description: "Connect frontend and backend into complete, working applications.", skills: ["React", "Node.js", "SQL"], outcomes: ["End-to-end features", "API integration", "Deployment workflow"] },
  { slug: "python-programming", name: "Python Programming", category: "Development", icon: "code", durations: [4, 6], available: true, popular: true, description: "Strengthen programming fundamentals through practical Python projects.", skills: ["Python", "Git"], outcomes: ["Clean Python code", "Working with files and APIs", "Small automation scripts"] },
  { slug: "java-programming", name: "Java Programming", category: "Development", icon: "coffee", durations: [4, 6], available: true, description: "Practise object-oriented design and core Java problem solving.", skills: ["Java", "Git"], outcomes: ["OOP fundamentals", "Collections and generics", "Console applications"] },
  { slug: "app-development", name: "App Development", category: "Development", icon: "smartphone", durations: [6, 8], available: true, popular: true, description: "Create mobile app screens, navigation and data flows.", skills: ["JavaScript", "React", "APIs"], outcomes: ["Mobile UI patterns", "Navigation flows", "Fetching remote data"] },
  { slug: "data-science", name: "Data Science", category: "AI & Data", icon: "chart", durations: [6, 8], available: true, popular: true, description: "Clean, explore and draw insights from real-world style datasets.", skills: ["Python", "SQL", "Data Analysis"], outcomes: ["Data cleaning", "Exploratory analysis", "Communicating insights"] },
  { slug: "machine-learning", name: "Machine Learning", category: "AI & Data", icon: "brain", durations: [6, 8], available: true, description: "Train, evaluate and improve predictive models step by step.", skills: ["Python", "Machine Learning"], outcomes: ["Model training", "Evaluation metrics", "Feature engineering"] },
  { slug: "generative-ai", name: "Generative AI", category: "AI & Data", icon: "sparkles", durations: [4, 6], available: true, popular: true, description: "Build small applications on top of language model APIs.", skills: ["Python", "Generative AI", "APIs"], outcomes: ["Prompt design", "Calling model APIs", "Building a simple AI app"] },
  { slug: "data-analytics", name: "Data Analytics", category: "AI & Data", icon: "bar", durations: [4, 6], available: true, description: "Turn raw data into dashboards, reports and clear recommendations.", skills: ["SQL", "Data Analysis"], outcomes: ["Querying data", "Dashboards", "Reporting findings"] },
  { slug: "cybersecurity", name: "Cybersecurity", category: "Infrastructure & Security", icon: "shield", durations: [4, 6], available: true, popular: true, description: "Learn security fundamentals through safe, ethical practice exercises.", skills: ["Linux", "Networking"], outcomes: ["Security fundamentals", "Common vulnerabilities", "Safe lab practice"] },
  { slug: "cloud-devops", name: "Cloud and DevOps", category: "Infrastructure & Security", icon: "cloud", durations: [4, 6], available: true, popular: true, description: "Version, containerise and ship applications with modern tooling.", skills: ["Git", "Docker", "Linux", "AWS"], outcomes: ["Version control workflows", "Containers", "CI/CD basics"] },
  { slug: "ui-ux-design", name: "UI/UX Design", category: "Design", icon: "palette", durations: [4, 6], available: false, description: "Research, wireframe and prototype user-centred product designs.", skills: ["Research", "Prototyping"], outcomes: ["User research", "Wireframing", "Interactive prototypes"] },
];

export const allSkills = Array.from(new Set(landingDomains.flatMap((d) => d.skills))).sort();
export const allDurations = Array.from(new Set(landingDomains.flatMap((d) => d.durations))).sort((a, b) => a - b);
export const formatDurations = (d: number[]) => (d.length > 1 ? `${d[0]}–${d[d.length - 1]} weeks` : `${d[0]} weeks`);
