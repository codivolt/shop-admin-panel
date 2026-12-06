import { api } from '../../services/api';

export function getUsers(params?: any) {
  return api.get('/users', { params });
}

export function getUser(id: string) {
  return api.get(`/users/${id}`);
}

export function getUserAddresses(id: string) {
  return api.get(`/users/${id}/addresses`);
}

export function createUser(data: any) {
  return api.post('/users', data);
}

export function updateUser(id: string, data: any) {
  return api.put(`/users/${id}`, data);
}

export function deleteUser(id: string) {
  return api.delete(`/users/${id}`);
}

export function uploadUserAvatar(form: FormData) {
  return api.post('/users/upload-avatar', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
}