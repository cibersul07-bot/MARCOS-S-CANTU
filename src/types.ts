export type QuizType = 'DIAGNOSTICA' | 'INTERMEDIA' | 'FINAL';

export interface Student {
  id: string;
  controlNumber: string;
  name: string;
  courseId: string;
}

export interface Course {
  id: string;
  name: string;
  schedule: string;
  period: string;
  color: string;
}

export interface Question {
  id: string;
  text: string;
  options: string[];
  correctAnswer: number;
}

export interface Quiz {
  id: string;
  courseId: string;
  type: QuizType;
  title: string;
  questions: Question[];
}

export interface QuizResult {
  id: string;
  quizId: string;
  studentId: string;
  studentName: string;
  type: QuizType;
  score: number;
  totalQuestions: number;
  date: string;
}
