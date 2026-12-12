import { useCallback, useEffect, useState } from 'react';
import { apiRequest } from '../api/client';

export function useResource(endpoint, queryParams = {}) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const queryString = new URLSearchParams(
    Object.entries(queryParams).filter(([, v]) => v !== undefined && v !== '' && v !== 'all')
  ).toString();

  const fetchItems = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const path = queryString ? `${endpoint}?${queryString}` : endpoint;
      const data = await apiRequest(path);
      setItems(data.items || []);
    } catch (err) {
      setError(err.message || 'Failed to load records');
    } finally {
      setLoading(false);
    }
  }, [endpoint, queryString]);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  const createItem = async (payload) => {
    const data = await apiRequest(endpoint, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    await fetchItems();
    return data.item;
  };

  const updateItem = async (id, payload) => {
    const data = await apiRequest(`${endpoint}/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
    await fetchItems();
    return data.item;
  };

  const deleteItem = async (id) => {
    await apiRequest(`${endpoint}/${id}`, { method: 'DELETE' });
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  return {
    items,
    setItems,
    loading,
    error,
    refresh: fetchItems,
    createItem,
    updateItem,
    deleteItem,
  };
}
