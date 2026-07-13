import Sidebar from './Sidebar.jsx';
import Topbar from './Topbar.jsx';

export default function AppShell({ session, activePage, onNavigate, onLogout, children }) {
  return (
    <div className="app-shell">
      <Sidebar session={session} activePage={activePage} onNavigate={onNavigate} onLogout={onLogout} />
      <main className="main-area">
        <Topbar activePage={activePage} session={session} />
        <section className="page-content">{children}</section>
      </main>
    </div>
  );
}
