import { Phone, MapPin, Leaf, MessageCircle, Wrench } from 'lucide-react';
import { useStoreSettings, whatsappHref } from '@/lib/useStoreSettings';

export function Footer() {
  const settings = useStoreSettings();
  return (
    <footer className="bg-gradient-to-br from-leaf-900 via-leaf-800 to-leaf-950 text-leaf-100 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <img src="/maahin-roots-nursery-badge.png" alt="" width="44" height="44" className="w-11 h-11 object-contain rounded-full bg-white" />
              <div>
                <div className="font-display text-xl font-700 text-white leading-none">Maahin Roots</div>
                <div className="text-xs text-sun-300 tracking-[0.2em] uppercase mt-0.5">Nursery</div>
              </div>
            </div>
            <p className="text-sm text-leaf-300 leading-relaxed max-w-xs">Bring Nature Into Your Home with healthy plants and trusted gardening essentials.</p>
          </div>
          <div>
            <h4 className="font-600 text-white mb-4 text-sm uppercase tracking-wide">Shop Plants</h4>
            <ul className="space-y-2.5 text-sm text-leaf-300">
              {['Indoor Plants', 'Flowering Plants', 'Fruit Plants', 'Outdoor Plants', 'Succulents & Cactus'].map((label) => <li key={label}><a href={`/shop?category=${encodeURIComponent(label)}`} className="hover:text-sun-300 transition-colors flex items-center gap-1.5"><Leaf className="w-3 h-3 text-leaf-500" />{label}</a></li>)}
            </ul>
          </div>
          <div>
            <h4 className="font-600 text-white mb-4 text-sm uppercase tracking-wide">Services</h4>
            <ul className="space-y-2.5 text-sm text-leaf-300">
              {[
                ['Plant Care Guide', '/plant-care'],
                ['Blog', '/blog'],
                ['About Us', '/about'],
                ['Contact Us', '/contact'],
              ].map(([label, href]) => <li key={label}><a href={href} className="hover:text-sun-300 transition-colors flex items-center gap-1.5"><Wrench className="w-3 h-3 text-leaf-500" />{label}</a></li>)}
            </ul>
          </div>
          <div>
            <h4 className="font-600 text-white mb-4 text-sm uppercase tracking-wide">Contact Maahin Roots Nursery</h4>
            <ul className="space-y-3 text-sm text-leaf-300">
              <li className="flex items-start gap-2.5"><MapPin className="w-4 h-4 mt-0.5 text-coral-400 flex-shrink-0" /><span>Patharghata–Kalikapur Road, near Patharghata Bishnupur Road, New Town, Kolkata, West Bengal 700135, India</span></li>
              <li className="flex items-center gap-2.5"><Phone className="w-4 h-4 text-sun-400 flex-shrink-0" /><a href="tel:+917585825547" className="hover:text-white">+91 75858 25547</a></li>
              <li className="flex items-center gap-2.5"><Phone className="w-4 h-4 text-sun-400 flex-shrink-0" /><a href="tel:06291828459" className="hover:text-white">062918 28459</a></li>
              <li><a href={whatsappHref(settings.whatsapp_number)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-[#168c45] hover:bg-[#117338] text-white font-600"><MessageCircle className="w-4 h-4" /> WhatsApp Us</a></li>
            </ul>
          </div>
          <nav aria-label="Legal policies" className="mt-8 flex flex-wrap gap-x-5 gap-y-2 border-t border-leaf-700/50 pt-5 text-xs text-leaf-300">
            <a href="/privacy" className="hover:text-white">Privacy Policy</a>
            <a href="/terms" className="hover:text-white">Terms &amp; Conditions</a>
            <a href="/shipping" className="hover:text-white">Shipping Policy</a>
            <a href="/returns" className="hover:text-white">Return &amp; Refund Policy</a>
          </nav>
        </div>
        <div className="border-t border-leaf-700/50 mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-leaf-400">© 2026 Maahin Roots Nursery. Bring Nature Into Your Home.</p>
        </div>
      </div>
    </footer>
  );
}
