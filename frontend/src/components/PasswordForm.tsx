import React, { useState, useEffect } from 'react';
import { X, Eye, EyeOff, Save, Plus } from 'lucide-react';
import { passwordsApi, categoriesApi } from '@/services/api';
import { PasswordEntry, Category, PasswordEntryCreate } from '@/types';

interface PasswordFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  editingPassword?: PasswordEntry | null;
  onShowToast?: (message: string, type?: 'success' | 'error' | 'info' | 'warning') => void;
}

const PasswordForm: React.FC<PasswordFormProps> = ({
  isOpen,
  onClose,
  onSuccess,
  editingPassword,
  onShowToast,
}) => {
  const [formData, setFormData] = useState<PasswordEntryCreate>({
    plataforma: '',
    username: '',
    password_encriptada: '',
    categoria: undefined,
  });
  const [categories, setCategories] = useState<Category[]>([]);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{[key: string]: string}>({});
  const [showCreateCategory, setShowCreateCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');

  const isEditing = !!editingPassword;

  useEffect(() => {
    if (isOpen) {
      fetchCategories();
      if (editingPassword) {
        setFormData({
          plataforma: editingPassword.plataforma,
          username: editingPassword.username,
          password_encriptada: editingPassword.password_encriptada || '',
          categoria: typeof editingPassword.categoria === 'number' ? editingPassword.categoria : editingPassword.categoria?.id,
        });
      } else {
        setFormData({
          plataforma: '',
          username: '',
          password_encriptada: '',
          categoria: undefined,
        });
      }
      setErrors({});
    }
  }, [isOpen, editingPassword]);

  const fetchCategories = async () => {
    try {
      const data = await categoriesApi.getAll();
      setCategories(data);
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const handleCreateCategory = async () => {
    if (!newCategoryName.trim()) return;

    try {
      await categoriesApi.create({ name: newCategoryName });
      
      // Refrescar la lista completa de categorías para obtener los IDs
      const updatedCategories = await categoriesApi.getAll();
      setCategories(updatedCategories);
      
      // Buscar la categoría recién creada por nombre y seleccionarla
      const newCategory = updatedCategories.find(cat => cat.name === newCategoryName.trim());
      if (newCategory) {
        setFormData(prevFormData => ({
          ...prevFormData,
          categoria: newCategory.id
        }));
      }
      
      setNewCategoryName('');
      setShowCreateCategory(false);
      onShowToast?.('✓ Categoría creada correctamente', 'success');
    } catch (error) {
      console.error('Error creating category:', error);
      onShowToast?.('Error al crear la categoría', 'error');
    }
  };

  const validateForm = () => {
    const newErrors: {[key: string]: string} = {};

    if (!formData.plataforma.trim()) {
      newErrors.plataforma = 'La plataforma es requerida';
    }

    if (!formData.username.trim()) {
      newErrors.username = 'El usuario es requerido';
    }

    if (!formData.password_encriptada.trim()) {
      newErrors.password_encriptada = 'La contraseña es requerida';
    }

    return newErrors;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const validationErrors = validateForm();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setLoading(true);
    setErrors({});

    try {
      if (isEditing && editingPassword) {
        await passwordsApi.update(editingPassword.id, formData);
        onShowToast?.('✓ Contraseña actualizada correctamente', 'success');
      } else {
        await passwordsApi.create(formData);
        onShowToast?.('✓ Contraseña creada correctamente', 'success');
      }
      onSuccess();
      onClose();
    } catch (err: any) {
      const serverErrors: {[key: string]: string} = {};
      if (err.response?.data) {
        Object.keys(err.response.data).forEach(key => {
          if (Array.isArray(err.response.data[key])) {
            serverErrors[key] = err.response.data[key][0];
          } else {
            serverErrors[key] = err.response.data[key];
          }
        });
      } else {
        serverErrors.general = isEditing ? 'Error al actualizar la contraseña' : 'Error al crear la contraseña';
      }
      setErrors(serverErrors);
      onShowToast?.(serverErrors.general || 'Error al procesar la solicitud', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: name === 'categoria' ? (value ? Number(value) : undefined) : value,
    });
    
    if (errors[name]) {
      setErrors({
        ...errors,
        [name]: '',
      });
    }
  };

  const generatePassword = () => {
    const length = 16;
    const charset = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*';
    let password = '';
    for (let i = 0; i < length; i++) {
      password += charset.charAt(Math.floor(Math.random() * charset.length));
    }
    setFormData({ ...formData, password_encriptada: password });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 dark:bg-black dark:bg-opacity-70 flex items-center justify-center p-4 z-50">
      <div className="bg-white dark:bg-gray-800 rounded-xl max-w-md w-full p-6 max-h-[90vh] overflow-y-auto border border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
            {isEditing ? 'Editar Contraseña' : 'Nueva Contraseña'}
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300"
          >
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {errors.general && (
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-md p-4">
              <p className="text-sm text-red-600 dark:text-red-400">{errors.general}</p>
            </div>
          )}

          <div>
            <label htmlFor="plataforma" className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">
              Plataforma o Sitio *
            </label>
            <input
              id="plataforma"
              name="plataforma"
              type="text"
              required
              value={formData.plataforma}
              onChange={handleChange}
              className={`input ${errors.plataforma ? 'border-red-300 dark:border-red-700 focus:ring-red-500' : ''}`}
              placeholder="ej. Gmail, Facebook, GitHub"
            />
            {errors.plataforma && (
              <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.plataforma}</p>
            )}
          </div>

          <div>
            <label htmlFor="username" className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">
              Usuario o Email *
            </label>
            <input
              id="username"
              name="username"
              type="text"
              required
              value={formData.username}
              onChange={handleChange}
              className={`input ${errors.username ? 'border-red-300 dark:border-red-700 focus:ring-red-500' : ''}`}
              placeholder="tu@email.com o tu_usuario"
            />
            {errors.username && (
              <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.username}</p>
            )}
          </div>

          <div>
            <label htmlFor="password_encriptada" className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">
              Contraseña *
            </label>
            <div className="relative">
              <input
                id="password_encriptada"
                name="password_encriptada"
                type={showPassword ? 'text' : 'password'}
                required
                value={formData.password_encriptada}
                onChange={handleChange}
                className={`input pr-20 ${errors.password_encriptada ? 'border-red-300 dark:border-red-700 focus:ring-red-500' : ''}`}
                placeholder="Ingresa o genera una contraseña"
              />
              <div className="absolute inset-y-0 right-0 flex items-center space-x-1 pr-3">
                <button
                  type="button"
                  onClick={generatePassword}
                  className="p-1 text-gray-400 dark:text-gray-500 hover:text-primary-600 dark:hover:text-primary-400"
                  title="Generar contraseña"
                >
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                </button>
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="p-1 text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
            {errors.password_encriptada && (
              <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.password_encriptada}</p>
            )}
          </div>

          <div>
            <label htmlFor="categoria" className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">
              Categoría (opcional)
            </label>
            <div className="flex space-x-2">
              <select
                id="categoria"
                name="categoria"
                value={formData.categoria || ''}
                onChange={handleChange}
                className="input flex-1"
                key={`select-${categories.length}-${formData.categoria}`} // Force re-render
              >
                <option value="">Sin categoría</option>
                {categories
                  .filter(category => category && category.id) // Filtrar categorías inválidas
                  .map((category) => (
                    <option key={`category-${category.id}`} value={category.id}>
                      {category.name}
                    </option>
                  ))
                }
              </select>
              <button
                type="button"
                onClick={() => setShowCreateCategory(!showCreateCategory)}
                className="btn btn-secondary"
                title="Crear nueva categoría"
              >
                <Plus size={16} />
              </button>
            </div>
          </div>

          {showCreateCategory && (
            <div className="bg-gray-50 dark:bg-gray-700 p-3 rounded-md">
              <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">
                Nueva Categoría
              </label>
              <div className="flex space-x-2">
                <input
                  type="text"
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  className="input flex-1"
                  placeholder="Nombre de la categoría"
                />
                <button
                  type="button"
                  onClick={handleCreateCategory}
                  disabled={!newCategoryName.trim()}
                  className="btn btn-primary disabled:opacity-50"
                >
                  Crear
                </button>
              </div>
            </div>
          )}

          <div className="flex space-x-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 btn btn-secondary"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 btn btn-primary flex items-center justify-center space-x-2 disabled:opacity-50"
            >
              {loading ? (
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
              ) : (
                <>
                  <Save size={16} />
                  <span>{isEditing ? 'Actualizar' : 'Guardar'}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PasswordForm;
