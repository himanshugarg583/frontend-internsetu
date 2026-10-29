export interface Testimonial {
  id: string;
  name: string;
  initials: string;
  domain: string;
  college: string;
  quote: string;
}

export const testimonials: Testimonial[] = [
  { id: "t1", name: "Aarav Sharma", initials: "AS", domain: "Full Stack Development", college: "B.Tech CSE, Jaipur", quote: "Every task had clear instructions, and seeing the review status on my dashboard kept me on track throughout the internship." },
  { id: "t2", name: "Priya Patel", initials: "PP", domain: "Data Science", college: "B.Sc Data Science, Ahmedabad", quote: "The assignments were practical enough that I added the finished projects straight to my portfolio." },
  { id: "t3", name: "Rohan Verma", initials: "RV", domain: "Python Programming", college: "BCA, Lucknow", quote: "Reviewer remarks on my rejected submission helped me fix my mistakes and get it approved on the next try." },
  { id: "t4", name: "Ananya Iyer", initials: "AI", domain: "UI/UX Design", college: "B.Des, Chennai", quote: "I loved that my offer letter, payments and certificate status were all available in one place." },
  { id: "t5", name: "Karan Singh", initials: "KS", domain: "Cloud and DevOps", college: "B.Tech IT, Chandigarh", quote: "Working at my own pace alongside college was easy — the progress bar kept me motivated to finish." },
  { id: "t6", name: "Sneha Reddy", initials: "SR", domain: "Generative AI", college: "B.Tech AI & ML, Hyderabad", quote: "Building a small AI app as part of the tasks was the most hands-on learning I've had so far." },
];
