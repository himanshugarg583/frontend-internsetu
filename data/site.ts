export const siteConfig = {
  name: "Infovance Technology",
  tagline: "Practical internships, tracked progress and organised documents — all in one place.",
  contact: {
    supportEmail: "support@infovance.in",
    hrEmail: "hr@infovance.in",
    phone: "+91 86965 63594",
    phoneHref: "tel:+918696563594",
    location: "",
  },
  /** Only links with a real URL are rendered. */
  social: [{ label: "LinkedIn", href: "https://www.linkedin.com/company/infovance-technologies/" }] as { label: string; href: string }[],
  /** Shown on the About page. */
  parentCompany: { name: "InternPe", href: "https://www.internpe.in" },
  routes: { login: "/login", signup: "/register", dashboard: "/dashboard", admin: "/admin", verify: "/verify" },
} as const;

export const publicNav = [
  { label: "Home", href: "/" },
  { label: "Explore Internships", href: "/explore-internships" },
  { label: "How It Works", href: "/how-it-works" },
  { label: "Benefits", href: "/benefits" },
  { label: "About Us", href: "/about" },
  { label: "Contact", href: "/contact" },
] as const;
