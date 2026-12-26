import { useEffect } from 'react';

type SEOProps = {
  title?: string;
  description?: string;
  keywords?: string;
  canonicalUrl?: string;
  image?: string;
  type?: string;
  structuredData?: Record<string, unknown>;
};

export function SEO({ title, description, keywords, canonicalUrl, image, type, structuredData }: SEOProps) {
  useEffect(() => {
    const previousTitle = document.title;
    if (title) document.title = title;
    const restore: (() => void)[] = [];
    const setMeta = (attribute: 'name' | 'property', key: string, content: string | undefined) => {
      if (content === undefined) return;
      let tag = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`);
      const created = !tag;
      if (!tag) {
        tag = document.createElement('meta');
        tag.setAttribute(attribute, key);
        document.head.appendChild(tag);
      }
      const previousContent = tag.getAttribute('content');
      tag.setAttribute('content', content);
      restore.push(() => {
        if (created) tag?.remove();
        else if (previousContent === null) tag?.removeAttribute('content');
        else tag?.setAttribute('content', previousContent);
      });
    };
    const setCanonical = (href: string | undefined) => {
      if (href === undefined) return;
      let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
      const created = !link;
      if (!link) {
        link = document.createElement('link');
        link.rel = 'canonical';
        document.head.appendChild(link);
      }
      const previousHref = link.getAttribute('href');
      link.href = href;
      restore.push(() => {
        if (created) link?.remove();
        else if (previousHref === null) link?.removeAttribute('href');
        else link?.setAttribute('href', previousHref);
      });
    };

    setMeta('name', 'description', description);
    setMeta('name', 'keywords', keywords);
    setCanonical(canonicalUrl);
    setMeta('property', 'og:title', title);
    setMeta('property', 'og:description', description);
    setMeta('property', 'og:url', canonicalUrl);
    setMeta('property', 'og:type', type);
    setMeta('property', 'og:image', image);
    setMeta('name', 'twitter:title', title);
    setMeta('name', 'twitter:description', description);
    setMeta('name', 'twitter:image', image);

    let script = document.querySelector<HTMLScriptElement>('#page-structured-data');
    const createdScript = Boolean(structuredData && !script);
    const previousScriptContent = script?.textContent;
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
      if (title) document.title = previousTitle;
      restore.reverse().forEach((restoreValue) => restoreValue());
      if (structuredData) {
        if (createdScript) script?.remove();
        else if (script && previousScriptContent !== undefined) script.textContent = previousScriptContent;
      }
    };
  }, [title, description, keywords, canonicalUrl, image, type, structuredData]);

  return null;
}
