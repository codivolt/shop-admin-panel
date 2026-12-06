import { api } from '../../services/api';

export interface PageSeoRow {
  id: string;
  pageKey: string;
  title: string | null;
  description: string | null;
  updatedAt: string;
}

export function getPageSeo() {
  return api.get<PageSeoRow[]>('/seo-pages');
}

export function updatePageSeo(
  key: string,
  data: { title?: string; description?: string },
) {
  return api.put<PageSeoRow>(`/seo-pages/${key}`, data);
}
