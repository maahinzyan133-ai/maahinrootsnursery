import { useEffect, useState, type FormEvent } from 'react';
import { Plus, Tags, Trash2 } from 'lucide-react';
import type { Product } from '@/lib/models';
import { api } from '@/lib/api';

type CategoryRow = { id: string; name: string; parent_id: number | null; is_active: boolean };
type Props = { products: Product[] };

export function CategoriesSection({ products }: Props) {
  const [categories, setCategories] = useState<CategoryRow[]>([]);
  const [name, setName] = useState('');
  const [parentId, setParentId] = useState('');
  const [error, setError] = useState<string | null>(null);

  const load = () => api<CategoryRow[]>('categories', { query: { admin: '1' } }).then(setCategories);
  useEffect(() => { load().catch((loadError: unknown) => setError(loadError instanceof Error ? loadError.message : 'Could not load categories.')); }, []);

  const addCategory = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    try {
      await api<CategoryRow>('admin/categories', {
        method: 'POST',
        body: { name: name.trim(), parent_id: parentId ? Number(parentId) : null },
      });
      setName('');
      setParentId('');
      await load();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Could not add category.');
    }
  };

  const setCategoryActive = async (category: CategoryRow) => {
    try {
      await api<{ updated: boolean }>(`admin/categories/${category.id}`, {
        method: 'PATCH',
        body: { is_active: !category.is_active },
      });
      await load();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Could not update category.');
    }
  };

  const deleteCategory = async (category: CategoryRow) => {
    setError(null);
    try {
      await api<{ deleted: boolean }>(`admin/categories/${category.id}`, { method: 'DELETE' });
      await load();
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : 'Could not delete category.');
    }
  };

  return (
    <div className="space-y-5">
      <form onSubmit={addCategory} className="flex gap-2">
        <input value={name} onChange={(event) => setName(event.target.value)} required maxLength={100} placeholder="New category name" className="flex-1 rounded-xl border border-leaf-200 bg-white px-4 py-2.5 text-sm" />
        <select value={parentId} onChange={(event) => setParentId(event.target.value)} aria-label="Parent category" className="rounded-xl border border-leaf-200 bg-white px-3 py-2.5 text-sm">
          <option value="">Top-level category</option>
          {categories.filter((category) => category.parent_id === null).map((category) => <option key={category.id} value={category.id}>Subcategory of {category.name}</option>)}
        </select>
        <button className="inline-flex items-center gap-2 rounded-xl bg-leaf-600 px-4 py-2.5 text-sm font-600 text-white"><Plus className="w-4 h-4" /> Add</button>
      </form>
      {error && <p className="rounded-xl bg-clay-50 p-3 text-sm text-clay-700">{error}</p>}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {categories.map((category) => {
          const items = products.filter((product) => product.category === category.name);
          const units = items.reduce((sum, product) => sum + product.stock, 0);
          return (
            <div key={category.id} className="bg-white rounded-2xl border border-leaf-100 p-5">
              <div className="flex items-start justify-between gap-3 mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl bg-leaf-100 text-leaf-700 flex items-center justify-center"><Tags className="w-5 h-5" /></div>
                  <div><h3 className="font-display font-700 text-leaf-900">{category.name}</h3><p className="text-xs text-leaf-500">{category.parent_id ? `Subcategory · ${categories.find((parent) => Number(parent.id) === category.parent_id)?.name ?? 'Parent category'}` : 'Top-level category'} · {items.length} products · {units} units</p></div>
                </div>
                <button onClick={() => deleteCategory(category)} aria-label={`Delete ${category.name}`} className="text-clay-600 hover:bg-clay-50 rounded-lg p-2"><Trash2 className="w-4 h-4" /></button>
              </div>
              <label className="flex items-center justify-between text-sm text-leaf-600">
                Visible in shop
                <input type="checkbox" checked={category.is_active} onChange={() => setCategoryActive(category)} className="h-4 w-4 accent-leaf-600" />
              </label>
            </div>
          );
        })}
      </div>
    </div>
  );
}
