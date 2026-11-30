import { useMemo, useState, type FormEvent } from 'react';
import { CalendarDays, Clock, Pencil, Plus, Trash2 } from 'lucide-react';
import type { AppData } from '../../hooks/useAppData';
import { daysUntil, formatDate, todayISO } from '../../lib/utils';
import type { Exam, ExamInput } from '../../types';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { ConfirmDialog } from '../ui/ConfirmDialog';
import { EmptyState } from '../ui/EmptyState';
import { Field, Input } from '../ui/Field';
import { Modal } from '../ui/Modal';
import { PageHeader } from '../ui/PageHeader';

interface FormState {
  subject: string;
  examName: string;
  date: string;
  time: string;
}

const emptyForm = (): FormState => ({
  subject: '',
  examName: '',
  date: todayISO(),
  time: '',
});

function countdownLabel(date: string): string {
  const days = daysUntil(date);
  if (days < 0) return `${Math.abs(days)} days ago`;
  if (days === 0) return 'Today';
  if (days === 1) return '1 day left';
  return `${days} days left`;
}

export function Exams({ data }: { data: AppData }) {
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Exam | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [deleteTarget, setDeleteTarget] = useState<Exam | null>(null);

  const exams = useMemo(
    () => [...data.exams].sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`)),
    [data.exams],
  );

  function openCreate() {
    setEditing(null);
    setForm(emptyForm());
    setFormOpen(true);
  }

  function openEdit(exam: Exam) {
    setEditing(exam);
    setForm({ subject: exam.subject, examName: exam.examName, date: exam.date, time: exam.time });
    setFormOpen(true);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const payload: ExamInput = {
      subject: form.subject.trim(),
      examName: form.examName.trim(),
      date: form.date,
      time: form.time,
    };
    if (!payload.subject || !payload.examName || !payload.date || !payload.time) return;
    if (editing) data.updateExam(editing.id, payload);
    else data.addExam(payload);
    setFormOpen(false);
  }

  return (
    <div>
      <PageHeader
        title="Exam Planner"
        description="Plan exams with subject, date and time. Data is saved in localStorage (mybtech_exams)."
        action={
          <Button onClick={openCreate} className="w-full sm:w-auto">
            <Plus className="h-4 w-4" /> Add exam
          </Button>
        }
      />

      {exams.length === 0 ? (
        <EmptyState
          icon={CalendarDays}
          title="No exams planned"
          description="Add your first exam to see its countdown."
          action={<Button onClick={openCreate}>Add exam</Button>}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {exams.map((exam) => {
            const days = daysUntil(exam.date);
            const past = days < 0;
            return (
              <Card key={exam.id} className="p-4 sm:p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{exam.subject}</p>
                    <h3 className="mt-1 truncate text-base font-semibold text-slate-900">{exam.examName}</h3>
                  </div>
                  <Badge tone={past ? 'slate' : days <= 3 ? 'red' : days <= 7 ? 'amber' : 'indigo'}>
                    {countdownLabel(exam.date)}
                  </Badge>
                </div>
                <div className="mt-4 space-y-2 text-sm text-slate-600">
                  <div className="flex items-center gap-2">
                    <CalendarDays className="h-4 w-4 text-slate-400" />
                    <span>{formatDate(exam.date)}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-slate-400" />
                    <span>{exam.time}</span>
                  </div>
                </div>
                <div className="mt-4 flex justify-end gap-1 border-t border-slate-100 pt-3">
                  <Button variant="ghost" size="icon" onClick={() => openEdit(exam)} aria-label="Edit exam">
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setDeleteTarget(exam)}
                    aria-label="Delete exam"
                    className="hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? 'Edit exam' : 'Add exam'}
        description="Enter exam details. Countdown is calculated from the date."
        footer={
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button variant="secondary" onClick={() => setFormOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="exam-form">
              {editing ? 'Save changes' : 'Add exam'}
            </Button>
          </div>
        }
      >
        <form id="exam-form" onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
          <Field label="Subject" required>
            <Input value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} required autoFocus />
          </Field>
          <Field label="Exam Name" required>
            <Input value={form.examName} onChange={(e) => setForm({ ...form, examName: e.target.value })} required />
          </Field>
          <Field label="Date" required>
            <Input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required />
          </Field>
          <Field label="Time" required>
            <Input type="time" value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} required />
          </Field>
        </form>
      </Modal>

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete exam?"
        message={`“${deleteTarget?.examName ?? ''}” will be permanently removed.`}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) data.deleteExam(deleteTarget.id);
        }}
      />
    </div>
  );
}
