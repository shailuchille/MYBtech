import type { ReactNode } from 'react';
import { BookOpen, CalendarDays, CheckCircle2, Circle, ClipboardList, Clock } from 'lucide-react';
import type { AppData } from '../../hooks/useAppData';
import { daysUntil, formatDate, todayISO } from '../../lib/utils';
import type { PageKey } from '../../types';
import { Badge } from '../ui/Badge';
import { Card } from '../ui/Card';
import { EmptyState } from '../ui/EmptyState';
import { ProgressBar } from '../ui/ProgressBar';

interface DashboardProps {
  data: AppData;
  onNavigate: (page: PageKey) => void;
}

function Stat({ label, value, sub, icon }: { label: string; value: string | number; sub: string; icon: ReactNode }) {
  return (
    <Card className="p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm text-slate-500">{label}</p>
          <p className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">{value}</p>
          <p className="mt-1 text-xs text-slate-500">{sub}</p>
        </div>
        <div className="shrink-0 rounded-lg bg-indigo-50 p-2.5 text-indigo-600">{icon}</div>
      </div>
    </Card>
  );
}

export function Dashboard({ data, onNavigate }: DashboardProps) {
  const { assignments, exams, subjects, studyPlan } = data;
  const today = todayISO();

  const upcomingExams = exams
    .filter((e) => e.date >= today)
    .sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`));
  const nextExam = upcomingExams[0];
  const nextExamDays = nextExam ? daysUntil(nextExam.date) : null;

  const totalTopics = subjects.reduce((n, s) => n + s.topics.length, 0);
  const doneTopics = subjects.reduce((n, s) => n + s.topics.filter((t) => t.status === 'done').length, 0);
  const syllabusProgress = totalTopics ? Math.round((doneTopics / totalTopics) * 100) : 0;

  const todayTasks = studyPlan
    .filter((s) => s.date === today)
    .sort((a, b) => a.time.localeCompare(b.time));

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">Dashboard</h2>
        <p className="mt-1 text-sm text-slate-500">
          Real-time overview from your saved data · {formatDate(today, { weekday: 'long', month: 'short', day: 'numeric' })}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <Stat
          label="Total assignments"
          value={assignments.length}
          sub={`${assignments.filter((a) => a.status !== 'completed').length} pending`}
          icon={<ClipboardList className="h-5 w-5" />}
        />
        <Stat
          label="Upcoming exams"
          value={upcomingExams.length}
          sub={nextExam ? `Next: ${formatDate(nextExam.date, { month: 'short', day: 'numeric' })}` : 'No upcoming exams'}
          icon={<CalendarDays className="h-5 w-5" />}
        />
        <Stat
          label="Syllabus progress"
          value={`${syllabusProgress}%`}
          sub={`${doneTopics}/${totalTopics} topics done`}
          icon={<BookOpen className="h-5 w-5" />}
        />
        <Stat
          label="Next exam countdown"
          value={nextExamDays === null ? '—' : nextExamDays === 0 ? 'Today' : `${nextExamDays}d`}
          sub={nextExam ? nextExam.examName : 'Add an exam to track'}
          icon={<Clock className="h-5 w-5" />}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-4 sm:px-5">
            <h3 className="text-sm font-semibold text-slate-900">Next exam countdown</h3>
            <button type="button" onClick={() => onNavigate('exams')} className="text-xs font-medium text-indigo-600 hover:text-indigo-700">
              View exams
            </button>
          </div>
          <div className="p-4 sm:p-5">
            {!nextExam ? (
              <EmptyState compact icon={CalendarDays} title="No upcoming exam" description="Add an exam in Exam Planner to see a countdown here." />
            ) : (
              <div className="rounded-xl bg-indigo-50 p-4 sm:p-5">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <p className="text-xs font-medium uppercase tracking-wide text-indigo-600">Next exam</p>
                    <p className="mt-1 truncate text-lg font-semibold text-slate-900">{nextExam.examName}</p>
                    <p className="text-sm text-slate-600">{nextExam.subject}</p>
                    <p className="mt-1 text-xs text-slate-500">
                      {formatDate(nextExam.date)}{nextExam.time ? ` · ${nextExam.time}` : ''}
                    </p>
                  </div>
                  <div className="shrink-0 text-center sm:text-right">
                    <div className="text-3xl font-bold text-indigo-700 sm:text-4xl">
                      {nextExamDays === 0 ? 'Today' : nextExamDays}
                    </div>
                    {nextExamDays !== 0 && <div className="text-xs font-medium text-indigo-600">days left</div>}
                  </div>
                </div>
              </div>
            )}
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-4 sm:px-5">
            <h3 className="text-sm font-semibold text-slate-900">Syllabus progress</h3>
            <button type="button" onClick={() => onNavigate('syllabus')} className="text-xs font-medium text-indigo-600 hover:text-indigo-700">
              View syllabus
            </button>
          </div>
          <div className="p-4 sm:p-5">
            {subjects.length === 0 ? (
              <EmptyState compact icon={BookOpen} title="No subjects tracked" description="Add subjects in Syllabus Tracker to see progress here." />
            ) : (
              <div className="space-y-4">
                <div>
                  <div className="mb-1.5 flex justify-between text-xs text-slate-500">
                    <span>Overall</span>
                    <span className="font-medium text-slate-700">{syllabusProgress}%</span>
                  </div>
                  <ProgressBar value={syllabusProgress} tone={syllabusProgress === 100 ? 'green' : 'indigo'} />
                </div>
                {subjects.slice(0, 4).map((subject) => {
                  const done = subject.topics.filter((t) => t.status === 'done').length;
                  const pct = subject.topics.length ? Math.round((done / subject.topics.length) * 100) : 0;
                  return (
                    <div key={subject.id}>
                      <div className="mb-1 flex justify-between gap-2 text-xs">
                        <span className="truncate text-slate-600">{subject.subject}</span>
                        <span className="shrink-0 text-slate-500">{done}/{subject.topics.length}</span>
                      </div>
                      <ProgressBar value={pct} tone={pct === 100 ? 'green' : 'indigo'} />
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </Card>

        <Card className="lg:col-span-2">
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-4 sm:px-5">
            <h3 className="text-sm font-semibold text-slate-900">Today's study tasks</h3>
            <button type="button" onClick={() => onNavigate('study')} className="text-xs font-medium text-indigo-600 hover:text-indigo-700">
              View planner
            </button>
          </div>
          {todayTasks.length === 0 ? (
            <div className="p-4 sm:p-5">
              <EmptyState compact icon={Clock} title="No study tasks for today" description="Generate or add tasks for today in Study Planner." />
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {todayTasks.map((task) => (
                <li key={task.id} className="flex items-center gap-3 px-4 py-3 sm:px-5">
                  <button
                    type="button"
                    onClick={() => data.toggleStudyTask(task.id)}
                    aria-label={task.done ? 'Mark incomplete' : 'Mark done'}
                    className="shrink-0"
                  >
                    {task.done ? (
                      <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                    ) : (
                      <Circle className="h-5 w-5 text-slate-300 hover:text-indigo-600" />
                    )}
                  </button>
                  <div className="min-w-0 flex-1">
                    <p className={`truncate text-sm font-medium ${task.done ? 'text-slate-400 line-through' : 'text-slate-900'}`}>
                      {task.subject} · {task.unit}
                    </p>
                    <p className="truncate text-xs text-slate-500">{task.time}</p>
                  </div>
                  <Badge tone={task.done ? 'green' : 'slate'} className="shrink-0">
                    {task.done ? 'Done' : 'Planned'}
                  </Badge>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
