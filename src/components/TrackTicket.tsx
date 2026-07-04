import { useState } from 'react';
import { supabase, isDemoMode, demoStorage } from '../lib/supabase';
import { Ticket } from '../types';
import {
  Search, Clock, CheckCircle2, AlertCircle, Loader2,
  ExternalLink, MessageCircle, Tag, ChevronDown, ChevronUp
} from 'lucide-react';
import FeedbackForm from './FeedbackForm';

const statusConfig = {
  open: { label: 'Open', color: 'bg-blue-100 text-blue-700', icon: <Clock className="w-4 h-4" /> },
  in_progress: { label: 'In Progress', color: 'bg-yellow-100 text-yellow-700', icon: <Loader2 className="w-4 h-4 animate-spin" /> },
  resolved: { label: 'Resolved', color: 'bg-green-100 text-green-700', icon: <CheckCircle2 className="w-4 h-4" /> },
  closed: { label: 'Closed', color: 'bg-gray-100 text-gray-700', icon: <CheckCircle2 className="w-4 h-4" /> },
};

export default function TrackTicket() {
  const [ticketNumber, setTicketNumber] = useState('');
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showFeedback, setShowFeedback] = useState(false);
  const [showDetails, setShowDetails] = useState(false);

  const search = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticketNumber.trim()) return;
    setLoading(true);
    setError('');
    setTicket(null);
    
    try {
      if (isDemoMode) {
        // Demo mode: search localStorage
        const tickets = demoStorage.getTickets();
        const found = tickets.find((t: any) => 
          t.ticket_number.toUpperCase() === ticketNumber.trim().toUpperCase()
        );
        setLoading(false);
        if (!found) {
          setError('No ticket found with this number. Please check and try again.');
          return;
        }
        setTicket(found as Ticket);
        return;
      }

      // Production mode: search Supabase
      const { data, error: err } = await supabase
        .from('tickets')
        .select('*')
        .eq('ticket_number', ticketNumber.trim().toUpperCase())
        .maybeSingle();
      setLoading(false);
      if (err) { 
        console.error('Ticket search error:', err);
        setError(`Error: ${err.message || 'Something went wrong. Try again.'}`);
        return; 
      }
      if (!data) { setError('No ticket found with this number. Please check and try again.'); return; }
      setTicket(data as Ticket);
    } catch (err) {
      setLoading(false);
      console.error('Unexpected error:', err);
      setError('An unexpected error occurred.');
    }
  };

  const cfg = ticket ? statusConfig[ticket.status] : null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-orange-50 py-10 px-3 sm:py-16 sm:px-4">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 bg-blue-100 text-blue-700 px-4 py-1.5 rounded-full text-sm font-medium mb-4">
            <Tag className="w-4 h-4" />
            Track Ticket Status
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-3">Find Your Ticket</h1>
          <p className="text-gray-500">Enter your ticket number to check the current status and admin response.</p>
        </div>

        <form onSubmit={search} className="flex flex-col sm:flex-row gap-3 mb-8">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              value={ticketNumber}
              onChange={e => setTicketNumber(e.target.value)}
              placeholder="e.g. TKT-2024-00001"
              className="w-full pl-10 pr-4 py-3.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-400 text-sm transition-all bg-white shadow-sm"
            />
          </div>
          <button
            type="submit"
            disabled={loading || !ticketNumber.trim()}
            className="w-full sm:w-auto px-6 py-3.5 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-medium rounded-xl transition-all text-sm shadow-sm"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Track'}
          </button>
        </form>

        {error && (
          <div className="flex items-center gap-3 bg-red-50 border border-red-200 text-red-700 px-4 py-4 rounded-xl mb-6">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <p className="text-sm">{error}</p>
          </div>
        )}

        {ticket && cfg && (
          <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
            <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-400 uppercase tracking-wide font-medium">Ticket</p>
                <p className="font-bold text-gray-900 text-xl font-mono mt-0.5">{ticket.ticket_number}</p>
              </div>
              <span className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium ${cfg.color}`}>
                {cfg.icon}
                {cfg.label}
              </span>
            </div>

            {/* Progress Timeline */}
            <div className="px-6 py-5 bg-gray-50 border-b border-gray-100">
              <div className="flex items-center justify-between relative">
                <div className="absolute top-4 left-4 right-4 h-0.5 bg-gray-200" />
                <div
                  className="absolute top-4 left-4 h-0.5 bg-blue-500 transition-all"
                  style={{
                    width: ticket.status === 'open' ? '0%'
                      : ticket.status === 'in_progress' ? '40%'
                      : '90%'
                  }}
                />
                {['Open', 'In Progress', 'Resolved'].map((step, i) => {
                  const active = (
                    (i === 0) ||
                    (i === 1 && ['in_progress', 'resolved', 'closed'].includes(ticket.status)) ||
                    (i === 2 && ['resolved', 'closed'].includes(ticket.status))
                  );
                  return (
                    <div key={step} className="relative flex flex-col items-center gap-2 z-10">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-all ${
                        active ? 'bg-blue-600 border-blue-600 text-white' : 'bg-white border-gray-300 text-gray-400'
                      }`}>
                        {i + 1}
                      </div>
                      <span className={`text-xs font-medium ${active ? 'text-blue-700' : 'text-gray-400'}`}>{step}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Admin reply */}
            {ticket.admin_reply && (
              <div className="px-6 py-5 border-b border-gray-100">
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                    <MessageCircle className="w-5 h-5 text-blue-600" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-gray-900 mb-1">Admin Response</p>
                    <p className="text-sm text-gray-600 leading-relaxed">{ticket.admin_reply}</p>
                    {ticket.discount_amount && (
                      <div className="mt-3 inline-flex items-center gap-2 bg-green-50 border border-green-200 text-green-700 px-3 py-1.5 rounded-lg text-sm font-medium">
                        <CheckCircle2 className="w-4 h-4" />
                        Discount: {ticket.discount_amount}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Ticket details toggle */}
            <div className="px-6 py-3 border-b border-gray-100">
              <button
                onClick={() => setShowDetails(!showDetails)}
                className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 transition-colors"
              >
                {showDetails ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                {showDetails ? 'Hide' : 'Show'} ticket details
              </button>
              {showDetails && (
                <div className="mt-3 space-y-2">
                  {[
                    ['Name', ticket.name],
                    ['Mobile', ticket.mobile_number],
                    ['WhatsApp', ticket.whatsapp_number],
                    ['Submitted', new Date(ticket.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })],
                  ].map(([label, val]) => (
                    <div key={label} className="flex justify-between text-sm py-1">
                      <span className="text-gray-400">{label}</span>
                      <span className="text-gray-800 font-medium">{val}</span>
                    </div>
                  ))}
                  <div className="flex justify-between text-sm py-1 items-center">
                    <span className="text-gray-400">Product</span>
                    <a
                      href={ticket.product_link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:text-blue-800 flex items-center gap-1 text-xs"
                    >
                      View <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              )}
            </div>

            <div className="px-6 py-4 flex gap-3">
              <button
                onClick={() => setShowFeedback(true)}
                className="flex items-center gap-2 text-sm border border-gray-200 hover:bg-gray-50 text-gray-700 font-medium px-4 py-2.5 rounded-xl transition-all"
              >
                <MessageCircle className="w-4 h-4" />
                Give Feedback
              </button>
            </div>
          </div>
        )}
      </div>

      {showFeedback && ticket && (
        <FeedbackForm ticketId={ticket.id} onClose={() => setShowFeedback(false)} />
      )}
    </div>
  );
}
