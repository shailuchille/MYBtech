import {
  CalendarDays,
  ClipboardList,
  GraduationCap,
  LayoutDashboard,
  ListChecks,
  Menu,
  StickyNote,
  Timer,
  Trash2,
  X,
  type LucideIcon,
} from 'lucide-react';
import { cn } from '../lib/utils';
import type { PageKey } from '../types';
import { Button } from './ui/Button';

interface NavItem {
  key: PageKey;
  label: string;
  icon: LucideIcon;
  description: string;
}

export const NAV_ITEMS: NavItem[] = [
  { key: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, description: 'Your academic overview' },
  { key: 'assignments', label: 'Assignment Manager', icon: ClipboardList, description: 'Track every submission' },
  { key: 'exams', label: 'Exam Planner', icon: CalendarDays, description: 'Dates, countdowns and revision' },
  { key: 'syllabus', label: 'Syllabus Tracker', icon: ListChecks, description: 'Mark topics as you cover them' },
  { key: 'notes', label: 'Notes Manager', icon: StickyNote, description: 'Organise your study notes' },
  { key: 'study', label: 'Study Planner', icon: Timer, description: 'Schedule focused study sessions' },
];

interface SidebarProps {
  active: PageKey;
  open: boolean;
  onNavigate: (page: PageKey) => void;
  onClose: () => void;
  onClearAll: () => void;
}

export function Sidebar({ active, open, onNavigate, onClose, onClearAll }: SidebarProps) {
  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/40 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-slate-200 bg-white transition-transform duration-200 lg:translate-x-0',
          open ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div className="flex h-20 shrink-0 items-center justify-between border-b border-slate-200 px-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div>
              <p className="text-base font-bold leading-tight tracking-tight text-slate-900">MYBtech</p>
              <p className="text-xs text-slate-500">Academic Manager</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-5">
          <p className="mb-2 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">Workspace</p>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = active === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => onNavigate(item.key)}
                className={cn(
                  'flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-indigo-50 text-indigo-700'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900',
                )}
              >
                <Icon className={cn('h-5 w-5', isActive ? 'text-indigo-600' : 'text-slate-400')} />
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="shrink-0 border-t border-slate-200 px-5 py-4">
          <div className="mb-3 flex items-center gap-2 text-xs text-slate-500">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Saved locally on this device
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClearAll}
            className="w-full justify-start text-slate-500 hover:text-red-600"
          >
            <Trash2 className="h-4 w-4" />
            Clear all data
          </Button>
        </div>
      </aside>
    </>
  );
}

export function MobileMenuButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Open navigation"
      className="rounded-lg border border-slate-200 bg-white p-2 text-slate-600 lg:hidden"
    >
      <Menu className="h-5 w-5" />
    </button>
  );
}
