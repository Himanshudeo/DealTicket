import { createClient, SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// FORCE DEMO MODE - Remove this flag when Supabase is properly configured
const FORCE_DEMO_MODE = true;

// Validate environment variables - Check both for existence AND validity
const isValidUrl = supabaseUrl && supabaseUrl.startsWith('https://') && supabaseUrl.includes('supabase.co');
const isValidKey = supabaseAnonKey && supabaseAnonKey.length > 20;

console.log('🔍 Env Check:', { supabaseUrl: supabaseUrl ? '✓' : '✗', supabaseAnonKey: supabaseAnonKey ? '✓' : '✗' });
console.log('🔍 URL Valid:', isValidUrl, 'Key Valid:', isValidKey);
console.log('⚡ FORCE_DEMO_MODE:', FORCE_DEMO_MODE);

// Validate environment variables
if (!isValidUrl || !isValidKey || FORCE_DEMO_MODE) {
  console.warn('⚠️ Supabase credentials are invalid, missing, or demo mode forced!');
  console.warn('Using DEMO mode (data stored locally - not persistent across sessions)');
  console.warn('To enable live database: Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY and set FORCE_DEMO_MODE=false');
}

export const supabase: SupabaseClient = createClient(
  (isValidUrl && !FORCE_DEMO_MODE) ? supabaseUrl! : 'https://demo.supabase.co', 
  (isValidKey && !FORCE_DEMO_MODE) ? supabaseAnonKey! : 'demo-key-not-valid'
);

// Demo mode using localStorage
export const isDemoMode = !isValidUrl || !isValidKey || FORCE_DEMO_MODE;

export const demoStorage = {
  tickets: JSON.parse(localStorage.getItem('demo_tickets') || '[]'),
  feedback: JSON.parse(localStorage.getItem('demo_feedback') || '[]'),
  
  saveTicket: (ticket: any) => {
    const tickets = JSON.parse(localStorage.getItem('demo_tickets') || '[]');
    tickets.push(ticket);
    localStorage.setItem('demo_tickets', JSON.stringify(tickets));
    return ticket;
  },
  
  getTickets: () => {
    return JSON.parse(localStorage.getItem('demo_tickets') || '[]');
  },
  
  updateTicket: (id: string, data: any) => {
    const tickets = JSON.parse(localStorage.getItem('demo_tickets') || '[]');
    const index = tickets.findIndex((t: any) => t.id === id);
    if (index >= 0) {
      tickets[index] = { ...tickets[index], ...data, updated_at: new Date().toISOString() };
      localStorage.setItem('demo_tickets', JSON.stringify(tickets));
      return tickets[index];
    }
    return null;
  },
  
  saveFeedback: (feedback: any) => {
    const feedbackList = JSON.parse(localStorage.getItem('demo_feedback') || '[]');
    feedbackList.push(feedback);
    localStorage.setItem('demo_feedback', JSON.stringify(feedbackList));
    return feedback;
  },
  
  getFeedback: () => {
    return JSON.parse(localStorage.getItem('demo_feedback') || '[]');
  }
};

// Test connection on client initialization
export const testConnection = async () => {
  if (isDemoMode) {
    console.log('📝 DEMO MODE - Using localStorage (data temporary)');
    console.log('ℹ️  To use real database, set valid VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY');
    console.log('✅ Demo mode initialized successfully');
    return true;
  }
  
  try {
    const { data, error } = await supabase.from('tickets').select('count', { count: 'exact' }).limit(1);
    if (error) throw error;
    console.log('✅ Supabase connection successful');
    return true;
  } catch (err) {
    console.error('❌ Supabase connection failed:', err);
    console.log('📝 Falling back to DEMO MODE');
    return false;
  }
};
