export type Experience = {
  role: string;
  org: string;
  /** Boarding-pass style route code, e.g. "ZY 204" */
  code: string;
  /** Date joined — the "DEPARTED" field */
  joined: string;
  /** Date left, or "Present" if ongoing — the "LANDED"/"LANDS" field */
  left: string;
  points: string[];
  accent: string;
  logo: string;
};

export const experience: Experience[] = [
  {
    role: "Software Development Intern",
    org: "Zyflow Automation",
    code: "ZY 204",
    joined: "Jun 2026",
    left: "Present",
    points: [
      "Agentic AI systems — memory, tools, orchestration.",
      "Conversational & voice AI on top of LLMs.",
    ],
    accent: "#3659E3",
    logo: "/logos/zyflow.png",
  },
  {
    role: "Senior Core",
    org: "CodeChef Bennett University",
    code: "CC 640",
    joined: "Aug 2025",
    left: "May 2026",
    points: ["Finance management, budget tracking for all CodeChef events for the tenure."],
    accent: "#D98A32",
    logo: "/logos/codechef.svg",
  },
  {
    role: "Junior Core",
    org: "CodeChef Bennett University",
    code: "CC 091",
    joined: "Sept 2024",
    left: "Aug 2025",
    points: ["Assistance in management, finance tracking, and sponsorship for multiple events."],
    accent: "#96702E",
    logo: "/logos/codechef.svg",
  },
];
