import { useEffect, useRef } from 'react';

type SEOProps = {
  title?: string;
  description?: string;
  keywords?: string;
  structuredData?: Record<string, unknown>;
};

export function SEO({ title, description, keywords, structuredData }: SEOProps) {
  const originalTitle = useRef<string | null>(null);
  useEffect(() => {
    if (originalTitle.current === null) originalTitle.current = document.title;
    if (title) document.title = title;
    const setMeta = (name: string, content: string) => {
      let tag = document.querySelector(`meta[name="${name}"]`);
      if (!tag) {
        tag = document.createElement('meta');
        tag.setAttribute('name', name);
        document.head.appendChild(tag);
      }
      tag.setAttribute('content', content);
    };
    if (description) setMeta('description', description);
    if (keywords) setMeta('keywords', keywords);
    let script = document.querySelector<HTMLScriptElement>('#page-structured-data');
    if (structuredData) {
      if (!script) {
        script = document.createElement('script');
        script.id = 'page-structured-data';
        script.type = 'application/ld+json';
        document.head.appendChild(script);
      }
      script.textContent = JSON.stringify(structuredData);
    }
    return () => {
      if (originalTitle.current !== null) document.title = originalTitle.current;
      if (structuredData) script?.remove();
    };
  }, [title, description, keywords, structuredData]);

  return null;
}
