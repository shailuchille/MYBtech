import { useEffect, useState } from 'react';
import { Layout } from './components/Layout';
import { Assignments } from './components/modules/Assignments';
import { Dashboard } from './components/modules/Dashboard';
import { Exams } from './components/modules/Exams';
import { Notes } from './components/modules/Notes';
import { StudyPlanner } from './components/modules/StudyPlanner';
import { Syllabus } from './components/modules/Syllabus';
import { ConfirmDialog } from './components/ui/ConfirmDialog';
import { useAppData } from './hooks/useAppData';
import type { PageKey } from './types';

function App() {
  const [page, setPage] = useState<PageKey>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const data = useAppData();

  useEffect(() => {
    if (!sidebarOpen) return;
    const onResize = () => {
      if (window.innerWidth >= 1024) setSidebarOpen(false);
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [sidebarOpen]);

  const handleNavigate = (nextPage: PageKey) => {
    setPage(nextPage);
    setSidebarOpen(false);
  };

  const renderPage = () => {
    switch (page) {
      case 'dashboard':
        return <Dashboard data={data} onNavigate={setPage} />;
      case 'assignments':
        return <Assignments data={data} />;
      case 'exams':
        return <Exams data={data} />;
      case 'syllabus':
        return <Syllabus data={data} />;
      case 'notes':
        return <Notes data={data} />;
      case 'study':
        return <StudyPlanner data={data} />;
      default:
        return <Dashboard data={data} onNavigate={setPage} />;
    }
  };

  return (
    <>
      <Layout
        page={page}
        sidebarOpen={sidebarOpen}
        onNavigate={handleNavigate}
        onOpenSidebar={() => setSidebarOpen(true)}
        onCloseSidebar={() => setSidebarOpen(false)}
        onClearAll={() => setConfirmClearOpen(true)}
      >
        {renderPage()}
      </Layout>
      <ConfirmDialog
        open={confirmClearOpen}
        title="Clear all saved data?"
        message="This will remove all assignments, exams, syllabus topics, notes and study plan tasks stored in this browser."
        confirmLabel="Clear data"
        onClose={() => setConfirmClearOpen(false)}
        onConfirm={() => data.resetAll()}
      />
    </>
  );
}

export default App;
