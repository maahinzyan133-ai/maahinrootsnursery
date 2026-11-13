import { Phone, MapPin, Facebook, Instagram, Twitter, Leaf, MessageCircle, Wrench } from 'lucide-react';

export function Footer() {
  return (
    <footer className="bg-gradient-to-br from-leaf-900 via-leaf-800 to-leaf-950 text-leaf-100 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <img src="/PlantsHaven_India_Eco_Logo.png" alt="PlantsHaven India" className="w-11 h-11 object-contain rounded-full bg-white" />
              <div>
                <div className="font-display text-xl font-700 text-white leading-none">PlantsHaven</div>
                <div className="text-xs text-sun-300 tracking-[0.2em] uppercase mt-0.5">India</div>
              </div>
            </div>
            <p className="text-sm text-leaf-300 leading-relaxed max-w-xs">Your local destination for plants, grass maintenance, lawn care and landscape services in Hudarait, West Bengal.</p>
            <div className="flex gap-2 mt-5">
              {[Facebook, Instagram, Twitter].map((Icon, i) => <a key={i} href="#" className="w-9 h-9 rounded-lg bg-leaf-800 hover:bg-leaf-700 flex items-center justify-center transition-colors"><Icon className="w-4 h-4 text-leaf-200" /></a>)}
            </div>
          </div>
          <div>
            <h4 className="font-600 text-white mb-4 text-sm uppercase tracking-wide">Shop Plants</h4>
            <ul className="space-y-2.5 text-sm text-leaf-300">
              {['Indoor Plants', 'Flowering Plants', 'Fruit Plants', 'Outdoor Plants', 'Medicinal Plants'].map((label) => <li key={label}><a href="#" className="hover:text-sun-300 transition-colors flex items-center gap-1.5"><Leaf className="w-3 h-3 text-leaf-500" />{label}</a></li>)}
            </ul>
          </div>
          <div>
            <h4 className="font-600 text-white mb-4 text-sm uppercase tracking-wide">Services</h4>
            <ul className="space-y-2.5 text-sm text-leaf-300">
              {['Grass Maintenance', 'Lawn Care', 'Landscape Design', 'Garden Maintenance', 'Plant Delivery'].map((label) => <li key={label}><a href="https://wa.me/917585825547" target="_blank" rel="noreferrer" className="hover:text-sun-300 transition-colors flex items-center gap-1.5"><Wrench className="w-3 h-3 text-leaf-500" />{label}</a></li>)}
            </ul>
          </div>
          <div>
            <h4 className="font-600 text-white mb-4 text-sm uppercase tracking-wide">Contact PlantsHaven</h4>
            <ul className="space-y-3 text-sm text-leaf-300">
              <li className="flex items-start gap-2.5"><MapPin className="w-4 h-4 mt-0.5 text-coral-400 flex-shrink-0" /><span>Hudarait, West Bengal 700135, India</span></li>
              <li className="flex items-center gap-2.5"><Phone className="w-4 h-4 text-sun-400 flex-shrink-0" /><a href="tel:+917585825547" className="hover:text-white">+91 75858 25547</a></li>
              <li className="flex items-center gap-2.5"><Phone className="w-4 h-4 text-sun-400 flex-shrink-0" /><a href="tel:06291828459" className="hover:text-white">062918 28459</a></li>
              <li><a href="https://wa.me/917585825547" target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-[#168c45] hover:bg-[#117338] text-white font-600"><MessageCircle className="w-4 h-4" /> WhatsApp Us</a></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-leaf-700/50 mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-leaf-400">© 2026 PlantsHaven India. Plants, lawns and landscapes in West Bengal.</p>
          <div className="flex gap-5 text-xs text-leaf-400"><a href="#" className="hover:text-sun-300">Privacy Policy</a><a href="#" className="hover:text-sun-300">Terms of Service</a></div>
        </div>
      </div>
    </footer>
  );
}
