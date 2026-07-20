/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

const getAuthToken = (): string | null => {
  return localStorage.getItem('sigma_clinic_token');
};

const getUserId = (): string => {
  return localStorage.getItem('sigma_clinic_user_id') || 'usr_anonymous';
};

const getHeaders = (customHeaders: Record<string, string> = {}): Record<string, string> => {
  const token = getAuthToken();
  const userId = getUserId();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'x-user-id': userId,
    ...customHeaders,
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
};

export const api = {
  get: async <T>(endpoint: string): Promise<T> => {
    const response = await fetch(endpoint, {
      method: 'GET',
      headers: getHeaders(),
    });
    if (!response.ok) {
      const err = await response.json().catch(() => ({ message: 'Terjadi kesalahan sistem' }));
      throw new Error(err.message || 'Gagal mengambil data');
    }
    return response.json() as Promise<T>;
  },

  post: async <T, R = any>(endpoint: string, body: R): Promise<T> => {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(body),
    });
    if (!response.ok) {
      const err = await response.json().catch(() => ({ message: 'Terjadi kesalahan sistem' }));
      throw new Error(err.message || 'Gagal menyimpan data');
    }
    return response.json() as Promise<T>;
  },

  put: async <T, R = any>(endpoint: string, body: R): Promise<T> => {
    const response = await fetch(endpoint, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(body),
    });
    if (!response.ok) {
      const err = await response.json().catch(() => ({ message: 'Terjadi kesalahan sistem' }));
      throw new Error(err.message || 'Gagal memperbarui data');
    }
    return response.json() as Promise<T>;
  },

  delete: async <T>(endpoint: string): Promise<T> => {
    const response = await fetch(endpoint, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    if (!response.ok) {
      const err = await response.json().catch(() => ({ message: 'Terjadi kesalahan sistem' }));
      throw new Error(err.message || 'Gagal menghapus data');
    }
    return response.json() as Promise<T>;
  }
};
