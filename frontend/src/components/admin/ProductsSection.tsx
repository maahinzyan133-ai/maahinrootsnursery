import { useState, useMemo, useEffect } from 'react';
import { Plus, Search, Pencil, Trash2, X, Package } from 'lucide-react';
import type { Product } from '@/lib/models';
import { CATEGORIES, formatINR } from '@/lib/constants';
import { api } from '@/lib/api';
import { matchesProductSearch } from '@/lib/product-search';

type Props = {
  products: Product[];
  onSave: (p: Partial<Product> & { sku: string; name: string; category: string; price: number }) => Promise<boolean>;
  onDelete: (id: string) => Promise<boolean>;
};

type EditingProduct = Partial<Product> & { sku: string; name: string; category: string; price: number };
type CategoryRow = { id: string; name: string; parent_id: number | null };

const EMPTY: EditingProduct = {
  sku: '',
  name: '',
  category: CATEGORIES[0],
  subcategory: '',
  description: '',
  price: 0,
  sale_price: null,
  stock: 0,
  image_url: '',
  is_bestseller: false,
  is_active: true,
  light_needs: '',
  water_frequency: '',
  care_tips: '',
  difficulty: 'Easy',
};

export function ProductsSection({ products, onSave, onDelete }: Props) {
  const [categories, setCategories] = useState<CategoryRow[]>([]);
  const [categoryError, setCategoryError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All Categories');
  const [editing, setEditing] = useState<EditingProduct | null>(null);
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<Product | null>(null);

  useEffect(() => {
    api<CategoryRow[]>('categories')
      .then(setCategories)
      .catch((error: unknown) => setCategoryError(error instanceof Error ? error.message : 'Could not load categories.'));
  }, []);

  const filtered = useMemo(() => {
    let list = products;
    if (categoryFilter !== 'All Categories') {
      list = list.filter((p) => p.category === categoryFilter);
    }
    if (search.trim()) {
      list = list.filter((product) => matchesProductSearch(product, search));
    }
    return list;
  }, [products, search, categoryFilter]);

  const handleSave = async () => {
    if (!editing) return;
    setSaving(true);
    const ok = await onSave(editing);
    setSaving(false);
    if (ok) setEditing(null);
  };

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      {categoryError && <p className="rounded-xl bg-clay-50 p-3 text-sm text-clay-700">{categoryError}</p>}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-leaf-400" style={{ width: 18, height: 18 }} />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products by name, category, care, or SKU..."
            className="w-full pl-11 pr-4 py-2.5 bg-white border border-leaf-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-leaf-400"
          />
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="px-4 py-2.5 bg-white border border-leaf-200 rounded-xl text-sm font-500 text-leaf-800 focus:outline-none focus:ring-2 focus:ring-leaf-400"
        >
          <option>All Categories</option>
          {[...new Set([...CATEGORIES, ...categories.filter((category) => category.parent_id === null).map((category) => category.name)])].map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <button
          onClick={() => setEditing({ ...EMPTY })}
          className="flex items-center justify-center gap-2 px-4 py-2.5 bg-leaf-600 hover:bg-leaf-700 text-white text-sm font-600 rounded-xl transition-colors"
        >
          <Plus className="w-4.5 h-4.5" style={{ width: 18, height: 18 }} />
          Add Product
        </button>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-leaf-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-leaf-100 bg-leaf-50/50">
                <th className="text-left px-5 py-3 font-600 text-leaf-700">Product</th>
                <th className="text-left px-4 py-3 font-600 text-leaf-700 hidden sm:table-cell">SKU</th>
                <th className="text-left px-4 py-3 font-600 text-leaf-700">Price</th>
                <th className="text-left px-4 py-3 font-600 text-leaf-700 hidden md:table-cell">Stock</th>
                <th className="text-left px-4 py-3 font-600 text-leaf-700">Status</th>
                <th className="text-right px-5 py-3 font-600 text-leaf-700">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-leaf-50">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-16">
                    <Package className="w-10 h-10 text-leaf-200 mx-auto mb-2" />
                    <p className="text-sm text-leaf-500">No products found.</p>
                  </td>
                </tr>
              ) : (
                filtered.map((p) => (
                  <tr key={p.id} className="hover:bg-leaf-50/30 transition-colors">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <img src={p.image_url ?? ''} alt="" className="w-11 h-11 rounded-lg object-cover flex-shrink-0" />
                        <div className="min-w-0">
                          <p className="font-600 text-leaf-900 truncate">{p.name}</p>
                          <p className="text-xs text-leaf-500 sm:hidden">{p.sku}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-leaf-600 hidden sm:table-cell font-mono text-xs">{p.sku}</td>
                    <td className="px-4 py-3">
                      <span className="font-600 text-leaf-900">{formatINR(p.price)}</span>
                      {p.sale_price && (
                        <span className="block text-xs text-clay-600">{formatINR(p.sale_price)} sale</span>
                      )}
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell">
                      <span className={`font-600 ${p.stock === 0 ? 'text-clay-600' : p.stock <= 10 ? 'text-amber-600' : 'text-leaf-700'}`}>
                        {p.stock}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-600 ${p.is_active ? 'bg-leaf-100 text-leaf-700' : 'bg-leaf-100 text-leaf-400'}`}>
                        {p.is_active ? 'Active' : 'Hidden'}
                      </span>
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => setEditing({ ...p })}
                          className="w-8 h-8 flex items-center justify-center text-leaf-600 hover:bg-leaf-50 rounded-lg transition-colors"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setConfirmDelete(p)}
                          className="w-8 h-8 flex items-center justify-center text-clay-600 hover:bg-clay-50 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit/Add modal */}
      {editing && (
        <ProductModal
          product={editing}
          categories={categories}
          saving={saving}
          onClose={() => setEditing(null)}
          onChange={setEditing}
          onSave={handleSave}
        />
      )}

      {/* Delete confirm */}
      {confirmDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-leaf-950/50 backdrop-blur-sm" onClick={() => setConfirmDelete(null)} />
          <div className="relative bg-white rounded-2xl max-w-sm w-full p-6 animate-scale-in shadow-2xl">
            <div className="w-12 h-12 rounded-full bg-clay-100 flex items-center justify-center mb-4">
              <Trash2 className="w-6 h-6 text-clay-600" />
            </div>
            <h3 className="font-display text-lg font-700 text-leaf-900 mb-1">Delete product?</h3>
            <p className="text-sm text-leaf-600 mb-5">
              {confirmDelete.name} will be permanently removed from your catalog.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setConfirmDelete(null)}
                className="flex-1 py-2.5 border border-leaf-200 text-leaf-700 text-sm font-600 rounded-xl hover:bg-leaf-50"
              >
                Cancel
              </button>
              <button
                onClick={async () => {
                  await onDelete(confirmDelete.id);
                  setConfirmDelete(null);
                }}
                className="flex-1 py-2.5 bg-clay-600 hover:bg-clay-700 text-white text-sm font-600 rounded-xl"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function ProductModal({
  product, categories, saving, onClose, onChange, onSave,
}: {
  product: EditingProduct;
  categories: CategoryRow[];
  saving: boolean;
  onClose: () => void;
  onChange: (p: EditingProduct) => void;
  onSave: () => void;
}) {
  const isNew = !product.id;
  const set = (field: keyof EditingProduct, value: unknown) => onChange({ ...product, [field]: value });
  const rootCategories = categories.filter((category) => category.parent_id === null);
  const subcategories = categories.filter((category) => category.parent_id !== null
    && categories.some((parent) => parent.name === product.category && String(parent.id) === String(category.parent_id)));

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="absolute inset-0 bg-leaf-950/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-t-3xl sm:rounded-3xl max-w-2xl w-full max-h-[92vh] overflow-y-auto scrollbar-hide animate-scale-in shadow-2xl">
        <div className="flex items-center justify-between p-5 border-b border-leaf-100 sticky top-0 bg-white">
          <h3 className="font-display text-lg font-700 text-leaf-900">
            {isNew ? 'Add Product' : 'Edit Product'}
          </h3>
          <button onClick={onClose} className="w-9 h-9 flex items-center justify-center text-leaf-600 hover:bg-leaf-50 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 sm:p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Name" full>
              <input type="text" value={product.name} onChange={(e) => set('name', e.target.value)} className={inputCls} />
            </Field>
            <Field label="SKU">
              <input type="text" value={product.sku} onChange={(e) => set('sku', e.target.value)} className={inputCls} />
            </Field>
            <Field label="Category">
              <select value={product.category} onChange={(e) => onChange({ ...product, category: e.target.value, subcategory: '' })} className={inputCls}>
                {[...new Set([...CATEGORIES, ...rootCategories.map((category) => category.name)])].map((category) => <option key={category}>{category}</option>)}
              </select>
            </Field>
            <Field label="Price (₹)">
              <input type="number" value={product.price} onChange={(e) => set('price', Number(e.target.value))} className={inputCls} />
            </Field>
            <Field label="Sale Price (₹)" hint="Leave empty for no discount">
              <input type="number" value={product.sale_price ?? ''} onChange={(e) => set('sale_price', e.target.value ? Number(e.target.value) : null)} className={inputCls} />
            </Field>
            <Field label="Stock">
              <input type="number" value={product.stock} onChange={(e) => set('stock', Number(e.target.value))} className={inputCls} />
            </Field>
            <Field label="Image URL">
              <input type="text" value={product.image_url ?? ''} onChange={(e) => set('image_url', e.target.value)} className={inputCls} />
            </Field>
          </div>

          <Field label="Description" full>
            <textarea value={product.description ?? ''} onChange={(e) => set('description', e.target.value)} rows={3} className={inputCls} />
          </Field>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Subcategory">
              <select value={product.subcategory ?? ''} onChange={(e) => set('subcategory', e.target.value)} className={inputCls}>
                <option value="">None</option>
                {product.subcategory && !subcategories.some((category) => category.name === product.subcategory) && <option>{product.subcategory}</option>}
                {subcategories.map((category) => <option key={category.id}>{category.name}</option>)}
              </select>
            </Field>
            <Field label="Difficulty">
              <select value={product.difficulty ?? 'Easy'} onChange={(e) => set('difficulty', e.target.value)} className={inputCls}>
                <option>Easy</option><option>Medium</option><option>Hard</option>
              </select>
            </Field>
            <Field label="Sunlight requirements">
              <input type="text" value={product.light_needs ?? ''} onChange={(e) => set('light_needs', e.target.value)} className={inputCls} />
            </Field>
            <Field label="Watering frequency">
              <input type="text" value={product.water_frequency ?? ''} onChange={(e) => set('water_frequency', e.target.value)} className={inputCls} />
            </Field>
          </div>
          <Field label="Plant-care tips" full>
            <textarea value={product.care_tips ?? ''} onChange={(e) => set('care_tips', e.target.value)} rows={3} className={inputCls} />
          </Field>

          {product.image_url && (
            <img src={product.image_url} alt="Preview" className="w-full h-40 object-cover rounded-xl border border-leaf-100" />
          )}

          <div className="flex flex-wrap gap-4">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={product.is_bestseller ?? false} onChange={(e) => set('is_bestseller', e.target.checked)} className="w-4 h-4 accent-leaf-600" />
              <span className="text-sm font-500 text-leaf-700">Bestseller badge</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={product.is_active ?? true} onChange={(e) => set('is_active', e.target.checked)} className="w-4 h-4 accent-leaf-600" />
              <span className="text-sm font-500 text-leaf-700">Active (visible in shop)</span>
            </label>
          </div>
        </div>

        <div className="flex gap-3 p-5 border-t border-leaf-100 sticky bottom-0 bg-white">
          <button onClick={onClose} className="flex-1 py-2.5 border border-leaf-200 text-leaf-700 text-sm font-600 rounded-xl hover:bg-leaf-50">
            Cancel
          </button>
          <button
            onClick={onSave}
            disabled={saving || !product.name || !product.sku}
            className="flex-1 py-2.5 bg-leaf-600 hover:bg-leaf-700 disabled:opacity-50 text-white text-sm font-600 rounded-xl"
          >
            {saving ? 'Saving…' : isNew ? 'Add Product' : 'Save Changes'}
          </button>
        </div>
      </div>
    </div>
  );
}

const inputCls = "w-full px-3.5 py-2.5 bg-white border border-leaf-200 rounded-xl text-sm text-leaf-900 focus:outline-none focus:ring-2 focus:ring-leaf-400";

function Field({ label, hint, children, full }: { label: string; hint?: string; children: React.ReactNode; full?: boolean }) {
  return (
    <div className={full ? 'sm:col-span-2' : ''}>
      <label className="block text-xs font-600 text-leaf-700 mb-1.5">{label}</label>
      {children}
      {hint && <p className="text-xs text-leaf-400 mt-1">{hint}</p>}
    </div>
  );
}
