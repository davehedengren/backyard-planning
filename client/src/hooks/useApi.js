import { useCallback } from 'react';

export function useApi() {
  const request = useCallback(async (url, options = {}) => {
    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers
      }
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Request failed' }));
      throw new Error(error.error || 'Request failed');
    }

    return response.json();
  }, []);

  const get = useCallback((url) => request(url), [request]);

  const post = useCallback((url, data) => request(url, {
    method: 'POST',
    body: JSON.stringify(data)
  }), [request]);

  const put = useCallback((url, data) => request(url, {
    method: 'PUT',
    body: JSON.stringify(data)
  }), [request]);

  const del = useCallback((url) => request(url, {
    method: 'DELETE'
  }), [request]);

  return { get, post, put, delete: del };
}
