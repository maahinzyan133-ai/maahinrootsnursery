import { useState } from 'react';
import {
  LayoutDashboard, Package, Tags, ShoppingCart, Boxes, Users,
  TicketPercent, Truck, Star, Leaf, BarChart3, Settings,
  LogOut, Sprout, Menu, BookOpen,
} from 'lucide-react';
import { ADMIN_SECTIONS } from '@/lib/constants';

const ICONS: Record<string, typeof LayoutDashboard> = {
  Overview: LayoutDashboard,
  Products: Package,
  Categories: Tags,
  Orders: ShoppingCart,
  Inventory: Boxes,
  Customers: Users,
  Coupons: TicketPercent,
  Delivery: Truck,
  Reviews: Star,
  'Plant Care': Leaf,
  Reports: BarChart3,
  Settings: Settings,
  Blog: BookOpen,
};

type Props = {
  active: string;
  onSelect: (s: string) => void;
  onSignOut: () => void;
  children: React.ReactNode;
};

export function AdminLayout({ active, onSelect, onSignOut, children }: Props) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSelect = (s: string) => {
    onSelect(s);
    setMobileOpen(false);
  };

  return (
    <div className="min-h-screen bg-leaf-50/40 flex">
      {/* Sidebar — desktop */}
      <aside className="hidden lg:flex w-64 flex-shrink-0 flex-col bg-leaf-950 text-leaf-100 sticky top-0 h-screen">
        <SidebarContent active={active} onSelect={handleSelect} />
      </aside>

      {/* Sidebar — mobile */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50">
          <div className="absolute inset-0 bg-black/50" onClick={() => setMobileOpen(false)} />
          <aside className="absolute left-0 top-0 bottom-0 w-[min(19rem,88vw)] bg-gradient-to-b from-leaf-950 via-leaf-900 to-sky-950 text-leaf-100 flex flex-col animate-slide-in-left shadow-2xl">
            <SidebarContent active={active} onSelect={handleSelect} />
          </aside>
        </div>
      )}

      {/* Main */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top bar */}
        <header className="bg-white/90 backdrop-blur-xl border-b border-leaf-100 sticky top-0 z-30 shadow-[0_6px_20px_rgba(31,71,24,0.04)]">
          <div className="flex items-center justify-between px-4 lg:px-8 h-16">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setMobileOpen(true)}
                className="lg:hidden w-9 h-9 flex items-center justify-center text-leaf-700 hover:bg-leaf-50 rounded-lg"
              >
                <Menu className="w-5 h-5" />
              </button>
              <h1 className="font-display text-lg font-700 text-leaf-900">
                {active}
              </h1>
            </div>
            <div className="flex items-center gap-3">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-600 text-leaf-900 leading-none">Admin</p>
                <p className="text-xs text-leaf-500 mt-0.5">Secure administrator access</p>
              </div>
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-leaf-500 to-leaf-700 flex items-center justify-center text-white text-sm font-700">
                A
              </div>
              <button onClick={onSignOut} className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-500 text-coral-600 hover:bg-coral-50 rounded-lg transition-colors">
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-5 lg:p-8 bg-gradient-to-br from-leaf-50/35 via-transparent to-sky-50/35">{children}</main>
      </div>
    </div>
  );
}

function SidebarContent({ active, onSelect }: { active: string; onSelect: (s: string) => void }) {
  return (
    <>
      <div className="flex items-center justify-between p-5 border-b border-leaf-900">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-leaf-400 to-leaf-600 flex items-center justify-center">
            <Sprout className="w-5 h-5 text-white" strokeWidth={2.5} />
          </div>
          <div>
            <div className="font-display text-base font-700 text-white leading-none">
              Maahin Roots Nursery
            </div>
            <div className="text-[10px] text-leaf-400 tracking-[0.15em] uppercase mt-0.5">
              Admin Panel
            </div>
          </div>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto p-3 space-y-0.5">
        {ADMIN_SECTIONS.map((section) => {
          const Icon = ICONS[section] ?? Package;
          const isActive = active === section;
          return (
            <button
              key={section}
              onClick={() => onSelect(section)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-500 transition-colors ${
                isActive
                  ? 'bg-leaf-600 text-white'
                  : 'text-leaf-300 hover:bg-leaf-900 hover:text-white'
              }`}
            >
              <Icon className="w-4.5 h-4.5 flex-shrink-0" style={{ width: 18, height: 18 }} />
              {section}
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-leaf-900">
        <div className="bg-leaf-900 rounded-xl p-3.5">
          <p className="text-xs text-leaf-300 leading-relaxed">
            Need help managing your store?
          </p>
          <button className="text-xs font-600 text-leaf-200 mt-2 hover:text-white">
            View Documentation →
          </button>
        </div>
      </div>
    </>
  );
}
