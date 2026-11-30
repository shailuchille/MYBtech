export type Priority = 'low' | 'medium' | 'high';
export type AssignmentStatus = 'pending' | 'in-progress' | 'completed';
export type TopicStatus = 'not-started' | 'in-progress' | 'done';
export type PageKey = 'dashboard' | 'assignments' | 'exams' | 'syllabus' | 'notes' | 'study';

export interface Assignment {
  id: string;
  title: string;
  subject: string;
  description: string;
  dueDate: string;
  priority: Priority;
  status: AssignmentStatus;
  createdAt: string;
}

export type AssignmentInput = Omit<Assignment, 'id' | 'createdAt'>;

export interface Exam {
  id: string;
  examName: string;
  subject: string;
  date: string;
  time: string;
  createdAt: string;
}

export type ExamInput = Omit<Exam, 'id' | 'createdAt'>;

export interface SyllabusTopic {
  id: string;
  title: string;
  status: TopicStatus;
}

export interface SyllabusSubject {
  id: string;
  subject: string;
  topics: SyllabusTopic[];
  createdAt: string;
}

export type SyllabusSubjectInput = Pick<SyllabusSubject, 'subject'> & {
  topics: Array<{ title: string; status?: TopicStatus }>;
};

export interface Note {
  id: string;
  title: string;
  subject: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}

export type NoteInput = Pick<Note, 'subject' | 'title' | 'content'>;

export interface StudyTask {
  id: string;
  date: string;
  subject: string;
  unit: string;
  time: string;
  done: boolean;
  createdAt: string;
}

export type StudyTaskInput = Pick<StudyTask, 'date' | 'subject' | 'unit' | 'time'>;
