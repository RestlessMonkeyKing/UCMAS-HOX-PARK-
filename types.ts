export enum UserRole {
  TEACHER = 'TEACHER',
  STUDENT = 'STUDENT',
  PARENT = 'PARENT'
}

export enum ClassDay {
  SUNDAY = 'Sunday',
  TUESDAY = 'Tuesday'
}

export interface User {
  id: string;
  username: string;
  role: UserRole;
  name: string;
  studentIds?: string[]; // Links parent to multiple students
}

export interface Student {
  id: string;
  name: string;
  classDay: ClassDay;
  totalScore: number;
}

export interface DailyScore {
  studentId: string;
  arrival: boolean;
  homework: boolean;
  classwork: boolean;
  listeningCalc: boolean;
  numberActivity: boolean;
  numberActivityDesc: string;
  behaviour: boolean;
  score: number;
}

export interface ClassSession {
  id: string;
  date: string; // ISO Date string YYYY-MM-DD
  classDay: ClassDay;
  scores: DailyScore[];
  isSaved: boolean;
}

export interface GlobalSettings {
  points: {
    arrival: number;
    homework: number;
    classwork: number;
    listeningCalc: number;
    numberActivity: number;
    behaviour: number;
  };
}

export const DEFAULT_SETTINGS: GlobalSettings = {
  points: {
    arrival: 5,
    homework: 5,
    classwork: 5,
    listeningCalc: 5,
    numberActivity: 5,
    behaviour: 5
  }
};
