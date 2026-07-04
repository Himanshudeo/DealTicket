import { useState } from 'react';
import { supabase, isDemoMode, demoStorage } from '../lib/supabase';
import { Star, X, CheckCircle2, AlertCircle } from 'lucide-react';

interface FeedbackFormProps {
  ticketId?: string;
  onClose: () => void;
}

export default function FeedbackForm({ ticketId, onClose }: FeedbackFormProps) {
  const [form, setForm] = useState({ customer_name: '', rating: 0, message: '' });
  const [hover, setHover] = useState(0);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.customer_name.trim()) { setError('Please enter your name'); return; }
    if (form.rating === 0) { setError('Please select a rating'); return; }
    if (!form.message.trim()) { setError('Please write a message'); return; }
    setLoading(true);
    setError('');
    
    try {
      const feedbackData = {
        customer_name: form.customer_name.trim(),
        rating: form.rating,
        message: form.message.trim(),
        ticket_id: ticketId || null,
        created_at: new Date().toISOString(),
      };

      if (isDemoMode) {
        // Demo mode: use localStorage
        demoStorage.saveFeedback({ ...feedbackData, id: Math.random().toString(36).substr(2, 9) });
        setLoading(false);
        setSuccess(true);
        return;
      }

      // Production mode: use Supabase
      const { error: err } = await supabase.from('feedback').insert(feedbackData);
      setLoading(false);
      if (err) { 
        console.error('Feedback submission error:', err);
        setError(`Failed to submit: ${err.message || 'Try again.'}`);
        return; 
      }
      setSuccess(true);
    } catch (err) {
      setLoading(false);
      console.error('Unexpected error:', err);
      setError('An unexpected error occurred.');
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h3 className="font-bold text-gray-900">Share Your Feedback</h3>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors">
            <X className="w-4 h-4 text-gray-500" />
          </button>
        </div>

        {success ? (
          <div className="p-8 text-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-8 h-8 text-green-600" />
            </div>
            <h4 className="font-bold text-gray-900 text-lg mb-2">Thank you!</h4>
            <p className="text-gray-500 text-sm mb-6">Your feedback helps us serve you better.</p>
            <button
              onClick={onClose}
              className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-8 py-2.5 rounded-xl transition-all text-sm"
            >
              Close
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Your Name</label>
              <input
                type="text"
                value={form.customer_name}
                onChange={e => setForm(f => ({ ...f, customer_name: e.target.value }))}
                placeholder="Enter your name"
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-400 text-sm transition-all"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Rating</label>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map(s => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setForm(f => ({ ...f, rating: s }))}
                    onMouseEnter={() => setHover(s)}
                    onMouseLeave={() => setHover(0)}
                    className="transition-transform hover:scale-110"
                  >
                    <Star
                      className={`w-8 h-8 transition-colors ${
                        s <= (hover || form.rating) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-200'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Message</label>
              <textarea
                value={form.message}
                onChange={e => setForm(f => ({ ...f, message: e.target.value }))}
                placeholder="Share your experience with our service..."
                rows={3}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-400 text-sm resize-none transition-all"
              />
            </div>

            {error && (
              <div className="flex items-center gap-2 text-red-600 text-sm bg-red-50 border border-red-200 px-3 py-2 rounded-lg">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-semibold py-3 rounded-xl transition-all text-sm flex items-center justify-center"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : 'Submit Feedback'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
