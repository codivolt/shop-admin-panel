import { api } from '../../services/api';

export function getArticles(params?: any) {
  return api.get('/articles/all', { params });
}

export function getArticle(id: string) {
  return api.get(`/articles/${id}`);
}

export function createArticle(data: any) {
  return api.post('/articles', data);
}

export function updateArticle(id: string, data: any) {
  return api.put(`/articles/${id}`, data);
}

export function deleteArticle(id: string) {
  return api.delete(`/articles/${id}`);
}

export function uploadArticleImage(form: FormData, config?: any) {
  return api.post('/articles/upload-image', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
    ...config,
  });
}