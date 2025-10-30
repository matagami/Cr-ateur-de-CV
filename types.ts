export interface CVContactInfo {
  name: string;
  email: string;
  phone: string;
  linkedin: string;
}

export interface CVExperience {
  jobTitle: string;
  company: string;
  dates: string;
  responsibilities: string[];
}

export interface CVEducation {
  degree: string;
  university: string;
  dates: string;
}

export interface CVContent {
  contactInfo: CVContactInfo;
  summary: string;
  experience: CVExperience[];
  education: CVEducation[];
  skills: string[];
}


export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  isLoading?: boolean;
}