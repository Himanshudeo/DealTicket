import { useState } from 'react';
import { Ticket, Page } from './types';
import Header from './components/Header';
import Footer from './components/Footer';
import TicketForm from './components/TicketForm';
import TicketSuccess from './components/TicketSuccess';
import TrackTicket from './components/TrackTicket';
import AdminLogin from './components/AdminLogin';
import AdminPanel from './components/AdminPanel';

export default function App() {
  const [page, setPage] = useState<Page>('home');
  const [submittedTicket, setSubmittedTicket] = useState<Ticket | null>(null);
  const [adminAuthed, setAdminAuthed] = useState(
    () => sessionStorage.getItem('admin_authed') === '1'
  );

  const navigate = (p: string) => {
    if (p === 'admin') {
      if (adminAuthed) { setPage('admin'); } else { setPage('admin-login'); }
    } else {
      setPage(p as Page);
    }
  };

  const handleTicketSuccess = (ticket: Ticket) => {
    setSubmittedTicket(ticket);
    setPage('ticket-success');
  };

  const handleAdminLogin = () => {
    setAdminAuthed(true);
    setPage('admin');
  };

  const handleAdminLogout = () => {
    setAdminAuthed(false);
    setPage('home');
  };

  if (page === 'admin') {
    return <AdminPanel onLogout={handleAdminLogout} />;
  }

  if (page === 'admin-login') {
    return <AdminLogin onLogin={handleAdminLogin} />;
  }

  return (
    <div className="flex flex-col min-h-screen">
      <Header currentPage={page} onNavigate={navigate} />
      <div className="flex-1">
        {page === 'home' && <TicketForm onSuccess={handleTicketSuccess} />}
        {page === 'ticket-success' && submittedTicket && (
          <TicketSuccess ticket={submittedTicket} onNavigate={navigate} />
        )}
        {page === 'track-ticket' && <TrackTicket />}
      </div>
      <Footer />
    </div>
  );
}
