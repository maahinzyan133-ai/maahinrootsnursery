import { ShoppingBag, Menu, X, Leaf, MessageCircle, Heart } from 'lucide-react';
import { useState } from 'react';
import { useCart } from '@/lib/cart-context';
import { useLanguage } from '@/lib/language';
import { useStoreSettings, whatsappHref } from '@/lib/useStoreSettings';

type Props = {
  onNavigate: () => void;
  onHome: () => void;
  onWishlist: () => void;
};

const NAV_LINKS: (
  | { label: 'home' | 'shop' | 'categories'; action: 'home' | 'shop' }
  | { label: 'blog' | 'contact'; href: string }
)[] = [
  { label: 'home', action: 'home' },
  { label: 'shop', action: 'shop' },
  { label: 'categories', action: 'shop' },
  { label: 'blog', href: '/blog' },
  { label: 'contact', href: '/contact' },
];

export function Header({ onNavigate, onHome, onWishlist }: Props) {
  const { totalItems, openCart } = useCart();
  const { language, setLanguage, t } = useLanguage();
  const settings = useStoreSettings();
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
            <img src="/maahin-roots-nursery-badge.png" alt="" width="48" height="48" className="w-10 h-10 lg:w-12 lg:h-12 object-contain rounded-full group-hover:scale-105 transition-transform" />
            <div className="text-left">
              <div className="font-display text-base lg:text-xl font-700 text-leaf-900 leading-none">Maahin Roots Nursery</div>
              <div className="hidden sm:block text-[9px] lg:text-[10px] text-coral-500 tracking-[0.2em] uppercase font-600 mt-0.5">{t('bringNature')}</div>
            </div>
          </button>

          {/* Desktop nav */}
          <nav className="hidden lg:flex items-center gap-0.5">
            {NAV_LINKS.map((link) => (
              'href' in link ? (
                <a key={link.label} href={link.href} className="px-3.5 py-2 text-sm font-500 text-leaf-800 hover:text-leaf-600 hover:bg-leaf-50 rounded-lg transition-colors">
                  {t(link.label)}
                </a>
              ) : (
                <button key={link.label} onClick={() => go(link.action)} className="px-3.5 py-2 text-sm font-500 text-leaf-800 hover:text-leaf-600 hover:bg-leaf-50 rounded-lg transition-colors">
                  {t(link.label)}
                </button>
              )
            ))}
            <button onClick={onWishlist} className="px-3.5 py-2 text-sm font-500 text-leaf-800 hover:text-leaf-600 hover:bg-leaf-50 rounded-lg transition-colors">
              {t('wishlist')}
            </button>
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-1 sm:gap-1.5 flex-shrink-0">
            <button onClick={onWishlist} className="hidden lg:flex w-10 h-10 items-center justify-center text-leaf-700 hover:bg-leaf-50 rounded-lg transition-colors" aria-label="Wishlist">
              <Heart className="w-5 h-5" />
            </button>
            <button onClick={openCart} className="relative w-10 h-10 flex items-center justify-center text-leaf-700 hover:bg-leaf-50 rounded-lg transition-colors" aria-label="Open cart">
              <ShoppingBag className="w-5 h-5" />
              {totalItems > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-gradient-to-br from-coral-500 to-coral-600 text-white text-[10px] font-700 rounded-full flex items-center justify-center animate-pop shadow-md">
                  {totalItems}
                </span>
              )}
            </button>
            <label className="sr-only" htmlFor="language-switcher">Language</label>
            <select
              id="language-switcher"
              value={language}
              onChange={(event) => setLanguage(event.target.value as 'en' | 'hi' | 'bn')}
              className="h-9 max-w-20 rounded-lg border border-leaf-200 bg-white px-1.5 text-xs font-600 text-leaf-700"
            >
              <option value="en">EN</option>
              <option value="hi">हिंदी</option>
              <option value="bn">বাংলা</option>
            </select>
            <a href={whatsappHref(settings.whatsapp_number)} target="_blank" rel="noreferrer" className="hidden sm:inline-flex items-center gap-1.5 ml-1 px-3 py-2 text-sm font-600 text-white bg-[#168c45] hover:bg-[#117338] rounded-lg transition-colors shadow-sm">
            <MessageCircle className="w-4 h-4" /> {t('whatsapp')}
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
                'href' in link ? (
                  <a key={link.label} href={link.href} onClick={() => setMobileOpen(false)} className="flex items-center gap-2 px-4 py-3 text-left text-sm font-600 text-leaf-800 hover:bg-white rounded-xl transition-colors">
                    <Leaf className="w-4 h-4 text-leaf-400" />
                    {t(link.label)}
                  </a>
                ) : (
                  <button key={link.label} onClick={() => go(link.action)} className="flex items-center gap-2 px-4 py-3 text-left text-sm font-600 text-leaf-800 hover:bg-white rounded-xl transition-colors">
                  <Leaf className="w-4 h-4 text-leaf-400" />
                    {t(link.label)}
                  </button>
                )
              ))}
              <button onClick={() => { onWishlist(); setMobileOpen(false); }} className="flex items-center gap-2 px-4 py-3 text-left text-sm font-600 text-leaf-800 hover:bg-white rounded-xl transition-colors">
                <Heart className="w-4 h-4 text-leaf-400" />
                Wishlist
              </button>
              <a href={whatsappHref(settings.whatsapp_number)} target="_blank" rel="noreferrer" onClick={() => setMobileOpen(false)} className="col-span-2 flex items-center justify-center gap-2 py-3 text-center text-sm font-700 text-white bg-gradient-to-r from-[#168c45] to-[#0f6b35] rounded-xl shadow-md shadow-green-900/15">
                <MessageCircle className="w-4 h-4" /> WhatsApp Us
              </a>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}
