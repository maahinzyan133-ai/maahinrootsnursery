import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Check, Pencil, Plus, Trash2 } from 'lucide-react';
import { api } from '@/lib/api';
import type { Product, Review } from '@/lib/models';
import type { Order } from '@/lib/types';
import { formatINR } from '@/lib/constants';

type Props = { name: string; products: Product[] };
type BlogPost = {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string;
  image_url: string | null;
  video_url: string | null;
  language: string;
  is_published: boolean;
};
type DeliveryZone = {
  pincode: string;
  city: string;
  state: string;
  shipping_charge: number;
  is_serviceable: boolean;
};
type SiteSettings = Record<string, string>;
type Reports = {
  summary: { order_count: number; order_value: number };
  statuses: { status: Order['status']; count: number }[];
  top_products: { name: string; quantity: number }[];
};

const EMPTY_BLOG = { title: '', slug: '', excerpt: '', content: '', image_url: '', video_url: '', language: 'en', is_published: false };

export function AdminToolsSection({ name, products }: Props) {
  const [reviews, setReviews] = useState<(Review & { product_name: string; is_approved: boolean })[]>([]);
  const [blogs, setBlogs] = useState<BlogPost[]>([]);
  const [zones, setZones] = useState<DeliveryZone[]>([]);
  const [settings, setSettings] = useState<SiteSettings>({});
  const [reports, setReports] = useState<Reports | null>(null);
  const [blogForm, setBlogForm] = useState(EMPTY_BLOG);
  const [editingBlogId, setEditingBlogId] = useState<string | null>(null);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoInputKey, setVideoInputKey] = useState(0);
  const [zoneForm, setZoneForm] = useState({ pincode: '', city: '', state: '', shipping_charge: 49, is_serviceable: true });
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      if (name === 'Reviews') setReviews(await api('admin/reviews'));
      if (name === 'Blog') setBlogs(await api('admin/blogs'));
      if (name === 'Delivery') {
        const [loadedZones, loadedSettings] = await Promise.all([
          api<DeliveryZone[]>('admin/delivery-zones'),
          api<SiteSettings>('admin/settings'),
        ]);
        setZones(loadedZones);
        setSettings(loadedSettings);
      }
      if (name === 'Settings') setSettings(await api<SiteSettings>('admin/settings'));
      if (name === 'Reports') setReports(await api<Reports>('admin/reports'));
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : `Could not load ${name.toLowerCase()}.`);
    }
  }, [name]);

  useEffect(() => { void load(); }, [load]);

  const saveBlog = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setNotice(null);
    try {
      const body = new FormData();
      Object.entries(blogForm).forEach(([key, value]) => body.append(key, String(value)));
      if (videoFile) body.append('video', videoFile);
      await api(editingBlogId ? `admin/blogs/${editingBlogId}` : 'admin/blogs', {
        method: editingBlogId ? 'PATCH' : 'POST',
        body,
      });
      setBlogForm(EMPTY_BLOG);
      setEditingBlogId(null);
      setVideoFile(null);
      setVideoInputKey((key) => key + 1);
      setNotice('Blog post saved.');
      await load();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Could not save blog post.');
    }
  };

  const saveZone = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    try {
      await api(`admin/delivery-zones/${zoneForm.pincode}`, { method: 'PUT', body: zoneForm });
      setZoneForm({ pincode: '', city: '', state: '', shipping_charge: 49, is_serviceable: true });
      setNotice('Delivery PIN code saved.');
      await load();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Could not save delivery zone.');
    }
  };

  const saveSettings = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    try {
      await api('admin/settings', {
        method: 'PATCH',
        body: {
          base_shipping_charge: Number(settings.base_shipping_charge ?? 49),
          free_shipping_threshold: Number(settings.free_shipping_threshold ?? 499),
          all_india_delivery: settings.all_india_delivery === 'true' || settings.all_india_delivery === '1',
          whatsapp_number: settings.whatsapp_number ?? '',
          tagline: settings.tagline ?? '',
        },
      });
      setNotice('Store settings saved.');
      await load();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Could not save store settings.');
    }
  };

  const act = async (action: () => Promise<unknown>) => {
    setError(null);
    try {
      await action();
      await load();
    } catch (actionError) {
      setError(actionError instanceof Error ? actionError.message : 'The requested action failed.');
    }
  };

  return (
    <div className="space-y-5">
      {error && <p className="rounded-xl bg-clay-50 p-3 text-sm text-clay-700">{error}</p>}
      {notice && <p className="rounded-xl bg-leaf-50 p-3 text-sm text-leaf-700">{notice}</p>}

      {name === 'Reviews' && (
        <div className="space-y-3">
          {reviews.map((review) => (
            <article key={review.id} className="rounded-2xl border border-leaf-100 bg-white p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div><h3 className="font-700 text-leaf-900">{review.author_name} · {review.rating}/5</h3><p className="text-xs text-leaf-500">{review.product_name}</p></div>
                <span className={`rounded-full px-3 py-1 text-xs ${review.is_approved ? 'bg-leaf-100 text-leaf-700' : 'bg-amber-100 text-amber-700'}`}>{review.is_approved ? 'Published' : 'Pending moderation'}</span>
              </div>
              <p className="mt-3 text-sm text-leaf-700">{review.comment}</p>
              <div className="mt-4 flex gap-2">
                <button onClick={() => void act(() => api(`admin/reviews/${review.id}`, { method: 'PATCH', body: { is_approved: !review.is_approved } }))} className="inline-flex items-center gap-2 rounded-lg border border-leaf-200 px-3 py-2 text-sm text-leaf-700"><Check className="w-4 h-4" /> {review.is_approved ? 'Hide' : 'Approve'}</button>
                <button onClick={() => void act(() => api(`admin/reviews/${review.id}`, { method: 'DELETE' }))} className="inline-flex items-center gap-2 rounded-lg border border-clay-100 px-3 py-2 text-sm text-clay-600"><Trash2 className="w-4 h-4" /> Delete</button>
              </div>
            </article>
          ))}
          {!reviews.length && <EmptyState text="No customer reviews have been submitted yet." />}
        </div>
      )}

      {name === 'Blog' && (
        <>
          <form onSubmit={saveBlog} className="space-y-3 rounded-2xl border border-leaf-100 bg-white p-5">
            <h2 className="font-display text-lg font-700 text-leaf-900">{editingBlogId ? 'Edit article' : 'Create a plant-care article'}</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <input required value={blogForm.title} onChange={(event) => setBlogForm({ ...blogForm, title: event.target.value })} placeholder="Title" className="rounded-xl border border-leaf-200 px-3 py-2.5 text-sm" />
              <input required value={blogForm.slug} onChange={(event) => setBlogForm({ ...blogForm, slug: event.target.value.toLowerCase().replace(/[^a-z0-9-]+/g, '-') })} placeholder="url-friendly-slug" className="rounded-xl border border-leaf-200 px-3 py-2.5 text-sm" />
              <input value={blogForm.excerpt} onChange={(event) => setBlogForm({ ...blogForm, excerpt: event.target.value })} placeholder="Short excerpt" className="rounded-xl border border-leaf-200 px-3 py-2.5 text-sm" />
              <input value={blogForm.image_url} onChange={(event) => setBlogForm({ ...blogForm, image_url: event.target.value })} placeholder="Cover image URL" className="rounded-xl border border-leaf-200 px-3 py-2.5 text-sm" />
            </div>
            <label className="block space-y-2 text-sm text-leaf-700">
              <span>Video file (MP4, MOV, or WebM; up to 50 MB)</span>
              <input
                key={videoInputKey}
                type="file"
                accept="video/mp4,video/quicktime,video/webm,.mp4,.mov,.webm"
                onChange={(event) => setVideoFile(event.target.files?.[0] ?? null)}
                className="block w-full rounded-xl border border-leaf-200 px-3 py-2 text-sm"
              />
            </label>
            {videoFile && <p className="text-xs text-leaf-600">Selected video: {videoFile.name}</p>}
            {blogForm.video_url && !videoFile && (
              <div className="space-y-2">
                <video src={blogForm.video_url} controls preload="metadata" className="max-h-64 w-full rounded-xl bg-black" />
                <button type="button" onClick={() => setBlogForm({ ...blogForm, video_url: '' })} className="text-sm text-clay-600">Remove current video</button>
              </div>
            )}
            <div className="flex flex-wrap items-center gap-4">
              <select value={blogForm.language} onChange={(event) => setBlogForm({ ...blogForm, language: event.target.value })} className="rounded-xl border border-leaf-200 px-3 py-2 text-sm"><option value="en">English</option><option value="hi">Hindi</option><option value="bn">Bengali</option></select>
              <label className="flex items-center gap-2 text-sm text-leaf-700"><input type="checkbox" checked={blogForm.is_published} onChange={(event) => setBlogForm({ ...blogForm, is_published: event.target.checked })} /> Publish</label>
            </div>
            <textarea required rows={6} value={blogForm.content} onChange={(event) => setBlogForm({ ...blogForm, content: event.target.value })} placeholder="Article content" className="w-full rounded-xl border border-leaf-200 px-3 py-2.5 text-sm" />
            <div className="flex gap-2">
              <button className="inline-flex items-center gap-2 rounded-xl bg-leaf-600 px-4 py-2.5 text-sm font-600 text-white"><Plus className="w-4 h-4" /> Save article</button>
              {editingBlogId && <button type="button" onClick={() => { setEditingBlogId(null); setBlogForm(EMPTY_BLOG); setVideoFile(null); setVideoInputKey((key) => key + 1); }} className="rounded-xl border px-4 py-2.5 text-sm">Cancel edit</button>}
            </div>
          </form>
          <div className="space-y-3">
            {blogs.map((blog) => (
              <div key={blog.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-leaf-100 bg-white p-4">
                <div><p className="font-700 text-leaf-900">{blog.title}</p><p className="text-xs text-leaf-500">/{blog.slug} · {blog.language} · {blog.is_published ? 'Published' : 'Draft'}</p></div>
                <div className="flex gap-2">
                  <button onClick={() => { setEditingBlogId(blog.id); setBlogForm({ ...blog, excerpt: blog.excerpt ?? '', image_url: blog.image_url ?? '', video_url: blog.video_url ?? '' }); setVideoFile(null); setVideoInputKey((key) => key + 1); }} aria-label={`Edit ${blog.title}`} className="rounded-lg border p-2 text-leaf-700"><Pencil className="w-4 h-4" /></button>
                  <button onClick={() => void act(() => api(`admin/blogs/${blog.id}`, { method: 'DELETE' }))} aria-label={`Delete ${blog.title}`} className="rounded-lg border p-2 text-clay-600"><Trash2 className="w-4 h-4" /></button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {name === 'Delivery' && (
        <>
          <form onSubmit={saveSettings} className="grid gap-3 rounded-2xl border border-leaf-100 bg-white p-5 sm:grid-cols-3">
            <label className="text-sm text-leaf-700">Default shipping charge (₹)<input type="number" min={0} value={settings.base_shipping_charge ?? '49'} onChange={(event) => setSettings({ ...settings, base_shipping_charge: event.target.value })} className="mt-1 w-full rounded-xl border border-leaf-200 px-3 py-2" /></label>
            <label className="text-sm text-leaf-700">Free shipping from (₹)<input type="number" min={0} value={settings.free_shipping_threshold ?? '499'} onChange={(event) => setSettings({ ...settings, free_shipping_threshold: event.target.value })} className="mt-1 w-full rounded-xl border border-leaf-200 px-3 py-2" /></label>
            <label className="flex items-center gap-2 text-sm text-leaf-700"><input type="checkbox" checked={settings.all_india_delivery === '1' || settings.all_india_delivery === 'true'} onChange={(event) => setSettings({ ...settings, all_india_delivery: String(event.target.checked) })} /> Enable default all-India delivery</label>
            <button className="rounded-xl bg-leaf-600 px-4 py-2.5 text-sm font-600 text-white sm:col-span-3">Save shipping rules</button>
          </form>
          <form onSubmit={saveZone} className="grid gap-3 rounded-2xl border border-leaf-100 bg-white p-5 sm:grid-cols-2 lg:grid-cols-5">
            <input required maxLength={6} pattern="\d{6}" value={zoneForm.pincode} onChange={(event) => setZoneForm({ ...zoneForm, pincode: event.target.value })} placeholder="6-digit PIN" className="rounded-xl border border-leaf-200 px-3 py-2.5 text-sm" />
            <input required value={zoneForm.city} onChange={(event) => setZoneForm({ ...zoneForm, city: event.target.value })} placeholder="City" className="rounded-xl border border-leaf-200 px-3 py-2.5 text-sm" />
            <input required value={zoneForm.state} onChange={(event) => setZoneForm({ ...zoneForm, state: event.target.value })} placeholder="State" className="rounded-xl border border-leaf-200 px-3 py-2.5 text-sm" />
            <input required type="number" min={0} value={zoneForm.shipping_charge} onChange={(event) => setZoneForm({ ...zoneForm, shipping_charge: Number(event.target.value) })} aria-label="PIN-specific shipping charge" className="rounded-xl border border-leaf-200 px-3 py-2.5 text-sm" />
            <button className="rounded-xl bg-leaf-600 px-4 py-2.5 text-sm font-600 text-white">Save PIN rule</button>
          </form>
          <div className="overflow-x-auto rounded-2xl border border-leaf-100 bg-white">
            <table className="w-full text-sm"><thead><tr className="bg-leaf-50 text-left"><th className="p-3">PIN</th><th className="p-3">City / State</th><th className="p-3">Shipping</th><th className="p-3">Serviceable</th><th className="p-3">Action</th></tr></thead><tbody>
              {zones.map((zone) => <tr key={zone.pincode} className="border-t border-leaf-50"><td className="p-3">{zone.pincode}</td><td className="p-3">{zone.city}, {zone.state}</td><td className="p-3">{formatINR(zone.shipping_charge)}</td><td className="p-3">{zone.is_serviceable ? 'Yes' : 'No'}</td><td className="p-3"><button onClick={() => void act(() => api(`admin/delivery-zones/${zone.pincode}`, { method: 'DELETE' }))} className="text-clay-600">Remove</button></td></tr>)}
            </tbody></table>
            {!zones.length && <p className="p-5 text-sm text-leaf-500">No PIN-specific overrides configured. The default all-India setting applies.</p>}
          </div>
        </>
      )}

      {name === 'Settings' && (
        <form onSubmit={saveSettings} className="max-w-2xl space-y-4 rounded-2xl border border-leaf-100 bg-white p-6">
          <label className="block text-sm text-leaf-700">Brand tagline<input value={settings.tagline ?? ''} onChange={(event) => setSettings({ ...settings, tagline: event.target.value })} className="mt-1 w-full rounded-xl border border-leaf-200 px-3 py-2.5" /></label>
          <label className="block text-sm text-leaf-700">WhatsApp business number (country code + number)<input value={settings.whatsapp_number ?? ''} onChange={(event) => setSettings({ ...settings, whatsapp_number: event.target.value })} className="mt-1 w-full rounded-xl border border-leaf-200 px-3 py-2.5" /></label>
          <button className="rounded-xl bg-leaf-600 px-5 py-2.5 text-sm font-600 text-white">Save settings</button>
        </form>
      )}

      {name === 'Reports' && reports && (
        <div className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <Metric label="Total orders" value={String(reports.summary.order_count)} />
            <Metric label="Non-cancelled order value" value={formatINR(Number(reports.summary.order_value))} />
          </div>
          <div className="grid gap-5 md:grid-cols-2">
            <div className="rounded-2xl border border-leaf-100 bg-white p-5"><h2 className="font-700 text-leaf-900 mb-3">Orders by status</h2>{reports.statuses.map((row) => <p key={row.status} className="flex justify-between py-2 text-sm"><span>{row.status}</span><strong>{row.count}</strong></p>)}</div>
            <div className="rounded-2xl border border-leaf-100 bg-white p-5"><h2 className="font-700 text-leaf-900 mb-3">Top-selling products</h2>{reports.top_products.map((row) => <p key={row.name} className="flex justify-between py-2 text-sm"><span>{row.name}</span><strong>{row.quantity} units</strong></p>)}</div>
          </div>
        </div>
      )}

      {name === 'Plant Care' && (
        <div className="overflow-x-auto rounded-2xl border border-leaf-100 bg-white">
          <div className="p-5"><h2 className="font-display text-lg font-700 text-leaf-900">Product care guides</h2><p className="text-sm text-leaf-500">Edit sunlight, watering, difficulty and care tips in Products → Edit. Published care information appears on product details.</p></div>
          <table className="w-full text-sm"><thead><tr className="bg-leaf-50 text-left"><th className="p-3">Plant</th><th className="p-3">Light</th><th className="p-3">Water</th><th className="p-3">Difficulty</th><th className="p-3">Care tips</th></tr></thead><tbody>
            {products.map((product) => <tr key={product.id} className="border-t border-leaf-50"><td className="p-3 font-600">{product.name}</td><td className="p-3">{product.light_needs || '—'}</td><td className="p-3">{product.water_frequency || '—'}</td><td className="p-3">{product.difficulty || '—'}</td><td className="p-3">{product.care_tips || '—'}</td></tr>)}
          </tbody></table>
        </div>
      )}
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return <div className="rounded-2xl border border-leaf-100 bg-white p-5"><p className="text-sm text-leaf-500">{label}</p><p className="font-display text-2xl font-700 text-leaf-900 mt-1">{value}</p></div>;
}

function EmptyState({ text }: { text: string }) {
  return <p className="rounded-2xl border border-leaf-100 bg-white p-8 text-center text-sm text-leaf-500">{text}</p>;
}
