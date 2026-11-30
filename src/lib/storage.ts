export const STORAGE_KEYS = {
  assignments: 'mybtech_assignments',
  exams: 'mybtech_exams',
  subjects: 'mybtech_syllabus',
  notes: 'mybtech_notes',
  sessions: 'mybtech_studyplan',
} as const;

export const LEGACY_STORAGE_KEYS = {
  assignments: ['mybtech.assignments.v1'],
  exams: ['mybtech.exams.v1'],
  subjects: ['mybtech.subjects.v1'],
  notes: ['mybtech.notes.v1'],
  sessions: ['mybtech.sessions.v1'],
} as const;
