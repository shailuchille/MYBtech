import { useMemo, useState, type FormEvent } from 'react';
import { BookOpen, Check, Plus, Trash2 } from 'lucide-react';
import type { AppData } from '../../hooks/useAppData';
import { cn } from '../../lib/utils';
import type { SyllabusSubject, TopicStatus } from '../../types';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { ConfirmDialog } from '../ui/ConfirmDialog';
import { EmptyState } from '../ui/EmptyState';
import { Field, Input, Select } from '../ui/Field';
import { Modal } from '../ui/Modal';
import { PageHeader } from '../ui/PageHeader';
import { ProgressBar } from '../ui/ProgressBar';

const STATUS_LABELS: Record<TopicStatus, string> = {
  'not-started': 'Not Started',
  'in-progress': 'In Progress',
  done: 'Done',
};

function statusTone(status: TopicStatus) {
  if (status === 'done') return 'green' as const;
  if (status === 'in-progress') return 'amber' as const;
  return 'slate' as const;
}

export function Syllabus({ data }: { data: AppData }) {
  const [subjectOpen, setSubjectOpen] = useState(false);
  const [subjectName, setSubjectName] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<SyllabusSubject | null>(null);
  const [topicDrafts, setTopicDrafts] = useState<Record<string, string>>({});

  const subjects = useMemo(() => data.subjects, [data.subjects]);

  function addSubject(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = subjectName.trim();
    if (!name) return;
    data.addSubject({ subject: name, topics: [] });
    setSubjectName('');
    setSubjectOpen(false);
  }

  function addTopic(subjectId: string) {
    const title = (topicDrafts[subjectId] ?? '').trim();
    if (!title) return;
    data.addSyllabusTopic(subjectId, title, 'not-started');
    setTopicDrafts((prev) => ({ ...prev, [subjectId]: '' }));
  }

  return (
    <div>
      <PageHeader
        title="Syllabus Tracker"
        description="Add topics per subject, update status, and track progress. Saved in localStorage (mybtech_syllabus)."
        action={
          <Button onClick={() => setSubjectOpen(true)} className="w-full sm:w-auto">
            <Plus className="h-4 w-4" /> Add subject
          </Button>
        }
      />

      {subjects.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No subjects yet"
          description="Add a subject, then add topics and mark them Not Started, In Progress, or Done."
          action={<Button onClick={() => setSubjectOpen(true)}>Add subject</Button>}
        />
      ) : (
        <div className="space-y-5">
          {subjects.map((subject) => {
            const done = subject.topics.filter((t) => t.status === 'done').length;
            const percent = subject.topics.length ? Math.round((done / subject.topics.length) * 100) : 0;
            return (
              <Card key={subject.id} className="p-4 sm:p-5">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-semibold text-slate-900">{subject.subject}</h3>
                      <Badge tone={percent === 100 && subject.topics.length > 0 ? 'green' : 'indigo'}>
                        {percent}% complete
                      </Badge>
                    </div>
                    <p className="mt-1 text-xs text-slate-500">
                      {done} of {subject.topics.length} topics done
                    </p>
                    <div className="mt-3">
                      <ProgressBar value={percent} tone={percent === 100 ? 'green' : 'indigo'} />
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setDeleteTarget(subject)}
                    className="self-end text-slate-500 hover:text-red-600 sm:self-start"
                  >
                    <Trash2 className="h-4 w-4" /> Delete
                  </Button>
                </div>

                <div className="mt-4 space-y-2">
                  {subject.topics.length === 0 && (
                    <p className="rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-500">No topics added yet.</p>
                  )}
                  {subject.topics.map((topic) => (
                    <div
                      key={topic.id}
                      className="flex flex-col gap-2 rounded-lg border border-slate-100 p-3 sm:flex-row sm:items-center"
                    >
                      <label className="flex min-w-0 flex-1 items-center gap-3">
                        <input
                          type="checkbox"
                          checked={topic.status === 'done'}
                          onChange={(e) =>
                            data.setSyllabusTopicStatus(
                              subject.id,
                              topic.id,
                              e.target.checked ? 'done' : 'not-started',
                            )
                          }
                          className="h-4 w-4 rounded border-slate-300 text-indigo-600"
                          aria-label={`Mark ${topic.title} as done`}
                        />
                        <span
                          className={cn(
                            'min-w-0 flex-1 text-sm',
                            topic.status === 'done' ? 'text-slate-400 line-through' : 'text-slate-800',
                          )}
                        >
                          {topic.title}
                        </span>
                      </label>
                      <div className="flex items-center gap-2 sm:shrink-0">
                        <Select
                          value={topic.status}
                          onChange={(e) => data.setSyllabusTopicStatus(subject.id, topic.id, e.target.value as TopicStatus)}
                          className="h-9 py-1 text-xs sm:w-36"
                          aria-label={`Status for ${topic.title}`}
                        >
                          <option value="not-started">Not Started</option>
                          <option value="in-progress">In Progress</option>
                          <option value="done">Done</option>
                        </Select>
                        <Badge tone={statusTone(topic.status)} className="hidden sm:inline-flex">
                          {topic.status === 'done' ? <Check className="h-3 w-3" /> : null}
                          {STATUS_LABELS[topic.status]}
                        </Badge>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => data.deleteSyllabusTopic(subject.id, topic.id)}
                          aria-label="Delete topic"
                          className="hover:text-red-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>

                <form
                  className="mt-4 flex flex-col gap-2 sm:flex-row"
                  onSubmit={(e) => {
                    e.preventDefault();
                    addTopic(subject.id);
                  }}
                >
                  <Input
                    value={topicDrafts[subject.id] ?? ''}
                    onChange={(e) => setTopicDrafts((prev) => ({ ...prev, [subject.id]: e.target.value }))}
                    placeholder="Add a topic..."
                    aria-label={`New topic for ${subject.subject}`}
                  />
                  <Button type="submit" className="sm:shrink-0">
                    <Plus className="h-4 w-4" /> Add topic
                  </Button>
                </form>
              </Card>
            );
          })}
        </div>
      )}

      <Modal
        open={subjectOpen}
        onClose={() => setSubjectOpen(false)}
        title="Add subject"
        description="Create a subject to start tracking syllabus topics."
        footer={
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button variant="secondary" onClick={() => setSubjectOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="subject-form">
              Add subject
            </Button>
          </div>
        }
      >
        <form id="subject-form" onSubmit={addSubject}>
          <Field label="Subject name" required>
            <Input value={subjectName} onChange={(e) => setSubjectName(e.target.value)} placeholder="e.g. Data Structures" required autoFocus />
          </Field>
        </form>
      </Modal>

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete subject?"
        message={`“${deleteTarget?.subject ?? ''}” and all its topics will be permanently removed.`}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) data.deleteSubject(deleteTarget.id);
        }}
      />
    </div>
  );
}
