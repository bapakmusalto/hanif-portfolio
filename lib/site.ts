export const site = {
  name: "Hanif Maulana",
  role: "Associate Product Manager",
  company: "Komerce",
  location: "Purbalingga, Indonesia",
  email: "workhanifmaulana@gmail.com",
  url: "https://hanifmaulana.com",
  tagline: "Turning user problems into launched products.",
  description:
    "Product Manager with an engineering and user experience background. I help teams turn real user problems into clear, shipped products — open to full-time roles and select client projects.",
  nav: [
    { label: "Work", href: "/work" },
    { label: "About", href: "/about" },
  ],
  socials: [
    { label: "LinkedIn", href: "https://www.linkedin.com/in/hanifmaulana" },
    { label: "Email", href: "mailto:workhanifmaulana@gmail.com" },
  ],
} as const;

export const highlights = [
  {
    value: "2",
    label: "Products managed",
    detail: "Komtim & Komlabs at Komerce",
  },
  {
    value: "5",
    label: "Product surfaces",
    detail: "Web admin, mobile apps, public & creator web",
  },
  {
    value: "2-wk",
    label: "Sprint cadence",
    detail: "2-engineer squads — discovery to ship",
  },
] as const;
