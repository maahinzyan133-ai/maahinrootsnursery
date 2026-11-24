import { ShoppingBag, Menu, X, Leaf, Package, MessageCircle } from 'lucide-react';
import { useState } from 'react';
import { useCart } from '@/lib/cart';

type Props = {
  onNavigate: () => void;
  onHome: () => void;
  onOrders: () => void;
};

const NAV_LINKS: { label: string; action: 'home' | 'shop' }[] = [
  { label: 'Home', action: 'home' },
  { label: 'Shop', action: 'shop' },
];

export function Header({ onNavigate, onHome, onOrders }: Props) {
  const { totalItems, openCart } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);

  const go = (action: 'home' | 'shop') => {
    if (action === 'home') onHome();
    else onNavigate();
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-xl border-b border-leaf-100/80 shadow-[0_8px_24px_rgba(31,71,24,0.06)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 lg:h-[4.5rem]">
          {/* Logo */}
          <button onClick={onHome} className="flex items-center gap-2 group flex-shrink-0">
            <img src="/maahins-greenloft-logo.svg" alt="Maahin's Greenloft" className="w-10 h-10 lg:w-12 lg:h-12 object-contain rounded-full group-hover:scale-105 transition-transform" />
            <div className="text-left">
              <div className="font-display text-base lg:text-xl font-700 text-leaf-900 leading-none">Maahin's Greenloft</div>
              <div className="hidden sm:block text-[9px] lg:text-[10px] text-coral-500 tracking-[0.2em] uppercase font-600 mt-0.5">India · Nursery & Landscape</div>
            </div>
          </button>

          {/* Desktop nav */}
          <nav className="hidden lg:flex items-center gap-0.5">
            {NAV_LINKS.map((link) => (
              <button key={link.label} onClick={() => go(link.action)} className="px-3.5 py-2 text-sm font-500 text-leaf-800 hover:text-leaf-600 hover:bg-leaf-50 rounded-lg transition-colors">
                {link.label}
              </button>
            ))}
            <button onClick={() => { onOrders(); }} className="px-3.5 py-2 text-sm font-500 text-leaf-800 hover:text-leaf-600 hover:bg-leaf-50 rounded-lg transition-colors">
              My Orders
            </button>
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-1 sm:gap-1.5 flex-shrink-0">
            <button onClick={onOrders} className="hidden lg:flex w-10 h-10 items-center justify-center text-leaf-700 hover:bg-leaf-50 rounded-lg transition-colors">
              <Package className="w-5 h-5" />
            </button>
            <button onClick={openCart} className="relative w-10 h-10 flex items-center justify-center text-leaf-700 hover:bg-leaf-50 rounded-lg transition-colors" aria-label="Open cart">
              <ShoppingBag className="w-5 h-5" />
              {totalItems > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-gradient-to-br from-coral-500 to-coral-600 text-white text-[10px] font-700 rounded-full flex items-center justify-center animate-pop shadow-md">
                  {totalItems}
                </span>
              )}
            </button>
            <a href="https://wa.me/917585825547" target="_blank" rel="noreferrer" className="hidden sm:inline-flex items-center gap-1.5 ml-1 px-3 py-2 text-sm font-600 text-white bg-[#168c45] hover:bg-[#117338] rounded-lg transition-colors shadow-sm">
              <MessageCircle className="w-4 h-4" /> WhatsApp
            </a>
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileOpen}
              className="lg:hidden w-10 h-10 flex items-center justify-center text-leaf-700 hover:bg-leaf-50 rounded-lg"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileOpen && (
          <div className="lg:hidden pb-4 pt-2 animate-fade-in">
            <nav className="grid grid-cols-2 gap-2 rounded-2xl bg-gradient-to-br from-leaf-50 via-white to-sun-50 p-2">
              {NAV_LINKS.map((link) => (
                <button key={link.label} onClick={() => go(link.action)} className="flex items-center gap-2 px-4 py-3 text-left text-sm font-600 text-leaf-800 hover:bg-white rounded-xl transition-colors">
                  <Leaf className="w-4 h-4 text-leaf-400" />
                  {link.label}
                </button>
              ))}
              <button onClick={() => { onOrders(); setMobileOpen(false); }} className="flex items-center gap-2 px-4 py-3 text-left text-sm font-600 text-leaf-800 hover:bg-white rounded-xl transition-colors">
                <Package className="w-4 h-4 text-leaf-400" />
                My Orders
              </button>
              <a href="https://wa.me/917585825547" target="_blank" rel="noreferrer" onClick={() => setMobileOpen(false)} className="col-span-2 flex items-center justify-center gap-2 py-3 text-center text-sm font-700 text-white bg-gradient-to-r from-[#168c45] to-[#0f6b35] rounded-xl shadow-md shadow-green-900/15">
                <MessageCircle className="w-4 h-4" /> WhatsApp Us
              </a>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}
