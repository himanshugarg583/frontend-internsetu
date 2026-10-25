import type { Domain, DomainCategory } from "@/types";

export const domainCategories: DomainCategory[] = [
  "Engineering/Tech",
  "Electronics/Electrical",
  "Mechanical/Civil",
  "Management/MBA",
];

export const durationOptions = [1, 2, 3, 6] as const;

type Seed = [id: string, code: string, name: string, category: DomainCategory, description: string, outcomes: string[], popular?: boolean];

const seeds: Seed[] = [
  ["web-development", "WD", "Web Development", "Engineering/Tech", "Learn modern web development with hands-on projects, real-world tasks and expert guidance.", ["HTML, CSS, JavaScript", "React.js and Next.js", "Backend with Node.js", "Real-world project development", "Deployment and best practices"], true],
  ["python", "PY", "Python Programming", "Engineering/Tech", "Master Python fundamentals, scripting and automation through practical assignments.", ["Python syntax and data structures", "File handling and automation", "OOP in Python", "Working with APIs and libraries"], true],
  ["java", "JV", "Java Development", "Engineering/Tech", "Build robust applications with core Java, collections and Spring basics.", ["Core Java and OOP", "Collections and streams", "JDBC fundamentals", "Intro to Spring Boot"]],
  ["data-science", "DS", "Data Science", "Engineering/Tech", "Analyse real datasets, build visualisations and create predictive models.", ["Pandas and NumPy", "Data visualisation", "Statistics for data science", "Intro to machine learning"], true],
  ["ai-ml", "AI", "AI / Machine Learning", "Engineering/Tech", "Train and evaluate machine learning models on real-world problems.", ["Supervised learning", "Model evaluation", "Neural network basics", "Deploying ML models"], true],
  ["cyber-security", "CS", "Cyber Security", "Engineering/Tech", "Understand threats, secure systems and practise ethical hacking basics.", ["Networking fundamentals", "OWASP Top 10", "Vulnerability assessment", "Security best practices"]],
  ["cloud-computing", "CC", "Cloud Computing", "Engineering/Tech", "Deploy and manage applications on modern cloud platforms.", ["Cloud service models", "Compute, storage and networking", "Serverless basics", "Cost management"]],
  ["devops", "DO", "DevOps", "Engineering/Tech", "Automate builds, tests and deployments with CI/CD and containers.", ["Git workflows", "Docker containers", "CI/CD pipelines", "Monitoring basics"]],
  ["android", "AD", "Android Development", "Engineering/Tech", "Build native Android apps with Kotlin and modern Android tooling.", ["Kotlin basics", "Layouts and Jetpack Compose", "Local storage", "Publishing apps"]],
  ["ui-ux", "UX", "UI/UX Design", "Engineering/Tech", "Design user-centred interfaces from wireframes to high-fidelity prototypes.", ["Design thinking", "Wireframing in Figma", "Design systems", "Usability testing"]],
  ["excel", "EX", "Advanced Excel", "Engineering/Tech", "Use formulas, pivot tables and dashboards to analyse business data.", ["Advanced formulas", "Pivot tables", "Charts and dashboards", "Intro to macros"]],
  ["power-bi", "PB", "Power BI", "Engineering/Tech", "Turn raw data into interactive business intelligence reports.", ["Data modelling", "DAX basics", "Interactive reports", "Publishing dashboards"]],
  ["embedded-systems", "ES", "Embedded Systems", "Electronics/Electrical", "Program microcontrollers and interface sensors for real-world devices.", ["Microcontroller basics", "Embedded C", "Sensor interfacing", "Debugging hardware"]],
  ["iot", "IOT", "Internet of Things", "Electronics/Electrical", "Connect devices to the cloud and build smart IoT solutions.", ["IoT architecture", "MQTT and protocols", "Cloud dashboards", "Smart device projects"], true],
  ["vlsi", "VL", "VLSI Basics", "Electronics/Electrical", "Learn digital design fundamentals and HDL-based circuit design.", ["Digital logic design", "Verilog basics", "Simulation and testing", "FPGA introduction"]],
  ["pcb-design", "PCB", "PCB Design", "Electronics/Electrical", "Design printed circuit boards from schematic to layout.", ["Schematic capture", "PCB layout", "Design rule checks", "Gerber generation"]],
  ["power-systems", "PS", "Power Systems", "Electronics/Electrical", "Study generation, transmission and distribution of electrical power.", ["Power system components", "Load flow basics", "Protection systems", "Renewable integration"]],
  ["autocad-electrical", "AE", "Electrical Design (AutoCAD)", "Electronics/Electrical", "Create electrical drawings and panel layouts with AutoCAD Electrical.", ["AutoCAD Electrical basics", "Wiring diagrams", "Panel layouts", "Reports and BOM"]],
  ["cad-cam", "CAD", "CAD/CAM", "Mechanical/Civil", "Design parts in CAD and prepare them for manufacturing with CAM.", ["2D drafting", "3D modelling", "CAM toolpaths", "Manufacturing drawings"]],
  ["solidworks", "SW", "SolidWorks", "Mechanical/Civil", "Model, assemble and simulate mechanical components in SolidWorks.", ["Part modelling", "Assemblies", "Drawings", "Basic simulation"]],
  ["robotics", "RB", "Robotics", "Mechanical/Civil", "Build and program robots combining mechanics, electronics and code.", ["Robot kinematics", "Actuators and sensors", "Robot programming", "Autonomous navigation basics"], true],
  ["structural-basics", "ST", "Structural Basics", "Mechanical/Civil", "Understand structural analysis and design fundamentals for civil projects.", ["Loads and supports", "Beam analysis", "Material properties", "Design codes overview"]],
  ["digital-marketing", "DM", "Digital Marketing", "Management/MBA", "Plan and run campaigns across SEO, social media and paid channels.", ["SEO fundamentals", "Social media marketing", "Google Ads basics", "Analytics and reporting"], true],
  ["human-resources", "HR", "Human Resources", "Management/MBA", "Learn recruitment, onboarding and people management practices.", ["Recruitment process", "Employee engagement", "HR policies", "Performance management"]],
  ["finance", "FN", "Finance", "Management/MBA", "Analyse financial statements and build basic valuation models.", ["Financial statements", "Ratio analysis", "Budgeting", "Valuation basics"]],
  ["business-analytics", "BA", "Business Analytics", "Management/MBA", "Use data to drive business decisions with analytics tools.", ["Business metrics", "Data analysis", "Dashboarding", "Decision frameworks"]],
  ["operations", "OP", "Operations Management", "Management/MBA", "Optimise processes, supply chains and day-to-day operations.", ["Process mapping", "Supply chain basics", "Lean and Six Sigma intro", "Inventory management"]],
  ["sales", "SL", "Sales", "Management/MBA", "Master the sales funnel, pitching and customer relationship management.", ["Sales funnel", "Pitching and negotiation", "CRM tools", "Target planning"]],
];

/** Demo: domains currently hidden from new enrollments. */
const inactiveDomainIds = ["operations", "sales"];

export const domains: Domain[] = seeds.map(([id, code, name, category, description, learningOutcomes, popular]) => ({
  id,
  code,
  name,
  category,
  description,
  learningOutcomes,
  durations: [1, 2, 3, 6],
  popular,
  active: !inactiveDomainIds.includes(id),
}));

export function getDomainById(id: string): Domain | undefined {
  return domains.find((d) => d.id === id);
}
