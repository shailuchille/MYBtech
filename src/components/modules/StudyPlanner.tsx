import { useMemo, useState, type FormEvent } from 'react';
import { CalendarDays, Check, Clock, Pencil, Plus, Sparkles, Trash2 } from 'lucide-react';
import type { AppData } from '../../hooks/useAppData';
import { addDaysISO, cn, daysUntil, formatDate, todayISO } from '../../lib/utils';
import type { StudyTask, StudyTaskInput } from '../../types';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { ConfirmDialog } from '../ui/ConfirmDialog';
import { EmptyState } from '../ui/EmptyState';
import { Field, Input } from '../ui/Field';
import { Modal } from '../ui/Modal';
import { PageHeader } from '../ui/PageHeader';
import { ProgressBar } from '../ui/ProgressBar';

type Filter = 'today' | 'tomorrow' | 'week' | 'all';

interface FormState {
  date: string;
  subject: string;
  unit: string;
  time: string;
}

const emptyForm = (): FormState => ({ date: todayISO(), subject: '', unit: '', time: '18:00' });

export function StudyPlanner({ data }: { data: AppData }) {
  const [filter, setFilter] = useState<Filter>('all');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<StudyTask | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [deleteTarget, setDeleteTarget] = useState<StudyTask | null>(null);

  const today = todayISO();
  const tomorrow = addDaysISO(today, 1);
  const weekEnd = addDaysISO(today, 7);

  const nextExam = useMemo(() => {
    return [...data.exams]
      .filter((e) => e.date >= today)
      .sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`))[0];
  }, [data.exams, today]);

  const daysLeft = nextExam ? daysUntil(nextExam.date) : null;
  const examTasks = useMemo(() => {
    if (!nextExam) return [];
    return data.studyPlan.filter((t) => t.date >= today && t.date <= nextExam.date);
  }, [data.studyPlan, nextExam, today]);
  const doneExamTasks = examTasks.filter((t) => t.done).length;
  const examProgress = examTasks.length ? Math.round((doneExamTasks / examTasks.length) * 100) : 0;

  const visible = useMemo(() => {
    return data.studyPlan
      .filter((task) => {
        if (filter === 'today') return task.date === today;
        if (filter === 'tomorrow') return task.date === tomorrow;
        if (filter === 'week') return task.date >= today && task.date <= weekEnd;
        return true;
      })
      .sort((a, b) => {
        const d = a.date.localeCompare(b.date);
        if (d !== 0) return d;
        return a.time.localeCompare(b.time);
      });
  }, [data.studyPlan, filter, today, tomorrow, weekEnd]);

  const subjects = useMemo(() => Array.from(new Set(data.subjects.map((s) => s.subject))).sort(), [data.subjects]);

  function openCreate() {
    setEditing(null);
    setForm(emptyForm());
    setFormOpen(true);
  }

  function openEdit(task: StudyTask) {
    setEditing(task);
    setForm({ date: task.date, subject: task.subject, unit: task.unit, time: task.time });
    setFormOpen(true);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const payload: StudyTaskInput = {
      date: form.date,
      subject: form.subject.trim(),
      unit: form.unit.trim(),
      time: form.time,
    };
    if (!payload.date || !payload.subject || !payload.unit || !payload.time) return;
    if (editing) data.updateStudyTask(editing.id, payload);
    else data.addStudyTask(payload);
    setFormOpen(false);
  }

  function handleGenerate() {
    if (!nextExam) return;
    data.generateStudyPlan(nextExam, data.subjects);
    setFilter('all');
  }

  const filters: { key: Filter; label: string }[] = [
    { key: 'today', label: 'Today' },
    { key: 'tomorrow', label: 'Tomorrow' },
    { key: 'week', label: 'This Week' },
    { key: 'all', label: 'All' },
  ];

  return (
    <div>
      <PageHeader
        title="Study Planner"
        description="Generate a daily plan from today to your next exam. Saved in localStorage (mybtech_studyplan)."
        action={
          <Button onClick={openCreate} className="w-full sm:w-auto">
            <Plus className="h-4 w-4" /> Add Task
          </Button>
        }
      />

      <Card className="mb-6 p-4 sm:p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0 flex-1">
            <p className="text-xs font-medium uppercase tracking-wide text-indigo-600">Next exam</p>
            {nextExam ? (
              <>
                <h3 className="mt-1 text-lg font-semibold text-slate-900 sm:text-xl">
                  {nextExam.examName} <span className="text-slate-400">·</span> {formatDate(nextExam.date)}
                </h3>
                <p className="mt-1 text-sm text-slate-600">
                  {nextExam.subject} · <span className="font-medium text-indigo-700">Mid-1 in {daysLeft === 0 ? '0 days' : `${daysLeft} day${daysLeft === 1 ? '' : 's'}`}</span>
                </p>
                <div className="mt-3 max-w-md">
                  <div className="mb-1 flex justify-between text-xs text-slate-500">
                    <span>Study plan progress</span>
                    <span>{doneExamTasks}/{examTasks.length} · {examProgress}%</span>
                  </div>
                  <ProgressBar value={examProgress} tone={examProgress === 100 ? 'green' : 'indigo'} />
                </div>
              </>
            ) : (
              <p className="mt-1 text-sm text-slate-500">Add an exam in Exam Planner to generate a study plan.</p>
            )}
          </div>
          <Button onClick={handleGenerate} disabled={!nextExam} className="w-full sm:w-auto lg:shrink-0">
            <Sparkles className="h-4 w-4" /> Generate Study Plan
          </Button>
        </div>
      </Card>

      <div className="mb-5 flex flex-wrap gap-2">
        {filters.map((f) => (
          <button
            key={f.key}
            type="button"
            onClick={() => setFilter(f.key)}
            className={cn(
              'rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors',
              filter === f.key ? 'bg-indigo-600 text-white' : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50',
            )}
          >
            {f.label}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <EmptyState
          icon={CalendarDays}
          title={data.studyPlan.length === 0 ? 'No study plan yet' : 'No tasks in this filter'}
          description={
            data.studyPlan.length === 0
              ? 'Generate a plan from your next exam, or add tasks manually.'
              : 'Try another filter or add a task.'
          }
          action={data.studyPlan.length === 0 ? <Button onClick={openCreate}>Add Task</Button> : undefined}
        />
      ) : (
        <div className="space-y-3">
          {visible.map((task) => (
            <Card key={task.id} className="p-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
                <div className="flex min-w-0 flex-1 items-start gap-3">
                  <label className="mt-0.5 flex shrink-0 cursor-pointer items-center">
                    <input
                      type="checkbox"
                      checked={task.done}
                      onChange={() => data.toggleStudyTask(task.id)}
                      className="sr-only"
                      aria-label={task.done ? 'Mark task not done' : 'Mark task done'}
                    />
                    <span className={cn('flex h-5 w-5 items-center justify-center rounded border-2', task.done ? 'border-emerald-600 bg-emerald-600 text-white' : 'border-slate-300')}>
                      {task.done && <Check className="h-3.5 w-3.5" />}
                    </span>
                  </label>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <span className={cn('text-sm font-semibold', task.done ? 'text-slate-400 line-through' : 'text-slate-900')}>
                        {task.subject}
                      </span>
                      <span className="text-slate-300">/</span>
                      <span className={cn('text-sm', task.done ? 'text-slate-400 line-through' : 'text-slate-700')}>
                        {task.unit}
                      </span>
                    </div>
                    <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1"><CalendarDays className="h-3.5 w-3.5" />{formatDate(task.date)}</span>
                      <span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{task.time}</span>
                    </div>
                  </div>
                </div>
                <div className="flex shrink-0 gap-1 self-end sm:self-start">
                  <Button variant="ghost" size="icon" onClick={() => openEdit(task)} aria-label="Edit task">
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => setDeleteTarget(task)} aria-label="Delete task" className="hover:text-red-600">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? 'Edit task' : 'Add task'}
        description="Study task fields: Date, Subject, Unit, Time."
        footer={
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button variant="secondary" onClick={() => setFormOpen(false)}>Cancel</Button>
            <Button type="submit" form="study-task-form">{editing ? 'Save changes' : 'Add Task'}</Button>
          </div>
        }
      >
        <form id="study-task-form" onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
          <Field label="Date" required>
            <Input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required />
          </Field>
          <Field label="Time" required>
            <Input type="time" value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} required />
          </Field>
          <Field label="Subject" required>
            <Input value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} list="study-subjects" required autoFocus />
            <datalist id="study-subjects">
              {subjects.map((s) => <option key={s} value={s} />)}
            </datalist>
          </Field>
          <Field label="Unit" required>
            <Input value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} required />
          </Field>
        </form>
      </Modal>

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete task?"
        message="This study task will be permanently removed."
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) data.deleteStudyTask(deleteTarget.id);
        }}
      />
    </div>
  );
}
