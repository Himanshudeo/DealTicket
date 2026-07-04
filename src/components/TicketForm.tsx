import { useState } from 'react';
import { supabase, isDemoMode, demoStorage } from '../lib/supabase';
import { Ticket, Platform } from '../types';
import {
  User, MapPin, Phone, MessageCircle, Link, ChevronRight,
  ShoppingBag, AlertCircle, Star
} from 'lucide-react';

interface TicketFormProps {
  onSuccess: (ticket: Ticket) => void;
}

function detectPlatform(url: string): Platform {
  if (url.toLowerCase().includes('flipkart')) return 'flipkart';
  if (url.toLowerCase().includes('amazon')) return 'amazon';
  return 'other';
}

const testimonials = [
  { name: 'Rahul S.', rating: 5, text: 'Got ₹800 off on my Amazon order within 2 hours!', platform: 'Amazon' },
  { name: 'Priya M.', rating: 5, text: 'Flipkart deal was processed super fast. Highly recommend!', platform: 'Flipkart' },
  { name: 'Ankit K.', rating: 4, text: 'Team is very responsive. Saved ₹1200 on a phone.', platform: 'Amazon' },
];

export default function TicketForm({ onSuccess }: TicketFormProps) {
  const [form, setForm] = useState({
    name: '',
    address: '',
    mobile_number: '',
    whatsapp_number: '',
    product_link: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.name.trim()) e.name = 'Name is required';
    if (!form.address.trim()) e.address = 'Address is required';
    if (!/^[6-9]\d{9}$/.test(form.mobile_number)) e.mobile_number = 'Enter a valid 10-digit mobile number';
    if (!/^[6-9]\d{9}$/.test(form.whatsapp_number)) e.whatsapp_number = 'Enter a valid 10-digit WhatsApp number';
    if (!form.product_link.trim()) e.product_link = 'Product link is required';
    if (form.product_link && !form.product_link.startsWith('http')) e.product_link = 'Enter a valid URL starting with http';
    return e;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const e2 = validate();
    setErrors(e2);
    if (Object.keys(e2).length > 0) return;

    setLoading(true);
    setSubmitError('');

    const platform = detectPlatform(form.product_link);
    
    // Generate ticket number
    const ticketNum = `TKT-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 99999)).padStart(5, '0')}`;
    
    try {
      if (isDemoMode) {
        // Demo mode: use localStorage
        const demoTicket: Ticket = {
          id: Math.random().toString(36).substr(2, 9),
          ticket_number: ticketNum,
          name: form.name.trim(),
          address: form.address.trim(),
          mobile_number: form.mobile_number,
          whatsapp_number: form.whatsapp_number,
          product_link: form.product_link.trim(),
          platform,
          status: 'open',
          admin_reply: null,
          discount_amount: null,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        };
        demoStorage.saveTicket(demoTicket);
        setLoading(false);
        console.log('✅ Ticket saved (DEMO MODE - localStorage):', demoTicket);
        onSuccess(demoTicket);
        return;
      }

      // Production mode: use Supabase
      const { data, error } = await supabase
        .from('tickets')
        .insert({
          name: form.name.trim(),
          address: form.address.trim(),
          mobile_number: form.mobile_number,
          whatsapp_number: form.whatsapp_number,
          product_link: form.product_link.trim(),
          platform,
          ticket_number: ticketNum,
        })
        .select()
        .single();

      setLoading(false);
      if (error) {
        console.error('Ticket submission error:', error);
        if (error.message.includes('duplicate')) {
          setSubmitError('This product link has already been submitted.');
        } else if (error.message.includes('row level security')) {
          setSubmitError('Permission denied. Please check your account settings.');
        } else if (error.message.includes('connection')) {
          setSubmitError('Connection failed. Please check your internet and try again.');
        } else {
          setSubmitError(`Failed to submit ticket: ${error.message || 'Unknown error. Please try again.'}`);
        }
        return;
      }
      if (!data) {
        console.error('No data returned from ticket insert');
        setSubmitError('Ticket submitted but confirmation failed. Please refresh and track your ticket.');
        return;
      }
      onSuccess(data as Ticket);
    } catch (err) {
      setLoading(false);
      console.error('Unexpected error:', err);
      setSubmitError('An unexpected error occurred. Please try again.');
    }
  };

  const field = (
    key: keyof typeof form,
    label: string,
    icon: React.ReactNode,
    placeholder: string,
    type = 'text',
    hint?: string
  ) => (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1.5">
        {label} <span className="text-red-500">*</span>
      </label>
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
          {icon}
        </div>
        {key === 'address' ? (
          <textarea
            value={form[key]}
            onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
            placeholder={placeholder}
            rows={3}
            className={`w-full pl-10 pr-4 py-3 rounded-xl border text-sm resize-none focus:outline-none focus:ring-2 transition-all ${
              errors[key]
                ? 'border-red-300 focus:ring-red-200 bg-red-50'
                : 'border-gray-200 focus:ring-blue-200 focus:border-blue-400 bg-white'
            }`}
          />
        ) : (
          <input
            type={type}
            value={form[key]}
            onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
            placeholder={placeholder}
            className={`w-full pl-10 pr-4 py-3 rounded-xl border text-sm focus:outline-none focus:ring-2 transition-all ${
              errors[key]
                ? 'border-red-300 focus:ring-red-200 bg-red-50'
                : 'border-gray-200 focus:ring-blue-200 focus:border-blue-400 bg-white'
            }`}
          />
        )}
      </div>
      {hint && !errors[key] && <p className="mt-1 text-xs text-gray-400">{hint}</p>}
      {errors[key] && (
        <p className="mt-1 text-xs text-red-500 flex items-center gap-1">
          <AlertCircle className="w-3 h-3" /> {errors[key]}
        </p>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-orange-50">
      {/* Hero */}
      <section className="pt-8 pb-8 px-3 sm:pt-14 sm:pb-10 sm:px-4">
        <div className="max-w-3xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-blue-100 text-blue-700 px-4 py-1.5 rounded-full text-sm font-medium mb-6">
            <ShoppingBag className="w-4 h-4" />
            Flipkart & Amazon Exclusive Discounts
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 leading-tight mb-4">
            Get the Best Deal on<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-orange-500">
              Your Favourite Products
            </span>
          </h1>
          <p className="text-gray-500 text-base sm:text-lg max-w-xl mx-auto">
            Submit your product link and our team will get you an exclusive discount within hours. Completely free service!
          </p>

          <div className="mt-8 flex flex-col sm:flex-row sm:flex-wrap justify-center gap-4 sm:gap-6 text-sm text-gray-600">
            <div className="flex items-center justify-center gap-2">
              <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center text-green-600 font-bold text-xs">1</div>
              Raise a ticket
            </div>
            <div className="w-px bg-gray-200 hidden sm:block" />
            <div className="flex items-center justify-center gap-2">
              <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-xs">2</div>
              Admin finds discount
            </div>
            <div className="w-px bg-gray-200 hidden sm:block" />
            <div className="flex items-center justify-center gap-2">
              <div className="w-8 h-8 rounded-full bg-orange-100 flex items-center justify-center text-orange-600 font-bold text-xs">3</div>
              Get deal on WhatsApp
            </div>
          </div>
        </div>
      </section>

      {/* Form */}
      <section className="pb-12 sm:pb-16 px-3 sm:px-4">
        <div className="max-w-2xl mx-auto">
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
            <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-4 py-4 sm:px-8 sm:py-5">
              <h2 className="text-white font-bold text-xl">Raise a Support Ticket</h2>
              <p className="text-blue-200 text-sm mt-1">Fill in your details and paste the product link</p>
            </div>

            <form onSubmit={handleSubmit} className="p-4 sm:p-8 space-y-5">
              {field('name', 'Your Full Name', <User className="w-4 h-4" />, 'e.g. Rahul Sharma')}
              {field('address', 'Your Address', <MapPin className="w-4 h-4" />, 'House No, Street, City, State, PIN')}
              {field('mobile_number', 'Mobile Number', <Phone className="w-4 h-4" />, '10-digit mobile number', 'tel', 'Enter without +91 or spaces')}
              {field('whatsapp_number', 'WhatsApp Number', <MessageCircle className="w-4 h-4" />, '10-digit WhatsApp number', 'tel', 'We will send your discount code here')}
              {field('product_link', 'Product Link', <Link className="w-4 h-4" />, 'https://www.flipkart.com/... or https://www.amazon.in/...', 'url', 'Paste the Flipkart or Amazon product URL')}

              {form.product_link && (
                <div className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium ${
                  detectPlatform(form.product_link) === 'flipkart'
                    ? 'bg-yellow-50 text-yellow-700 border border-yellow-200'
                    : detectPlatform(form.product_link) === 'amazon'
                    ? 'bg-orange-50 text-orange-700 border border-orange-200'
                    : 'bg-gray-50 text-gray-600 border border-gray-200'
                }`}>
                  <ShoppingBag className="w-4 h-4" />
                  {detectPlatform(form.product_link) === 'flipkart'
                    ? 'Flipkart product detected'
                    : detectPlatform(form.product_link) === 'amazon'
                    ? 'Amazon product detected'
                    : 'Product link entered'}
                </div>
              )}

              {submitError && (
                <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  {submitError}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 disabled:from-gray-400 disabled:to-gray-400 text-white font-semibold py-3.5 rounded-xl transition-all shadow-lg shadow-blue-200 disabled:shadow-none text-sm"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    Raise a Ticket
                    <ChevronRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="pb-16 sm:pb-20 px-3 sm:px-4">
        <div className="max-w-5xl mx-auto">
          <h3 className="text-center text-xl font-bold text-gray-900 mb-8">Happy Customers</h3>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {testimonials.map((t, i) => (
              <div key={i} className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm">
                <div className="flex items-center gap-1 mb-3">
                  {Array.from({ length: t.rating }).map((_, j) => (
                    <Star key={j} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
                <p className="text-gray-600 text-sm mb-3 leading-relaxed">"{t.text}"</p>
                <div className="flex items-center justify-between">
                  <span className="font-medium text-gray-900 text-sm">{t.name}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${
                    t.platform === 'Flipkart' ? 'bg-yellow-100 text-yellow-700' : 'bg-orange-100 text-orange-700'
                  }`}>{t.platform}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
