import { Tag, Shield, Phone } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-400 py-10 px-3 sm:px-4">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 p-2 rounded-lg">
              <Tag className="w-4 h-4 text-white" />
            </div>
            <div>
              <div className="text-white font-bold text-sm">DealTicket</div>
              <div className="text-xs">Exclusive Flipkart & Amazon Discounts</div>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6 text-xs">
            <span className="flex items-center gap-1.5"><Shield className="w-3.5 h-3.5" /> Secure & Free</span>
            <span className="flex items-center gap-1.5"><Phone className="w-3.5 h-3.5" /> WhatsApp Support</span>
          </div>
          <div className="text-xs text-center">
            &copy; {new Date().getFullYear()} DealTicket. All rights reserved.
          </div>
        </div>
      </div>
    </footer>
  );
}
