import { useState, useEffect, useCallback } from 'react';
import { supabase, isDemoMode, demoStorage } from '../lib/supabase';
import { Ticket, Feedback, TicketStatus } from '../types';
import {
  LogOut, RefreshCw, Search, ExternalLink, CheckCircle2,
  Clock, Loader2, XCircle, ChevronDown, MessageCircle,
  Star, AlertCircle, Send, Tag, BarChart3, Users, ShoppingBag
} from 'lucide-react';

const statusOptions: { value: TicketStatus; label: string }[] = [
  { value: 'open', label: 'Open' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'resolved', label: 'Resolved' },
  { value: 'closed', label: 'Closed' },
];

const statusColors: Record<TicketStatus, string> = {
  open: 'bg-blue-100 text-blue-700',
  in_progress: 'bg-yellow-100 text-yellow-700',
  resolved: 'bg-green-100 text-green-700',
  closed: 'bg-gray-100 text-gray-600',
};

const statusIcons: Record<TicketStatus, React.ReactNode> = {
  open: <Clock className="w-3.5 h-3.5" />,
  in_progress: <Loader2 className="w-3.5 h-3.5 animate-spin" />,
  resolved: <CheckCircle2 className="w-3.5 h-3.5" />,
  closed: <XCircle className="w-3.5 h-3.5" />,
};

interface AdminPanelProps {
  onLogout: () => void;
}

type Tab = 'tickets' | 'feedback';

