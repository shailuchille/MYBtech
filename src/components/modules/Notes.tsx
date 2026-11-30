import { useMemo, useState, type FormEvent } from 'react';
import { FileText, Pencil, Plus, Search, StickyNote, Trash2 } from 'lucide-react';
import type { AppData } from '../../hooks/useAppData';
import { formatDate } from '../../lib/utils';
import type { Note, NoteInput } from '../../types';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { ConfirmDialog } from '../ui/ConfirmDialog';
import { EmptyState } from '../ui/EmptyState';
import { Field, Input, Textarea } from '../ui/Field';
import { Modal } from '../ui/Modal';
import { PageHeader } from '../ui/PageHeader';

interface FormState {
  subject: string;
  title: string;
  content: string;
}

const emptyForm: FormState = { subject: '', title: '', content: '' };

export function Notes({ data }: { data: AppData }) {
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Note | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [deleteTarget, setDeleteTarget] = useState<Note | null>(null);
  const [search, setSearch] = useState('');
  const [detail, setDetail] = useState<Note | null>(null);

  const visible = useMemo(() => {
    const term = search.trim().toLowerCase();
    return data.notes
      .filter((note) => {
        if (!term) return true;
        return `${note.subject} ${note.title} ${note.content}`.toLowerCase().includes(term);
      })
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }, [data.notes, search]);

  function openCreate() {
    setEditing(null);
    setForm(emptyForm);
    setFormOpen(true);
  }

  function openEdit(note: Note) {
    setEditing(note);
    setForm({ subject: note.subject, title: note.title, content: note.content });
    setDetail(null);
    setFormOpen(true);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const payload: NoteInput = {
      subject: form.subject.trim(),
      title: form.title.trim(),
      content: form.content.trim(),
    };
    if (!payload.subject || !payload.title) return;
    if (editing) data.updateNote(editing.id, payload);
    else data.addNote(payload);
    setFormOpen(false);
  }

  const detailNote = detail ? data.notes.find((n) => n.id === detail.id) ?? detail : null;

  return (
    <div>
      <PageHeader
        title="Notes Manager"
        description="Add, edit, delete and search notes. Saved in localStorage (mybtech_notes)."
        action={
          <Button onClick={openCreate} className="w-full sm:w-auto">
            <Plus className="h-4 w-4" /> Add note
          </Button>
        }
      />

      <Card className="mb-5 p-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by subject, title or content"
            className="pl-9"
            aria-label="Search notes"
          />
        </div>
      </Card>

      {visible.length === 0 ? (
        <EmptyState
          icon={StickyNote}
          title={data.notes.length === 0 ? 'No notes yet' : 'No matching notes'}
          description={data.notes.length === 0 ? 'Create a note to save subject content for quick revision.' : 'Try a different search.'}
          action={data.notes.length === 0 ? <Button onClick={openCreate}>Add note</Button> : undefined}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {visible.map((note) => (
            <Card key={note.id} className="flex flex-col p-4 sm:p-5">
              <button type="button" onClick={() => setDetail(note)} className="min-w-0 flex-1 text-left">
                <p className="text-xs font-medium uppercase tracking-wide text-indigo-600">{note.subject}</p>
                <h3 className="mt-1 truncate text-sm font-semibold text-slate-900 hover:text-indigo-700">{note.title}</h3>
                <p className="mt-2 line-clamp-4 whitespace-pre-wrap text-sm text-slate-600">
                  {note.content || 'No content'}
                </p>
              </button>
              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                <span className="text-xs text-slate-400">{formatDate(note.updatedAt.slice(0, 10))}</span>
                <div className="flex gap-0.5">
                  <Button variant="ghost" size="icon" onClick={() => openEdit(note)} aria-label="Edit note">
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setDeleteTarget(note)}
                    aria-label="Delete note"
                    className="hover:text-red-600"
                  >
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
        title={editing ? 'Edit note' : 'Add note'}
        description="Save subject notes for quick access."
        footer={
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button variant="secondary" onClick={() => setFormOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="note-form">
              {editing ? 'Save changes' : 'Add note'}
            </Button>
          </div>
        }
      >
        <form id="note-form" onSubmit={handleSubmit} className="grid gap-4">
          <Field label="Subject" required>
            <Input value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} required autoFocus />
          </Field>
          <Field label="Title" required>
            <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
          </Field>
          <Field label="Content">
            <Textarea value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} rows={8} />
          </Field>
        </form>
      </Modal>

      <Modal
        open={detailNote !== null}
        onClose={() => setDetail(null)}
        title={detailNote?.title ?? ''}
        description={detailNote ? `${detailNote.subject} · Updated ${formatDate(detailNote.updatedAt.slice(0, 10))}` : undefined}
        footer={
          detailNote && (
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button variant="outline" onClick={() => openEdit(detailNote)}>
                <Pencil className="h-4 w-4" /> Edit
              </Button>
              <Button variant="danger" onClick={() => setDeleteTarget(detailNote)}>
                <Trash2 className="h-4 w-4" /> Delete
              </Button>
            </div>
          )
        }
      >
        {detailNote && (
          <div className="flex gap-3 rounded-lg bg-slate-50 p-4">
            <FileText className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
            <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-700">
              {detailNote.content || 'This note is empty.'}
            </p>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete note?"
        message={`“${deleteTarget?.title ?? ''}” will be permanently removed.`}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            data.deleteNote(deleteTarget.id);
            setDetail(null);
          }
        }}
      />
    </div>
  );
}
