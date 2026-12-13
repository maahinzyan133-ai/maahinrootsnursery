import { useEffect, useState } from 'react';
import { ArrowLeft, Leaf, MessageCircle } from 'lucide-react';
import { api } from '@/lib/api';
import { SEO } from '@/components/SEO';
import { useStoreSettings, whatsappHref } from '@/lib/useStoreSettings';

type BlogPost = {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string;
  image_url: string | null;
  video_url: string | null;
  language: string;
  created_at: string;
};

type Props = { path: string; onBack: () => void };

const pages: Record<string, { title: string; paragraphs: string[] }> = {
  '/about': {
    title: 'About Maahin Roots Nursery',
    paragraphs: ['Maahin Roots Nursery helps bring nature into homes and gardens with a curated selection of indoor and outdoor plants, flowering varieties, fruit and vegetable plants, and gardening essentials.', 'Our team shares practical plant-care guidance so every gardener can choose plants that suit their space and experience.'],
  },
  '/contact': {
    title: 'Contact Us',
    paragraphs: ['Need help choosing a plant or checking delivery availability? Contact our nursery team on WhatsApp or by phone.', 'We can help with product questions, plant-care guidance, and order status.'],
  },
  '/plant-care': {
    title: 'Plant Care Guide',
    paragraphs: ['Water when the top layer of soil feels dry, and make sure pots have suitable drainage.', 'Match each plant to its light needs: keep shade-loving plants away from harsh direct sun, and provide bright light to sun-loving varieties.', 'Use well-draining soil and follow the plant-specific fertilizer recommendations. Adjust watering and feeding with seasonal temperature and growth.'],
  },
  '/privacy': {
    title: 'Privacy Policy',
    paragraphs: ['Guest orders collect only the name, mobile number, and delivery details needed to fulfil and support the order. The website does not create customer accounts or passwords.', 'Newsletter email addresses are collected only when a visitor subscribes. Contact the nursery to request help with your information.'],
  },
  '/terms': {
    title: 'Terms & Conditions',
    paragraphs: ['Product availability, prices, and delivery estimates may change. Orders are confirmed subject to stock and delivery serviceability.', 'Plant appearance can vary naturally by season and growth. Please contact the nursery promptly if an order arrives damaged.'],
  },
  '/shipping': {
    title: 'Shipping Policy',
    paragraphs: ['Delivery availability and shipping charges are checked using the delivery PIN code. Delivery estimates depend on courier coverage, weather, and plant handling requirements.', 'The nursery will contact the customer using the mobile number supplied with the guest order if additional delivery information is needed.'],
  },
  '/returns': {
    title: 'Return & Refund Policy',
    paragraphs: ['Plants are perishable products. If an order arrives damaged or incorrect, contact the nursery with the order number and clear photos as soon as possible.', 'The nursery will review the issue and provide an appropriate resolution. Refund and replacement eligibility is confirmed by the nursery.'],
  },
};

export function ContentPage({ path, onBack }: Props) {
  const settings = useStoreSettings();
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [error, setError] = useState<string | null>(null);
  const isBlog = path === '/blog' || path.startsWith('/blog/');
  const slug = path.startsWith('/blog/') ? path.slice('/blog/'.length) : '';
  const post = posts.find((item) => item.slug === slug);
  const page = pages[path] ?? pages['/about'];

  useEffect(() => {
    if (!isBlog) return;
    api<BlogPost[]>('blogs').then(setPosts).catch((loadError: unknown) => {
      setError(loadError instanceof Error ? loadError.message : 'Could not load plant-care articles.');
    });
  }, [isBlog]);

  const title = isBlog ? post?.title ?? 'Plant Care Blog' : page.title;

  return (
    <main className="min-h-screen bg-leaf-50/30">
      <SEO title={`${title} | Maahin Roots Nursery`} description="Plant care tips, nursery news and helpful information from Maahin Roots Nursery." />
      <section className="bg-gradient-to-r from-leaf-800 to-leaf-950 text-white">
        <div className="max-w-5xl mx-auto px-4 py-12">
          <button onClick={onBack} className="inline-flex items-center gap-2 text-sm text-leaf-100 hover:text-white mb-5">
            <ArrowLeft className="w-4 h-4" /> Back to shop
          </button>
          <p className="uppercase tracking-widest text-xs text-sun-300 mb-2">Maahin Roots Nursery</p>
          <h1 className="font-display text-3xl sm:text-5xl font-700">{title}</h1>
        </div>
      </section>
      <section className="max-w-5xl mx-auto px-4 py-10">
        {isBlog ? (
          error ? <p className="text-coral-600">{error}</p> : post ? (
            <article className="max-w-3xl mx-auto bg-white border border-leaf-100 rounded-2xl p-6 sm:p-10">
              {post.image_url && <img src={post.image_url} alt={post.title} className="w-full max-h-96 object-cover rounded-xl mb-6" />}
              {post.video_url && <video src={post.video_url} controls playsInline preload="metadata" className="mb-6 max-h-[32rem] w-full rounded-xl bg-black" />}
              {post.excerpt && <p className="text-lg text-leaf-600 mb-6">{post.excerpt}</p>}
              <div className="whitespace-pre-wrap leading-8 text-leaf-800">{post.content}</div>
            </article>
          ) : (
            <div className="grid gap-5 md:grid-cols-2">
              {posts.map((item) => (
                <a key={item.id} href={`/blog/${item.slug}`} className="bg-white rounded-2xl border border-leaf-100 overflow-hidden hover:shadow-lg">
                  {item.image_url && <img src={item.image_url} alt={item.title} className="w-full h-52 object-cover" />}
                  {!item.image_url && item.video_url && <div className="flex h-52 items-center justify-center bg-leaf-100 text-leaf-700">Video article</div>}
                  <div className="p-5">
                    <p className="text-xs text-leaf-500 mb-2">{new Date(item.created_at).toLocaleDateString('en-IN')}</p>
                    <h2 className="font-display text-xl font-700 text-leaf-900">{item.title}</h2>
                    <p className="text-sm text-leaf-600 mt-2">{item.excerpt}</p>
                  </div>
                </a>
              ))}
              {!posts.length && !error && <p className="text-leaf-600">New plant-care articles will appear here soon.</p>}
            </div>
          )
        ) : (
          <article className="max-w-3xl mx-auto bg-white border border-leaf-100 rounded-2xl p-6 sm:p-10">
            <Leaf className="w-9 h-9 text-leaf-600 mb-5" />
            {page.paragraphs.map((paragraph) => <p key={paragraph} className="text-leaf-700 leading-7 mb-4">{paragraph}</p>)}
            {path === '/contact' && <a href={whatsappHref(settings.whatsapp_number)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-xl bg-[#168c45] px-5 py-3 text-white font-600"><MessageCircle className="w-4 h-4" /> WhatsApp us</a>}
          </article>
        )}
      </section>
    </main>
  );
}
