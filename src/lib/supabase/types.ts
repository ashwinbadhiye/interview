import type { CandidateProfile, Difficulty, InterviewQuestion, QuestionType } from "@/lib/types";
import type { AnswerFeedback, SessionReport } from "@/lib/evaluateAnswer";

export type SessionStatus = "in_progress" | "completed";

export interface Database {
  public: {
    Tables: {
      question_bank: {
        Row: {
          id: string;
          topic: string;
          skill_keywords: string[];
          type: QuestionType;
          difficulty: Difficulty;
          prompt: string;
          model_answer: string;
          starter_code: string | null;
          language: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          topic: string;
          skill_keywords: string[];
          type: QuestionType;
          difficulty: Difficulty;
          prompt: string;
          model_answer: string;
          starter_code?: string | null;
          language?: string | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["question_bank"]["Insert"]>;
        Relationships: [];
      };
      question_bank_progress: {
        Row: {
          id: string;
          user_id: string;
          question_id: string;
          reviewed_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          question_id: string;
          reviewed_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["question_bank_progress"]["Insert"]>;
        Relationships: [
          {
            foreignKeyName: "question_bank_progress_question_id_fkey";
            columns: ["question_id"];
            isOneToOne: false;
            referencedRelation: "question_bank";
            referencedColumns: ["id"];
          },
        ];
      };
      interview_sessions: {
        Row: {
          id: string;
          user_id: string;
          target_role: string | null;
          candidate_profile: CandidateProfile;
          status: SessionStatus;
          report: SessionReport | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          target_role?: string | null;
          candidate_profile: CandidateProfile;
          status?: SessionStatus;
          report?: SessionReport | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["interview_sessions"]["Insert"]>;
        Relationships: [];
      };
      interview_questions: {
        Row: {
          id: string;
          session_id: string;
          type: QuestionType;
          difficulty: Difficulty;
          prompt: string;
          topic: string;
          follow_up_hint: string | null;
          starter_code: string | null;
          language: string | null;
          position: number;
        };
        Insert: {
          id?: string;
          session_id: string;
          type: QuestionType;
          difficulty: Difficulty;
          prompt: string;
          topic: string;
          follow_up_hint?: string | null;
          starter_code?: string | null;
          language?: string | null;
          position: number;
        };
        Update: Partial<Database["public"]["Tables"]["interview_questions"]["Insert"]>;
        Relationships: [
          {
            foreignKeyName: "interview_questions_session_id_fkey";
            columns: ["session_id"];
            isOneToOne: false;
            referencedRelation: "interview_sessions";
            referencedColumns: ["id"];
          },
        ];
      };
      question_answers: {
        Row: {
          id: string;
          question_id: string;
          answer_text: string;
          feedback: AnswerFeedback | null;
          submitted_at: string;
        };
        Insert: {
          id?: string;
          question_id: string;
          answer_text: string;
          feedback?: AnswerFeedback | null;
          submitted_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["question_answers"]["Insert"]>;
        Relationships: [
          {
            foreignKeyName: "question_answers_question_id_fkey";
            columns: ["question_id"];
            isOneToOne: true;
            referencedRelation: "interview_questions";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
  };
}

export type QuestionBankRow = Database["public"]["Tables"]["question_bank"]["Row"];
export type QuestionBankProgressRow = Database["public"]["Tables"]["question_bank_progress"]["Row"];
export type InterviewSessionRow = Database["public"]["Tables"]["interview_sessions"]["Row"];
export type InterviewQuestionRow = Database["public"]["Tables"]["interview_questions"]["Row"];
export type QuestionAnswerRow = Database["public"]["Tables"]["question_answers"]["Row"];

export function questionRowToQuestion(row: InterviewQuestionRow): InterviewQuestion {
  return {
    id: row.id,
    type: row.type,
    difficulty: row.difficulty,
    prompt: row.prompt,
    topic: row.topic,
    followUpHint: row.follow_up_hint ?? undefined,
    starterCode: row.starter_code ?? undefined,
    language: row.language ?? undefined,
  };
}
