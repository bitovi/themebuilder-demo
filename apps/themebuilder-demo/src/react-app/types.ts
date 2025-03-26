export type Option = {
  id: string;
  text: string;
  deleted?: boolean;
};

export const isOption = (option: unknown): option is Option => {
  return (
    typeof option === 'object' &&
    option !== null &&
    typeof (option as Option).id === 'string' &&
    typeof (option as Option).text === 'string'
  );
};

export type NewOption = Omit<Option, 'id'>;

export type Question = {
  id: string;
  text: string;
  type?: 'dropdown' | 'radio' | 'checkbox' | null;
  options: Option[];
};

export type NewQuestion = Omit<Question, 'id' | 'options'> & {
  options: NewOption[];
};

export type QuestionResponse = {
  id: string;
  surveyId?: string;
  questionId: string;
  optionId: string;
};

export type NewQuestionResponse = Omit<QuestionResponse, 'id'>;

export type QuestionResults = {
  text: string;
  id: number;
  type: string | null;
  updated_at: string | null;
  created_at: string;
  deleted_at: string | null;
  options: {
    text: string;
    id: number;
    updated_at: string | null;
    created_at: string;
    deleted_at: string | null;
    questionId: number | null;
  }[];
  responses: Array<{
    id: string;
    questionId: number | null;
    optionId: number | null;
  }>;
};
