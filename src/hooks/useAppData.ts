import { useCallback } from 'react';
import { LEGACY_STORAGE_KEYS, STORAGE_KEYS } from '../lib/storage';
import { uid } from '../lib/utils';
import type {
  Assignment,
  AssignmentInput,
  Exam,
  ExamInput,
  Note,
  NoteInput,
  StudyTask,
  StudyTaskInput,
  SyllabusSubject,
  SyllabusSubjectInput,
  TopicStatus,
} from '../types';
import { useLocalStorage } from './useLocalStorage';

function timestamp(): string {
  return new Date().toISOString();
}

function normalizeTopicStatus(value: unknown): TopicStatus {
  if (value === 'in-progress' || value === 'done' || value === 'not-started') return value;
  if (value === true) return 'done';
  return 'not-started';
}

export function useAppData() {
  const [assignments, setAssignments] = useLocalStorage<Assignment[]>(
    STORAGE_KEYS.assignments,
    [],
    LEGACY_STORAGE_KEYS.assignments,
  );
  const [exams, setExams] = useLocalStorage<Exam[]>(STORAGE_KEYS.exams, [], LEGACY_STORAGE_KEYS.exams);
  const [subjects, setSubjects] = useLocalStorage<SyllabusSubject[]>(
    STORAGE_KEYS.subjects,
    [],
    LEGACY_STORAGE_KEYS.subjects,
  );
  const [notes, setNotes] = useLocalStorage<Note[]>(STORAGE_KEYS.notes, [], LEGACY_STORAGE_KEYS.notes);
  const [studyPlan, setStudyPlan] = useLocalStorage<StudyTask[]>(
    STORAGE_KEYS.sessions,
    [],
    LEGACY_STORAGE_KEYS.sessions,
    (value) => {
      if (!Array.isArray(value)) return [];
      return value.flatMap((item) => {
        if (!item || typeof item !== 'object') return [];
        const raw = item as Record<string, unknown>;
        const date = typeof raw.date === 'string' ? raw.date : '';
        const subject = typeof raw.subject === 'string' ? raw.subject : '';
        if (!date || !subject) return [];
        const unit = typeof raw.unit === 'string' ? raw.unit : typeof raw.topic === 'string' ? raw.topic : typeof raw.title === 'string' ? raw.title : 'Study';
        const time = typeof raw.time === 'string' ? raw.time : typeof raw.startTime === 'string' ? raw.startTime : '18:00';
        const done = typeof raw.done === 'boolean' ? raw.done : raw.completed === true;
        const id = typeof raw.id === 'string' ? raw.id : uid();
        const createdAt = typeof raw.createdAt === 'string' ? raw.createdAt : timestamp();
        return [{ id, date, subject, unit, time, done, createdAt }];
      });
    },
  );

  const addAssignment = useCallback(
    (input: AssignmentInput) => {
      setAssignments((prev) => [{ ...input, id: uid(), createdAt: timestamp() }, ...prev]);
    },
    [setAssignments],
  );

  const updateAssignment = useCallback(
    (id: string, patch: Partial<AssignmentInput>) => {
      setAssignments((prev) => prev.map((item) => (item.id === id ? { ...item, ...patch } : item)));
    },
    [setAssignments],
  );

  const deleteAssignment = useCallback(
    (id: string) => setAssignments((prev) => prev.filter((item) => item.id !== id)),
    [setAssignments],
  );

  const toggleAssignmentStatus = useCallback(
    (id: string) => {
      setAssignments((prev) =>
        prev.map((item) =>
          item.id === id
            ? { ...item, status: item.status === 'completed' ? 'pending' : 'completed' }
            : item,
        ),
      );
    },
    [setAssignments],
  );

  const addExam = useCallback(
    (input: ExamInput) => {
      setExams((prev) => [
        {
          id: uid(),
          examName: input.examName.trim(),
          subject: input.subject.trim(),
          date: input.date,
          time: input.time,
          createdAt: timestamp(),
        },
        ...prev,
      ]);
    },
    [setExams],
  );

  const updateExam = useCallback(
    (id: string, patch: Partial<ExamInput>) => {
      setExams((prev) =>
        prev.map((exam) =>
          exam.id === id
            ? {
                ...exam,
                ...(patch.examName !== undefined ? { examName: patch.examName.trim() } : {}),
                ...(patch.subject !== undefined ? { subject: patch.subject.trim() } : {}),
                ...(patch.date !== undefined ? { date: patch.date } : {}),
                ...(patch.time !== undefined ? { time: patch.time } : {}),
              }
            : exam,
        ),
      );
    },
    [setExams],
  );

  const deleteExam = useCallback(
    (id: string) => setExams((prev) => prev.filter((item) => item.id !== id)),
    [setExams],
  );

  const addSubject = useCallback(
    (input: SyllabusSubjectInput) => {
      const topics = (input.topics ?? [])
        .map((topic) => ({ id: uid(), title: topic.title.trim(), status: normalizeTopicStatus(topic.status) }))
        .filter((topic) => topic.title.length > 0);
      setSubjects((prev) => [{ id: uid(), subject: input.subject.trim(), topics, createdAt: timestamp() }, ...prev]);
    },
    [setSubjects],
  );

  const updateSubject = useCallback(
    (id: string, patch: Partial<SyllabusSubjectInput>) => {
      setSubjects((prev) =>
        prev.map((item) =>
          item.id === id
            ? {
                ...item,
                ...(patch.subject !== undefined ? { subject: patch.subject.trim() } : {}),
              }
            : item,
        ),
      );
    },
    [setSubjects],
  );

  const deleteSubject = useCallback(
    (id: string) => setSubjects((prev) => prev.filter((item) => item.id !== id)),
    [setSubjects],
  );

  const addSyllabusTopic = useCallback(
    (subjectId: string, title: string, status: TopicStatus = 'not-started') => {
      const clean = title.trim();
      if (!clean) return;
      setSubjects((prev) =>
        prev.map((subject) =>
          subject.id === subjectId
            ? { ...subject, topics: [...subject.topics, { id: uid(), title: clean, status }] }
            : subject,
        ),
      );
    },
    [setSubjects],
  );

  const setSyllabusTopicStatus = useCallback(
    (subjectId: string, topicId: string, status: TopicStatus) => {
      setSubjects((prev) =>
        prev.map((subject) =>
          subject.id === subjectId
            ? {
                ...subject,
                topics: subject.topics.map((topic) => (topic.id === topicId ? { ...topic, status } : topic)),
              }
            : subject,
        ),
      );
    },
    [setSubjects],
  );

  const deleteSyllabusTopic = useCallback(
    (subjectId: string, topicId: string) => {
      setSubjects((prev) =>
        prev.map((subject) =>
          subject.id === subjectId
            ? { ...subject, topics: subject.topics.filter((topic) => topic.id !== topicId) }
            : subject,
        ),
      );
    },
    [setSubjects],
  );

  const addNote = useCallback(
    (input: NoteInput) => {
      const now = timestamp();
      setNotes((prev) => [
        { id: uid(), subject: input.subject.trim(), title: input.title.trim(), content: input.content.trim(), createdAt: now, updatedAt: now },
        ...prev,
      ]);
    },
    [setNotes],
  );

  const updateNote = useCallback(
    (id: string, patch: Partial<NoteInput>) => {
      setNotes((prev) =>
        prev.map((note) =>
          note.id === id
            ? {
                ...note,
                ...(patch.subject !== undefined ? { subject: patch.subject.trim() } : {}),
                ...(patch.title !== undefined ? { title: patch.title.trim() } : {}),
                ...(patch.content !== undefined ? { content: patch.content.trim() } : {}),
                updatedAt: timestamp(),
              }
            : note,
        ),
      );
    },
    [setNotes],
  );

  const deleteNote = useCallback(
    (id: string) => setNotes((prev) => prev.filter((item) => item.id !== id)),
    [setNotes],
  );

  const addStudyTask = useCallback(
    (input: StudyTaskInput) => {
      setStudyPlan((prev) => [
        { id: uid(), date: input.date, subject: input.subject.trim(), unit: input.unit.trim(), time: input.time, done: false, createdAt: timestamp() },
        ...prev,
      ]);
    },
    [setStudyPlan],
  );

  const updateStudyTask = useCallback(
    (id: string, patch: Partial<StudyTaskInput>) => {
      setStudyPlan((prev) =>
        prev.map((item) =>
          item.id === id
            ? {
                ...item,
                ...(patch.date !== undefined ? { date: patch.date } : {}),
                ...(patch.subject !== undefined ? { subject: patch.subject.trim() } : {}),
                ...(patch.unit !== undefined ? { unit: patch.unit.trim() } : {}),
                ...(patch.time !== undefined ? { time: patch.time } : {}),
              }
            : item,
        ),
      );
    },
    [setStudyPlan],
  );

  const deleteStudyTask = useCallback(
    (id: string) => setStudyPlan((prev) => prev.filter((item) => item.id !== id)),
    [setStudyPlan],
  );

  const toggleStudyTask = useCallback(
    (id: string) => {
      setStudyPlan((prev) => prev.map((item) => (item.id === id ? { ...item, done: !item.done } : item)));
    },
    [setStudyPlan],
  );

  const generateStudyPlan = useCallback(
    (exam: { subject: string; date: string }, planSubjects: SyllabusSubject[]) => {
      const start = new Date();
      const end = new Date(`${exam.date}T00:00:00`);
      const startDay = new Date(start.getFullYear(), start.getMonth(), start.getDate());
      const endDay = new Date(end.getFullYear(), end.getMonth(), end.getDate());
      if (endDay < startDay) return;
      const units: Array<{ subject: string; unit: string }> = [];
      planSubjects.forEach((s) => {
        const pending = s.topics.filter((t) => t.status !== 'done');
        const source = pending.length > 0 ? pending : s.topics;
        if (source.length === 0) units.push({ subject: s.subject, unit: 'Revision' });
        else source.forEach((t) => units.push({ subject: s.subject, unit: t.title }));
      });
      if (units.length === 0) units.push({ subject: exam.subject, unit: 'Exam revision' });

      const tasks: StudyTask[] = [];
      const cursor = new Date(startDay);
      let i = 0;
      while (cursor <= endDay) {
        const iso = `${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, '0')}-${String(cursor.getDate()).padStart(2, '0')}`;
        const pick = units[i % units.length];
        tasks.push({
          id: uid(),
          date: iso,
          subject: pick.subject,
          unit: pick.unit,
          time: '18:00',
          done: false,
          createdAt: timestamp(),
        });
        cursor.setDate(cursor.getDate() + 1);
        i += 1;
      }
      setStudyPlan(tasks);
    },
    [setStudyPlan],
  );

  const resetAll = useCallback(() => {
    setAssignments([]);
    setExams([]);
    setSubjects([]);
    setNotes([]);
    setStudyPlan([]);
  }, [setAssignments, setExams, setSubjects, setNotes, setStudyPlan]);

  return {
    assignments,
    addAssignment,
    updateAssignment,
    deleteAssignment,
    toggleAssignmentStatus,
    exams,
    addExam,
    updateExam,
    deleteExam,
    subjects,
    addSubject,
    updateSubject,
    deleteSubject,
    addSyllabusTopic,
    setSyllabusTopicStatus,
    deleteSyllabusTopic,
    notes,
    addNote,
    updateNote,
    deleteNote,
    studyPlan,
    addStudyTask,
    updateStudyTask,
    deleteStudyTask,
    toggleStudyTask,
    generateStudyPlan,
    resetAll,
  };
}

export type AppData = ReturnType<typeof useAppData>;
