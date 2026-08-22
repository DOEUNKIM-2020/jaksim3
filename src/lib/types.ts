export type TypeKey = "collector" | "closer" | "builder" | "finisher";

export interface Option {
  text: string;
  type: TypeKey;
}

export interface Question {
  prompt: string;
  options: [Option, Option, Option, Option];
}

export interface TypeProfile {
  key: TypeKey;
  name: string;
  emoji: string;
  color: string;
  oneLine: string;
  description: string;
  hurdle: string;
  freeStrategy: string;
  paidStrategies: [string, string, string];
  checklist: [string, string, string, string, string, string, string];
}

export interface QuizResult {
  profile: TypeProfile;
  scores: Record<TypeKey, number>;
  totalAnswered: number;
}
