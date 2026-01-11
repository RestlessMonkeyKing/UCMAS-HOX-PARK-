import { Student, ClassSession, GlobalSettings, User, UserRole, ClassDay, DEFAULT_SETTINGS } from '../types';

const KEYS = {
  USERS: 'ucmas_users',
  STUDENTS: 'ucmas_students',
  SESSIONS: 'ucmas_sessions',
  SETTINGS: 'ucmas_settings'
};

// --- Helper Functions (Simulating Async for future DB swap) ---

const get = <T>(key: string, fallback: T): T => {
  const data = localStorage.getItem(key);
  return data ? JSON.parse(data) : fallback;
};

const set = <T>(key: string, data: T): void => {
  localStorage.setItem(key, JSON.stringify(data));
};

// --- Initialization / Seeding ---

export const initializeData = async () => {
  if (!localStorage.getItem(KEYS.USERS)) {
    const initialUsers: User[] = [
      { id: 'u1', username: 'Teacher', role: UserRole.TEACHER, name: 'Head Teacher' },
      // Placeholder students removed as requested
    ];
    set(KEYS.USERS, initialUsers);
  }

  if (!localStorage.getItem(KEYS.STUDENTS)) {
    set(KEYS.STUDENTS, []); // Start empty
  }

  if (!localStorage.getItem(KEYS.SETTINGS)) {
    set(KEYS.SETTINGS, DEFAULT_SETTINGS);
  }
};

// --- Users ---

export const getUsers = async (): Promise<User[]> => {
  return get(KEYS.USERS, []);
};

export const addUser = async (user: User) => {
  const users = await getUsers();
  users.push(user);
  set(KEYS.USERS, users);
};

// --- Students ---

export const getStudents = async (): Promise<Student[]> => {
  return get(KEYS.STUDENTS, []);
};

export const getStudentsByDay = async (day: ClassDay): Promise<Student[]> => {
  const students = await getStudents();
  return students.filter(s => s.classDay === day);
};

export const addStudent = async (name: string, classDay: ClassDay) => {
  const students = await getStudents();
  const newStudent: Student = {
    id: `s${Date.now()}`,
    name,
    classDay,
    totalScore: 0
  };
  students.push(newStudent);
  set(KEYS.STUDENTS, students);
  
  // Create a User account for the student
  await addUser({
    id: `u${Date.now()}`,
    username: name.split(' ')[0], // First name as username
    role: UserRole.STUDENT,
    name: name,
    studentIds: [newStudent.id]
  });

  return newStudent;
};

export const updateStudentScore = async (studentId: string, pointsToAdd: number) => {
  const students = await getStudents();
  const student = students.find(s => s.id === studentId);
  if (student) {
    student.totalScore += pointsToAdd;
    set(KEYS.STUDENTS, students);
  }
};

// --- Sessions ---

export const getSessions = async (): Promise<ClassSession[]> => {
  return get(KEYS.SESSIONS, []);
};

export const getSessionByDate = async (date: string): Promise<ClassSession | undefined> => {
  const sessions = await getSessions();
  return sessions.find(s => s.date === date);
};

export const saveSession = async (session: ClassSession) => {
  const sessions = await getSessions();
  const existingIndex = sessions.findIndex(s => s.date === session.date);
  
  if (existingIndex >= 0) {
    sessions[existingIndex] = session;
  } else {
    sessions.push(session);
  }
  set(KEYS.SESSIONS, sessions);
  
  await recalculateAllStudentScores();
};

const recalculateAllStudentScores = async () => {
  const students = await getStudents();
  const sessions = await getSessions();
  
  students.forEach(student => {
    let total = 0;
    sessions.forEach(session => {
      const scoreRecord = session.scores.find(s => s.studentId === student.id);
      if (scoreRecord) {
        total += scoreRecord.score;
      }
    });
    student.totalScore = total;
  });
  
  set(KEYS.STUDENTS, students);
};

// --- Settings ---

export const getSettings = async (): Promise<GlobalSettings> => {
  return get(KEYS.SETTINGS, DEFAULT_SETTINGS);
};

export const saveSettings = async (settings: GlobalSettings) => {
  set(KEYS.SETTINGS, settings);
};

export const exportData = () => JSON.stringify(localStorage);

export const resetData = () => {
  localStorage.clear();
  initializeData();
  window.location.reload();
};
