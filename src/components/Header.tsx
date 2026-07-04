import { Tag, Ticket, ShieldCheck } from 'lucide-react';

interface HeaderProps {
  currentPage: string;
  onNavigate: (page: string) => void;
}

export default function Header({ currentPage, onNavigate }: HeaderProps) {
  return (
    <header className="bg-white/95 border-b border-gray-100 sticky top-0 z-50 shadow-sm backdrop-blur">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-2 h-16">
          <button
            onClick={() => onNavigate('home')}
            className="flex items-center gap-2 group min-w-0 flex-1 sm:flex-none"
          >
            <div className="bg-gradient-to-br from-blue-600 to-blue-700 p-2 rounded-lg group-hover:from-blue-700 group-hover:to-blue-800 transition-all flex-shrink-0">
              <Tag className="w-5 h-5 text-white" />
            </div>
            <div className="min-w-0 text-left">
              <div className="font-bold text-gray-900 text-sm leading-tight">DealTicket</div>
              <div className="hidden sm:block text-xs text-gray-500 leading-tight">Flipkart & Amazon Discounts</div>
            </div>
          </button>

          <nav className="flex flex-wrap items-center justify-end gap-1.5 sm:gap-2">
            <button
              onClick={() => onNavigate('home')}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs sm:text-sm font-medium transition-all whitespace-nowrap ${
                currentPage === 'home'
                  ? 'bg-blue-50 text-blue-700'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
              }`}
            >
              <Ticket className="w-4 h-4" />
              Raise Ticket
            </button>
            <button
              onClick={() => onNavigate('track-ticket')}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs sm:text-sm font-medium transition-all whitespace-nowrap ${
                currentPage === 'track-ticket'
                  ? 'bg-blue-50 text-blue-700'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
              }`}
            >
              Track Ticket
            </button>
            <button
              onClick={() => onNavigate('admin-login')}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs sm:text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-50 transition-all whitespace-nowrap"
            >
              <ShieldCheck className="w-4 h-4" />
              Admin
            </button>
          </nav>
        </div>
      </div>
    </header>
  );
}
