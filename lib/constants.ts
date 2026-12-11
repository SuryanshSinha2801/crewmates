// Fixed vocabularies keep tag spelling consistent, which is what makes matching work.
// supabase/seed.sql uses these exact strings too, so change both together.

export const SKILLS = [
  "React",
  "Next.js",
  "Node.js",
  "Python",
  "Java",
  "C++",
  "Flutter",
  "Kotlin",
  "Swift",
  "Django",
  "FastAPI",
  "SQL",
  "MongoDB",
  "Machine Learning",
  "Deep Learning",
  "Computer Vision",
  "NLP",
  "Data Analysis",
  "UI/UX Design",
  "Figma",
  "Embedded C",
  "Arduino",
  "Raspberry Pi",
  "PCB Design",
  "Cybersecurity",
  "Blockchain",
  "Solidity",
  "Cloud (AWS)",
  "DevOps",
  "Unity",
  "Game Design",
  "Video Editing",
  "Content Writing",
  "Marketing",
  "Public Speaking",
] as const;

export const INTERESTS = [
  "Healthcare",
  "Education",
  "FinTech",
  "Sustainability",
  "Agriculture",
  "Mobility",
  "Social Impact",
  "Campus Life",
  "Open Source",
  "Gaming",
  "Entertainment",
  "E-commerce",
  "Security & Privacy",
  "Space",
  "Robotics",
  "AI Research",
] as const;

export const CATEGORIES = [
  "Web App",
  "Mobile App",
  "AI / ML",
  "Hardware / IoT",
  "Research Paper",
  "Game",
  "Startup Idea",
  "Open Source",
  "Hackathon Team",
  "Design",
] as const;

export const AVAILABILITY = [
  "A few hours a week",
  "5-10 hours a week",
  "10+ hours a week",
] as const;

// Input limits. The database enforces the same limits (supabase/schema.sql),
// so the frontend should use these for maxLength / min / max on its inputs.
export const LIMITS = {
  fullNameMax: 80,
  bioMax: 500,
  titleMin: 3,
  titleMax: 120,
  descriptionMin: 10,
  descriptionMax: 4000,
  teamSizeMin: 2,
  teamSizeMax: 20,
  joinNoteMax: 500,
  messageMax: 2000,
  yearMin: 1,
  yearMax: 5,
} as const;

export const PROJECT_STATUSES = ["recruiting", "in_progress", "completed"] as const;

export const BRANCHES = [
  "CSE",
  "CSE (AI & ML)",
  "CSE (Cybersecurity)",
  "CSE (Data Science)",
  "IT",
  "ECE",
  "EEE",
  "EIE",
  "Mechanical",
  "Civil",
  "Chemical",
  "Biotech",
  "Other",
] as const;
