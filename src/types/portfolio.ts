export type SkillCategory =
  | 'Programming Languages'
  | 'Frontend Development'
  | 'Backend Development'
  | 'Database'
  | 'Tools & Technologies'
  | 'DevOps & Infrastructure';

export type ProjectCategory =
  | 'Web Development'
  | 'Backend'
  | 'Frontend'
  | 'Full Stack'
  | 'UI/UX'
  | 'Experimental Projects'
  | 'Other';

export type ProjectStatus = 'COMPLETED' | 'ACTIVE' | 'ARCHIVED' | 'PROTOTYPE';

export type BlueprintType = 'terminal' | 'grid' | 'pipeline' | 'telemetry' | 'shader';

export interface PersonalInfo {
  brandName: string;
  fullName: string;
  role: string;
  location: string;
  focus: string;
  status: string;
  availability: string;
  email: string;
  resumeUrl: string;
  avatarImage: string;
  heroImage: string;
  hardwareImage: string;
  tagline: string;
  shortBio: string;
  statement: string;
  educationSummary: string;
  interests: string[];
}

export interface HeroContent {
  headline: string;
  subheadline: string;
  intro: string;
  primaryCtaLabel: string;
  secondaryCtaLabel: string;
}

export interface SkillItem {
  id: string;
  name: string;
  category: SkillCategory;
  icon: string;
  level?: string;
  description?: string;
}

export interface ProjectItem {
  id: string;
  code: string;
  title: string;
  shortDescription: string;
  category: ProjectCategory;
  status: ProjectStatus;
  techStack: string[];
  thumbnailUrl?: string;
  blueprintType: BlueprintType;
  githubUrl: string;
  liveUrl: string;
  overview: string;
  problemStatement: string;
  solution: string;
  keyFeatures: string[];
  challenges: string;
  screenshots: string[];
  year: string;
}

export interface TimelineEntry {
  id: string;
  type: 'Experience' | 'Education';
  institution: string;
  position: string;
  startDate: string;
  endDate: string;
  description: string;
  achievements: string[];
}

export interface CertificateItem {
  id: string;
  code: string;
  title: string;
  issuer: string;
  issueDate: string;
  credentialUrl: string;
  imageUrl?: string;
  summary: string;
}

export interface SocialLink {
  id: string;
  platform: string;
  handle: string;
  url: string;
}

export interface ThemeSettings {
  showScanlines: boolean;
  showBootSequence: boolean;
  subtleCursorGlow: boolean;
}

export interface PortfolioData {
  personal: PersonalInfo;
  hero: HeroContent;
  skills: SkillItem[];
  projects: ProjectItem[];
  timeline: TimelineEntry[];
  certificates: CertificateItem[];
  socials: SocialLink[];
  theme: ThemeSettings;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
  read: boolean;
}
