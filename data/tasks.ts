import type { AdminTask, Domain, TaskTemplate } from "@/types";

export const joiningTask: TaskTemplate = {
  id: "task_join",
  order: 0,
  title: "Joining Task: LinkedIn Post",
  description: "Share your offer letter on LinkedIn and submit the post link.",
  details: [
    "Download your offer letter from the Documents tab.",
    "Create a LinkedIn post announcing your internship and attach the offer letter.",
    "Tag InternSetu and use #InternSetu in the post.",
    "Submit the public URL of your LinkedIn post.",
  ],
  requires: ["linkedin"],
  isJoining: true,
};

const domainTaskMap: Record<string, TaskTemplate[]> = {
  "web-development": [
    { id: "task_wd_1", order: 1, title: "Task 1: Responsive Website", description: "Build a responsive portfolio website using HTML, CSS and JS.", details: ["Include Home, About, Projects and Contact sections.", "Must be mobile responsive (320px and up).", "Push the code to a public GitHub repository."], requires: ["github"] },
    { id: "task_wd_2", order: 2, title: "Task 2: To-Do App in React", description: "Create a React to-do app with add, edit, delete and filter features.", details: ["Use React functional components and hooks.", "Persist tasks in localStorage.", "Add a README with setup instructions."], requires: ["github"] },
    { id: "task_wd_3", order: 3, title: "Task 3: REST API Project", description: "Create a REST API using Node.js and Express.", details: ["Implement CRUD endpoints for a resource of your choice.", "Validate inputs and return proper status codes.", "Share a LinkedIn post explaining what you built."], requires: ["github", "linkedin"] },
    { id: "task_wd_4", order: 4, title: "Task 4: Final Project", description: "Build a complete full-stack project and document it.", details: ["Combine a frontend with your REST API.", "Deploy the project and include the live link in your README.", "Share a LinkedIn post with a demo video or screenshots."], requires: ["github", "linkedin"] },
    { id: "task_wd_5", order: 5, title: "Task 5: Project Documentation", description: "Write complete documentation for your final project.", details: ["Add architecture overview, setup steps and API reference to the README.", "Include screenshots of key screens.", "Share the documentation highlights on LinkedIn."], requires: ["github", "linkedin"] },
  ],
};

export function getDomainTasks(domain: Domain): TaskTemplate[] {
  const custom = domainTaskMap[domain.id];
  if (custom) return custom;
  const prefix = `task_${domain.code.toLowerCase()}`;
  return [
    { id: `${prefix}_1`, order: 1, title: `Task 1: ${domain.name} Fundamentals`, description: `Complete a fundamentals assignment covering ${domain.learningOutcomes[0] ?? domain.name}.`, details: ["Follow the provided assignment brief.", "Upload your work to a public GitHub repository."], requires: ["github"] },
    { id: `${prefix}_2`, order: 2, title: "Task 2: Guided Mini Project", description: `Apply ${domain.learningOutcomes[1] ?? "core concepts"} in a guided mini project.`, details: ["Document your approach in the README.", "Include screenshots or output samples."], requires: ["github"] },
    { id: `${prefix}_3`, order: 3, title: "Task 3: Case Study", description: `Solve a real-world case study on ${domain.learningOutcomes[2] ?? domain.name}.`, details: ["Upload your solution to GitHub.", "Share key learnings in a LinkedIn post."], requires: ["github", "linkedin"] },
    { id: `${prefix}_4`, order: 4, title: "Task 4: Capstone Project", description: `Build a capstone project demonstrating ${domain.learningOutcomes[3] ?? "your skills"}.`, details: ["Push the complete project to GitHub.", "Publish a LinkedIn post showcasing the result."], requires: ["github", "linkedin"] },
  ];
}

export function getTaskTemplates(domain: Domain): TaskTemplate[] {
  return [joiningTask, ...getDomainTasks(domain)];
}

/** Flat, editable task catalogue used by the Admin Dashboard (joining task + every domain task). */
export function buildAdminTasks(domainList: Domain[]): AdminTask[] {
  return [
    { ...joiningTask, type: "joining", domainId: null, active: true },
    ...domainList.flatMap((d) => getDomainTasks(d).map((t): AdminTask => ({ ...t, type: "domain", domainId: d.id, active: true }))),
  ];
}
