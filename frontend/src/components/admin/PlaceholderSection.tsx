import { Construction } from 'lucide-react';

export function PlaceholderSection({ name }: { name: string }) {
  return (
    <div className="bg-white rounded-2xl border border-leaf-100 p-12 text-center">
      <div className="w-16 h-16 rounded-full bg-leaf-50 flex items-center justify-center mx-auto mb-4">
        <Construction className="w-8 h-8 text-leaf-300" />
      </div>
      <h3 className="font-display text-lg font-700 text-leaf-900 mb-1">{name}</h3>
      <p className="text-sm text-leaf-500 max-w-sm mx-auto">
        This section is part of the admin layout. Connect it to live data to start managing your store's {name.toLowerCase()}.
      </p>
    </div>
  );
}
