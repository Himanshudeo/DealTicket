import { useState } from 'react';
import { Ticket } from '../types';
import { CheckCircle2, Copy, Check, Clock, MessageCircle, ArrowRight, ExternalLink } from 'lucide-react';
import FeedbackForm from './FeedbackForm';

interface TicketSuccessProps {
  ticket: Ticket;
  onNavigate: (page: string) => void;
}

export default function TicketSuccess({ ticket, onNavigate }: TicketSuccessProps) {
  const [copied, setCopied] = useState(false);
  const [showFeedback, setShowFeedback] = useState(false);

  const copy = () => {
    navigator.clipboard.writeText(ticket.ticket_number);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const platformColor = ticket.platform === 'flipkart'
    ? 'bg-yellow-50 text-yellow-700 border-yellow-200'
    : ticket.platform === 'amazon'
    ? 'bg-orange-50 text-orange-700 border-orange-200'
    : 'bg-gray-50 text-gray-700 border-gray-200';

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-blue-50 flex flex-col items-center justify-center px-4 py-16">
      <div className="max-w-lg w-full">
        {/* Success card */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden mb-6">
          <div className="bg-gradient-to-r from-green-500 to-emerald-600 px-8 py-8 text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-white/20 rounded-full mb-4">
              <CheckCircle2 className="w-9 h-9 text-white" />
            </div>
            <h1 className="text-white font-bold text-2xl">Ticket Raised Successfully!</h1>
            <p className="text-green-100 text-sm mt-2">Our team will process your request shortly</p>
          </div>

          <div className="p-8">
            <div className="text-center mb-6">
              <p className="text-xs text-gray-400 uppercase tracking-widest font-medium mb-2">Your Ticket Number</p>
              <div className="flex items-center justify-center gap-3">
                <span className="text-3xl font-bold text-gray-900 font-mono tracking-wider">
                  {ticket.ticket_number}
                </span>
                <button
                  onClick={copy}
                  className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 transition-all"
                  title="Copy ticket number"
                >
                  {copied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4 text-gray-400" />}
                </button>
              </div>
              <p className="text-xs text-gray-400 mt-2">Save this number to track your ticket status</p>
            </div>

            <div className="space-y-3 bg-gray-50 rounded-xl p-4 mb-6">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Name</span>
                <span className="font-medium text-gray-900">{ticket.name}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Mobile</span>
                <span className="font-medium text-gray-900">{ticket.mobile_number}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">WhatsApp</span>
                <span className="font-medium text-gray-900">{ticket.whatsapp_number}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Platform</span>
                <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${platformColor}`}>
                  {ticket.platform.charAt(0).toUpperCase() + ticket.platform.slice(1)}
                </span>
              </div>
              <div className="flex justify-between text-sm items-start gap-4">
                <span className="text-gray-500 flex-shrink-0">Product</span>
                <a
                  href={ticket.product_link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:text-blue-800 text-xs flex items-center gap-1 truncate"
                >
                  View Product <ExternalLink className="w-3 h-3 flex-shrink-0" />
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3 bg-blue-50 rounded-xl p-4 mb-6">
              <Clock className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-blue-800">What happens next?</p>
                <p className="text-xs text-blue-600 mt-1 leading-relaxed">
                  Our admin team will review your product link and find the best discount available. 
                  You'll receive the deal details on your WhatsApp number within a few hours.
                </p>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => onNavigate('track-ticket')}
                className="flex-1 flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 rounded-xl transition-all text-sm"
              >
                Track Status
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => setShowFeedback(true)}
                className="flex-1 flex items-center justify-center gap-2 border border-gray-200 hover:bg-gray-50 text-gray-700 font-medium py-3 rounded-xl transition-all text-sm"
              >
                <MessageCircle className="w-4 h-4" />
                Feedback
              </button>
            </div>
          </div>
        </div>

        <button
          onClick={() => onNavigate('home')}
          className="w-full text-center text-sm text-gray-400 hover:text-gray-600 transition-colors py-2"
        >
          Raise another ticket
        </button>
      </div>

      {showFeedback && (
        <FeedbackForm
          ticketId={ticket.id}
          onClose={() => setShowFeedback(false)}
        />
      )}
    </div>
  );
}
