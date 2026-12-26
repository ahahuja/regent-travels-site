import type { MetadataRoute } from 'next';
import { site } from '@/data/site';

// Nothing is blocked here on purpose: until launch each page says noindex itself, and search engines have to read a page to see that.
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: '*', allow: '/' }, sitemap: `${site.url}/sitemap.xml` };
}
