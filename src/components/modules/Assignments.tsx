import { useMemo, useState, type FormEvent } from 'react';
import { CalendarDays, Check, Circle, ClipboardList, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import type { AppData } from '../../hooks/useAppData';
import { cn, formatDate, relativeDueLabel, todayISO } from '../../lib/utils';
import type { Assignment, AssignmentInput, Priority } from '../../types';
import { Badge, type BadgeTone } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { ConfirmDialog } from '../ui/ConfirmDialog';
import { EmptyState } from '../ui/EmptyState';
import { Field, Input, Select } from '../ui/Field';
import { Modal } from '../ui/Modal';
import { PageHeader } from '../ui/PageHeader';

interface FormState {
  title: string;
  subject: string;
  dueDate: string;
  priority: Priority;
}

const emptyForm = (): FormState => ({
  title: '',
  subject: '',
  dueDate: todayISO(),
  priority: 'medium',
});

const priorityTone: Record<Priority, BadgeTone> = {
  low: 'slate',
  medium: 'amber',
  high: 'red',
};

export function Assignments({ data }: { data: AppData }) {
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Assignment | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [deleteTarget, setDeleteTarget] = useState<Assignment | null>(null);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'pending' | 'completed' | 'overdue'>('all');

  const today = todayISO();

  const visible = useMemo(() => {
    const term = search.trim().toLowerCase();
    return data.assignments
      .filter((item) => {
        const overdue = item.status !== 'completed' && item.dueDate < today;
        if (filter === 'pending' && item.status === 'completed') return false;
        if (filter === 'completed' && item.status !== 'completed') return false;
        if (filter === 'overdue' && !overdue) return false;
        if (!term) return true;
        return `${item.title} ${item.subject}`.toLowerCase().includes(term);
      })
      .sort((a, b) => {
        if (a.status !== b.status) return a.status === 'completed' ? 1 : -1;
        return a.dueDate.localeCompare(b.dueDate);
      });
  }, [data.assignments, filter, search, today]);

  function openCreate() {
    setEditing(null);
    setForm(emptyForm());
    setFormOpen(true);
  }

  function openEdit(assignment: Assignment) {
    setEditing(assignment);
    setForm({
      title: assignment.title,
      subject: assignment.subject,
      dueDate: assignment.dueDate,
      priority: assignment.priority,
    });
    setFormOpen(true);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const payload: AssignmentInput = {
      title: form.title.trim(),
      subject: form.subject.trim(),
      dueDate: form.dueDate,
      priority: form.priority,
      description: editing?.description ?? '',
      status: editing?.status ?? 'pending',
    };
    if (!payload.title || !payload.subject || !payload.dueDate) return;
    if (editing) data.updateAssignment(editing.id, payload);
    else data.addAssignment(payload);
    setFormOpen(false);
  }

  const counts = {
    all: data.assignments.length,
    pending: data.assignments.filter((a) => a.status !== 'completed').length,
    completed: data.assignments.filter((a) => a.status === 'completed').length,
    overdue: data.assignments.filter((a) => a.status !== 'completed' && a.dueDate < today).length,
  };

  return (
    <div>
      <PageHeader
        title="Assignment Manager"
        description="Add, edit, delete and mark assignments as done. Overdue items are highlighted in red."
        action={
          <Button onClick={openCreate} className="w-full sm:w-auto">
            <Plus className="h-4 w-4" /> Add assignment
          </Button>
        }
      />

      <div className="mb-5 flex flex-wrap gap-2">
        {(['all', 'pending', 'overdue', 'completed'] as const).map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => setFilter(key)}
            className={cn(
              'rounded-full px-3.5 py-1.5 text-xs font-medium capitalize transition-colors',
              filter === key
                ? 'bg-indigo-600 text-white'
                : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50',
              key === 'overdue' && filter !== key && counts.overdue > 0 && 'border-red-200 text-red-600',
            )}
          >
            {key} · {counts[key]}
          </button>
        ))}
      </div>

      <Card className="mb-5 p-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by subject or title"
            className="pl-9"
            aria-label="Search assignments"
          />
        </div>
      </Card>

      {visible.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title={data.assignments.length === 0 ? 'No assignments yet' : 'No matching assignments'}
          description={
            data.assignments.length === 0
              ? 'Add your first assignment. It will be saved in localStorage on this device.'
              : 'Try a different search or filter.'
          }
          action={data.assignments.length === 0 ? <Button onClick={openCreate}>Add assignment</Button> : undefined}
        />
      ) : (
        <div className="space-y-3">
          {visible.map((assignment) => {
            const isOverdue = assignment.status !== 'completed' && assignment.dueDate < today;
            const done = assignment.status === 'completed';
            return (
              <Card key={assignment.id} className={cn('p-4', isOverdue && 'border-red-200 bg-red-50/30')}>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
                  <div className="flex min-w-0 flex-1 items-start gap-3">
                    <button
                      type="button"
                      onClick={() => data.toggleAssignmentStatus(assignment.id)}
                      aria-label={done ? 'Mark as pending' : 'Mark as done'}
                      className="mt-0.5 shrink-0"
                    >
                      {done ? (
                        <Check className="h-5 w-5 rounded-full bg-emerald-600 p-0.5 text-white" />
                      ) : (
                        <Circle className="h-5 w-5 text-slate-300 hover:text-indigo-600" />
                      )}
                    </button>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className={cn('text-sm font-semibold', done ? 'text-slate-400 line-through' : 'text-slate-900')}>
                          {assignment.title}
                        </h3>
                        <Badge tone={priorityTone[assignment.priority]}>{assignment.priority}</Badge>
                        {done && <Badge tone="green">Done</Badge>}
                        {isOverdue && <Badge tone="red">Overdue</Badge>}
                      </div>
                      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                        <span className="font-medium text-slate-700">{assignment.subject}</span>
                        <span className={cn('inline-flex items-center gap-1', isOverdue && 'font-semibold text-red-600')}>
                          <CalendarDays className="h-3.5 w-3.5" />
                          {formatDate(assignment.dueDate)}
                        </span>
                        <span className={cn(isOverdue && 'font-medium text-red-600')}>
                          {done ? 'Completed' : relativeDueLabel(assignment.dueDate)}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex shrink-0 gap-1 self-end sm:self-start">
                    <Button
                      variant={done ? 'secondary' : 'outline'}
                      size="sm"
                      onClick={() => data.toggleAssignmentStatus(assignment.id)}
                      className="sm:hidden"
                    >
                      {done ? 'Undo' : 'Mark done'}
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => openEdit(assignment)} aria-label="Edit assignment">
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => setDeleteTarget(assignment)}
                      aria-label="Delete assignment"
                      className="hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? 'Edit assignment' : 'Add assignment'}
        description="Fields: Subject, Title, Due Date and Priority."
        footer={
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button variant="secondary" onClick={() => setFormOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="assignment-form">
              {editing ? 'Save changes' : 'Add assignment'}
            </Button>
          </div>
        }
      >
        <form id="assignment-form" onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
          <Field label="Subject" required>
            <Input
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
              placeholder="e.g. Operating Systems"
              required
              autoFocus
            />
          </Field>
          <Field label="Title" required>
            <Input
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Lab report 2"
              required
            />
          </Field>
          <Field label="Due Date" required>
            <Input
              type="date"
              value={form.dueDate}
              onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
              required
            />
          </Field>
          <Field label="Priority" required>
            <Select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value as Priority })}>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </Select>
          </Field>
        </form>
      </Modal>

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete assignment?"
        message={`“${deleteTarget?.title ?? ''}” will be permanently removed.`}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) data.deleteAssignment(deleteTarget.id);
        }}
      />
    </div>
  );
}