export default function AdminPanel({ onLogout }: AdminPanelProps) {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [feedback, setFeedback] = useState<Feedback[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<Tab>('tickets');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<TicketStatus | 'all'>('all');
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [reply, setReply] = useState('');
  const [discount, setDiscount] = useState('');
  const [replyStatus, setReplyStatus] = useState<TicketStatus>('in_progress');
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState('');

  const fetchTickets = useCallback(async () => {
    try {
      if (isDemoMode) {
        const tickets = demoStorage.getTickets().sort((a: any, b: any) => 
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        );
        setTickets(tickets as Ticket[]);
        return;
      }

      const { data, error } = await supabase.from('tickets').select('*').order('created_at', { ascending: false });
      if (error) {
        console.error('Error fetching tickets:', error);
        return;
      }
      if (data) setTickets(data as Ticket[]);
    } catch (err) {
      console.error('Unexpected error fetching tickets:', err);
    }
  }, []);

  const fetchFeedback = useCallback(async () => {
    try {
      if (isDemoMode) {
        const feedback = demoStorage.getFeedback().sort((a: any, b: any) => 
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        );
        setFeedback(feedback as Feedback[]);
        return;
      }

      const { data, error } = await supabase.from('feedback').select('*').order('created_at', { ascending: false });
      if (error) {
        console.error('Error fetching feedback:', error);
        return;
      }
      if (data) setFeedback(data as Feedback[]);
    } catch (err) {
      console.error('Unexpected error fetching feedback:', err);
    }
  }, []);

  useEffect(() => {
    (async () => {
      setLoading(true);
      await Promise.all([fetchTickets(), fetchFeedback()]);
      setLoading(false);
    })();
  }, [fetchTickets, fetchFeedback]);

  const refresh = async () => {
    setLoading(true);
    await Promise.all([fetchTickets(), fetchFeedback()]);
    setLoading(false);
  };

  const openTicket = (t: Ticket) => {
    setSelectedTicket(t);
    setReply(t.admin_reply || '');
    setDiscount(t.discount_amount || '');
    setReplyStatus(t.status);
    setSaveMsg('');
  };

  const saveReply = async () => {
    if (!selectedTicket) return;
    setSaving(true);
    setSaveMsg('');

    try {
      let updatedTicket: Ticket;

      if (isDemoMode) {
        // Demo mode: update localStorage
        const updated = demoStorage.updateTicket(selectedTicket.id, {
          admin_reply: reply.trim() || null,
          discount_amount: discount.trim() || null,
          status: replyStatus,
        });
        if (!updated) {
          setSaving(false);
          setSaveMsg('Update failed - ticket not found.');
          return;
        }
        updatedTicket = updated as Ticket;
      } else {
        // Production mode: update Supabase
        const { data, error } = await supabase
          .from('tickets')
          .update({
            admin_reply: reply.trim() || null,
            discount_amount: discount.trim() || null,
            status: replyStatus,
          })
          .eq('id', selectedTicket.id)
          .select()
          .single();
        
        if (error) { 
          setSaving(false);
          console.error('Ticket update error:', error);
          setSaveMsg(`Failed to save: ${error.message || 'Try again.'}`); 
          return; 
        }
        if (!data) {
          setSaving(false);
          console.error('No data returned from ticket update');
          setSaveMsg('Update failed - no confirmation received.');
          return;
        }
        updatedTicket = data as Ticket;
      }

      setSaving(false);
      setSaveMsg('✓ Saved successfully!');
      setSelectedTicket(updatedTicket);
      setTickets(ts => ts.map(t => t.id === selectedTicket.id ? updatedTicket : t));
      setTimeout(() => setSaveMsg(''), 3000);
    } catch (err) {
      setSaving(false);
      console.error('Unexpected error:', err);
      setSaveMsg('An unexpected error occurred.');
    }
  };

  const filteredTickets = tickets.filter(t => {
    const q = searchQuery.toLowerCase();
    const matchQ = !q || t.ticket_number.toLowerCase().includes(q) || t.name.toLowerCase().includes(q) || t.mobile_number.includes(q);
    const matchS = filterStatus === 'all' || t.status === filterStatus;
    return matchQ && matchS;
  });

  const stats = {
    total: tickets.length,
    open: tickets.filter(t => t.status === 'open').length,
    inProgress: tickets.filter(t => t.status === 'in_progress').length,
    resolved: tickets.filter(t => t.status === 'resolved').length,
  };

  const avgRating = feedback.length
    ? (feedback.reduce((acc, f) => acc + f.rating, 0) / feedback.length).toFixed(1)
    : '—';

  const logout = () => {
    sessionStorage.removeItem('admin_authed');
    onLogout();
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Sidebar + Main layout */}
      <div className="flex h-screen overflow-hidden">
        {/* Sidebar */}
        <aside className="w-64 bg-gray-900 flex flex-col flex-shrink-0">
          <div className="px-6 py-5 border-b border-gray-700">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <Tag className="w-4 h-4 text-white" />
              </div>
              <div>
                <div className="text-white font-bold text-sm">DealTicket</div>
                <div className="text-gray-400 text-xs">Admin Panel</div>
              </div>
            </div>
          </div>

          <nav className="flex-1 px-3 py-4 space-y-1">
            <button
              onClick={() => setTab('tickets')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                tab === 'tickets' ? 'bg-blue-600 text-white' : 'text-gray-400 hover:text-white hover:bg-gray-800'
              }`}
            >
              <ShoppingBag className="w-4 h-4" />
              Tickets
              <span className={`ml-auto text-xs px-2 py-0.5 rounded-full ${tab === 'tickets' ? 'bg-white/20' : 'bg-gray-700'}`}>
                {tickets.length}
              </span>
            </button>
            <button
              onClick={() => setTab('feedback')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                tab === 'feedback' ? 'bg-blue-600 text-white' : 'text-gray-400 hover:text-white hover:bg-gray-800'
              }`}
            >
              <MessageCircle className="w-4 h-4" />
              Feedback
              <span className={`ml-auto text-xs px-2 py-0.5 rounded-full ${tab === 'feedback' ? 'bg-white/20' : 'bg-gray-700'}`}>
                {feedback.length}
              </span>
            </button>
          </nav>

          <div className="px-3 pb-4">
            <button
              onClick={logout}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-400 hover:text-white hover:bg-gray-800 transition-all"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </button>
          </div>
        </aside>

        {/* Main */}
        <main className="flex-1 overflow-y-auto">
          {/* Top bar */}
          <div className="bg-white border-b border-gray-100 px-8 py-4 flex items-center justify-between sticky top-0 z-10">
            <h1 className="font-bold text-gray-900 text-lg">
              {tab === 'tickets' ? 'Support Tickets' : 'Customer Feedback'}
            </h1>
            <button
              onClick={refresh}
              className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 border border-gray-200 hover:bg-gray-50 px-3 py-2 rounded-lg transition-all"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>

          <div className="p-8">
            {/* Stats */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              {[
                { label: 'Total Tickets', value: stats.total, icon: <BarChart3 className="w-5 h-5" />, color: 'bg-blue-50 text-blue-600' },
                { label: 'Open', value: stats.open, icon: <Clock className="w-5 h-5" />, color: 'bg-yellow-50 text-yellow-600' },
                { label: 'In Progress', value: stats.inProgress, icon: <Loader2 className="w-5 h-5" />, color: 'bg-orange-50 text-orange-600' },
                { label: 'Resolved', value: stats.resolved, icon: <CheckCircle2 className="w-5 h-5" />, color: 'bg-green-50 text-green-600' },
              ].map(s => (
                <div key={s.label} className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm">
                  <div className={`inline-flex p-2 rounded-lg mb-3 ${s.color}`}>{s.icon}</div>
                  <div className="text-2xl font-bold text-gray-900">{s.value}</div>
                  <div className="text-xs text-gray-500 mt-1">{s.label}</div>
                </div>
              ))}
            </div>

            {tab === 'tickets' && (
              <div className="flex flex-col lg:flex-row gap-6">
                {/* Ticket list */}
                <div className="lg:w-96 flex-shrink-0">
                  <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
                    <div className="p-4 border-b border-gray-100 space-y-3">
                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                          type="text"
                          value={searchQuery}
                          onChange={e => setSearchQuery(e.target.value)}
                          placeholder="Search tickets..."
                          className="w-full pl-9 pr-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-200 text-sm"
                        />
                      </div>
                      <div className="relative">
                        <select
                          value={filterStatus}
                          onChange={e => setFilterStatus(e.target.value as TicketStatus | 'all')}
                          className="w-full appearance-none pl-3 pr-8 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-200 text-sm bg-white"
                        >
                          <option value="all">All Statuses</option>
                          {statusOptions.map(s => (
                            <option key={s.value} value={s.value}>{s.label}</option>
                          ))}
                        </select>
                        <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                      </div>
                    </div>

                    <div className="max-h-[calc(100vh-20rem)] overflow-y-auto divide-y divide-gray-50">
                      {loading ? (
                        <div className="flex items-center justify-center py-12">
                          <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
                        </div>
                      ) : filteredTickets.length === 0 ? (
                        <div className="text-center py-12 text-gray-400 text-sm">No tickets found</div>
                      ) : (
                        filteredTickets.map(t => (
                          <button
                            key={t.id}
                            onClick={() => openTicket(t)}
                            className={`w-full text-left px-4 py-4 hover:bg-gray-50 transition-colors ${
                              selectedTicket?.id === t.id ? 'bg-blue-50 border-l-2 border-blue-500' : ''
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2 mb-2">
                              <span className="font-mono text-xs font-bold text-gray-900">{t.ticket_number}</span>
                              <span className={`flex items-center gap-1 text-xs px-2 py-0.5 rounded-full font-medium ${statusColors[t.status]}`}>
                                {statusIcons[t.status]}
                                {t.status.replace('_', ' ')}
                              </span>
                            </div>
                            <div className="text-sm font-medium text-gray-800">{t.name}</div>
                            <div className="text-xs text-gray-400 mt-0.5 flex items-center justify-between">
                              <span>{t.mobile_number}</span>
                              <span className={`px-1.5 py-0.5 rounded text-xs ${
                                t.platform === 'flipkart' ? 'bg-yellow-100 text-yellow-700' : t.platform === 'amazon' ? 'bg-orange-100 text-orange-700' : 'bg-gray-100 text-gray-600'
                              }`}>{t.platform}</span>
                            </div>
                            <div className="text-xs text-gray-300 mt-1">
                              {new Date(t.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                            </div>
                          </button>
                        ))
                      )}
                    </div>
                  </div>
                </div>

                {/* Ticket detail */}
                <div className="flex-1">
                  {!selectedTicket ? (
                    <div className="bg-white rounded-xl border border-gray-100 shadow-sm h-80 flex flex-col items-center justify-center text-gray-400">
                      <ShoppingBag className="w-12 h-12 mb-3 opacity-30" />
                      <p className="text-sm">Select a ticket to view details</p>
                    </div>
                  ) : (
                    <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
                      <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between">
                        <div>
                          <div className="font-mono font-bold text-lg text-gray-900">{selectedTicket.ticket_number}</div>
                          <div className="text-xs text-gray-400 mt-0.5">
                            Submitted {new Date(selectedTicket.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                          </div>
                        </div>
                        <span className={`flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-full font-medium ${statusColors[selectedTicket.status]}`}>
                          {statusIcons[selectedTicket.status]}
                          {selectedTicket.status.replace('_', ' ')}
                        </span>
                      </div>

                      <div className="p-6 space-y-6">
                        {/* Customer info */}
                        <div>
                          <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-3">Customer Information</h3>
                          <div className="grid grid-cols-2 gap-4">
                            {[
                              ['Full Name', selectedTicket.name],
                              ['Mobile', selectedTicket.mobile_number],
                              ['WhatsApp', selectedTicket.whatsapp_number],
                              ['Platform', selectedTicket.platform],
                            ].map(([k, v]) => (
                              <div key={k} className="bg-gray-50 rounded-lg px-4 py-3">
                                <div className="text-xs text-gray-400 mb-1">{k}</div>
                                <div className="text-sm font-medium text-gray-900 capitalize">{v}</div>
                              </div>
                            ))}
                          </div>
                          <div className="bg-gray-50 rounded-lg px-4 py-3 mt-3">
                            <div className="text-xs text-gray-400 mb-1">Address</div>
                            <div className="text-sm font-medium text-gray-900">{selectedTicket.address}</div>
                          </div>
                        </div>

                        {/* Product link */}
                        <div>
                          <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-3">Product</h3>
                          <a
                            href={selectedTicket.product_link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-2 bg-blue-50 border border-blue-200 text-blue-700 px-4 py-3 rounded-lg text-sm hover:bg-blue-100 transition-colors break-all"
                          >
                            <ExternalLink className="w-4 h-4 flex-shrink-0" />
                            <span className="truncate">{selectedTicket.product_link}</span>
                          </a>
                        </div>

                        {/* Admin reply form */}
                        <div>
                          <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-3">Admin Response</h3>
                          <div className="space-y-3">
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1.5">Reply to Customer</label>
                              <textarea
                                value={reply}
                                onChange={e => setReply(e.target.value)}
                                placeholder="Type your response with discount details, coupon codes, or instructions..."
                                rows={4}
                                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-200 text-sm resize-none transition-all"
                              />
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                              <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">Discount Amount</label>
                                <input
                                  type="text"
                                  value={discount}
                                  onChange={e => setDiscount(e.target.value)}
                                  placeholder="e.g. ₹500 off, 20% off"
                                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-200 text-sm transition-all"
                                />
                              </div>
                              <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">Update Status</label>
                                <div className="relative">
                                  <select
                                    value={replyStatus}
                                    onChange={e => setReplyStatus(e.target.value as TicketStatus)}
                                    className="w-full appearance-none pl-3 pr-8 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-200 text-sm bg-white"
                                  >
                                    {statusOptions.map(s => (
                                      <option key={s.value} value={s.value}>{s.label}</option>
                                    ))}
                                  </select>
                                  <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                                </div>
                              </div>
                            </div>

                            {saveMsg && (
                              <div className={`flex items-center gap-2 text-sm px-3 py-2 rounded-lg ${
                                saveMsg.includes('Failed')
                                  ? 'bg-red-50 text-red-700 border border-red-200'
                                  : 'bg-green-50 text-green-700 border border-green-200'
                              }`}>
                                {saveMsg.includes('Failed') ? <AlertCircle className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
                                {saveMsg}
                              </div>
                            )}

                            <button
                              onClick={saveReply}
                              disabled={saving}
                              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-semibold px-6 py-3 rounded-xl transition-all text-sm"
                            >
                              {saving
                                ? <Loader2 className="w-4 h-4 animate-spin" />
                                : <Send className="w-4 h-4" />}
                              {saving ? 'Saving...' : 'Save Response'}
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {tab === 'feedback' && (
              <div>
                <div className="flex items-center gap-4 mb-6">
                  <div className="bg-white rounded-xl border border-gray-100 shadow-sm px-6 py-4 flex items-center gap-4">
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map(s => (
                        <Star key={s} className={`w-5 h-5 ${s <= Math.round(Number(avgRating)) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-200'}`} />
                      ))}
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-gray-900">{avgRating}</div>
                      <div className="text-xs text-gray-400">{feedback.length} reviews</div>
                    </div>
                  </div>
                  <div className="bg-white rounded-xl border border-gray-100 shadow-sm px-6 py-4 flex items-center gap-3">
                    <Users className="w-5 h-5 text-blue-600" />
                    <div>
                      <div className="text-2xl font-bold text-gray-900">{feedback.length}</div>
                      <div className="text-xs text-gray-400">Total responses</div>
                    </div>
                  </div>
                </div>

                {loading ? (
                  <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 animate-spin text-gray-400" /></div>
                ) : feedback.length === 0 ? (
                  <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-12 text-center text-gray-400">
                    <MessageCircle className="w-12 h-12 mx-auto mb-3 opacity-30" />
                    <p className="text-sm">No feedback yet</p>
                  </div>
                ) : (
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {feedback.map(f => (
                      <div key={f.id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
                        <div className="flex items-center justify-between mb-3">
                          <div className="font-semibold text-gray-900 text-sm">{f.customer_name}</div>
                          <div className="flex items-center gap-0.5">
                            {[1, 2, 3, 4, 5].map(s => (
                              <Star key={s} className={`w-3.5 h-3.5 ${s <= f.rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-200'}`} />
                            ))}
                          </div>
                        </div>
                        <p className="text-sm text-gray-600 leading-relaxed mb-3">"{f.message}"</p>
                        <div className="text-xs text-gray-300">
                          {new Date(f.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
