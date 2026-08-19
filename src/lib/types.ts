export type QuestionType = "coding" | "technical" | "behavioral" | "system-design";

export type Difficulty = "easy" | "medium" | "hard";

export interface InterviewQuestion {
  id: string;
  type: QuestionType;
  difficulty: Difficulty;
  prompt: string;
  topic: string;
  followUpHint?: string;
  starterCode?: string;
  language?: string;
}

export interface CandidateProfile {
  name?: string;
  seniority: "intern" | "junior" | "mid" | "senior" | "staff+";
  skills: string[];
  yearsOfExperience: number;
  roles: string[];
  summary: string;
}

export interface QuestionSet {
  profile: CandidateProfile;
  targetRole?: string;
  questions: InterviewQuestion[];
}

export interface QuestionBankEntry {
  id: string;
  topic: string;
  skillKeywords: string[];
  type: QuestionType;
  difficulty: Difficulty;
  prompt: string;
  modelAnswer: string;
  starterCode?: string;
  language?: string;
}
