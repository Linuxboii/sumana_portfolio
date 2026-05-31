export interface ExperienceEntry {
  role: string;
  company: string;
  dates: string;
  location: string;
  responsibilities: string[];
  skills: string[];
}

export interface Certification {
  title: string;
  issuer: string;
  issued: string;
  expires?: string;
  credentialId: string;
}

export interface EducationEntry {
  institution: string;
  degree?: string;
  field?: string;
  dates: string;
}

export interface Achievement {
  title: string;
  detail: string;
}

export interface Profile {
  name: string;
  roleLine: string;
  tagline: string;
  location: string;
  linkedin: string;
  email: string;
  photo: string;
  stats: { label: string; value: string }[];
  experience: ExperienceEntry[];
  achievements: Achievement[];
  coreSkills: string[];
  domains: string[];
  tools: string[];
  certifications: Certification[];
  education: EducationEntry[];
}
