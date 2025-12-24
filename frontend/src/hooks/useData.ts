import { useState, useEffect, useCallback } from 'react';
import { PasswordEntryList, Category } from '@/types';
import { passwordsApi, categoriesApi } from '@/services/api';

export const usePasswords = (search?: string, categoryId?: number) => {
  const [passwords, setPasswords] = useState<PasswordEntryList[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPasswords = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await passwordsApi.getAll(search || undefined, categoryId);
      setPasswords(data);
    } catch (err) {
      setError('Error al cargar las contraseñas');
    } finally {
      setLoading(false);
    }
  }, [search, categoryId]);

  useEffect(() => {
    fetchPasswords();
  }, [fetchPasswords]);

  return { passwords, loading, error, refetch: fetchPasswords };
};

export const useCategories = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await categoriesApi.getAll();
      setCategories(data);
    } catch (err) {
      setError('Error al cargar las categorías');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  return { categories, loading, error, refetch: fetchCategories };
};

export const usePasswordActions = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const deletePassword = async (id: number) => {
    try {
      setLoading(true);
      setError(null);
      await passwordsApi.delete(id);
      return true;
    } catch (err) {
      setError('Error al eliminar la contraseña');
      return false;
    } finally {
      setLoading(false);
    }
  };

  return { deletePassword, loading, error };
};
