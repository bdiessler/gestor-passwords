import React, { useState, useCallback, useEffect } from 'react';
import { Plus, Search, Filter, Eye, EyeOff, Copy, Edit, Trash2, Tag } from 'lucide-react';
import { usePasswords, useCategories, usePasswordActions } from '@/hooks/useData';
import { useToast } from '@/hooks/useToast';
import { passwordsApi } from '@/services/api';
import { PasswordEntry } from '@/types';
import PasswordForm from '@/components/PasswordForm';
import SearchInput from '@/components/SearchInput';
import ToastContainer from '@/components/ToastContainer';
import { useLocation } from 'react-router-dom';

const Dashboard: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<number | undefined>();
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [viewingPassword, setViewingPassword] = useState<PasswordEntry | null>(null);
  const [editingPassword, setEditingPassword] = useState<PasswordEntry | null>(null);
  const [showPasswordInModal, setShowPasswordInModal] = useState(false);
  const location = useLocation();

  const { passwords, loading, refetch } = usePasswords(searchTerm, selectedCategory);
  const { categories } = useCategories();
  const { deletePassword } = usePasswordActions();
  const { toasts, showToast, removeToast } = useToast();

  // Limpiar filtros cuando se navega a la página principal desde el header
  useEffect(() => {
    // Si hay un state en la navegación que indica que se debe limpiar
    if (location.state && (location.state as any).clearFilters) {
      setSearchTerm('');
      setSelectedCategory(undefined);
      // Limpiar el state para evitar que se ejecute repetidamente
      window.history.replaceState({}, '', location.pathname);
    }
  }, [location]);

  const handleSearch = useCallback((value: string) => {
    setSearchTerm(value);
  }, []);

  const handleCategoryFilter = (categoryId: number | undefined) => {
    setSelectedCategory(categoryId);
  };

  const handleViewPassword = async (id: number) => {
    try {
      const password = await passwordsApi.getById(id);
      setViewingPassword(password);
      setShowPasswordInModal(false); // Resetear visibilidad de contraseña al abrir modal
    } catch (error) {
      console.error('Error fetching password details:', error);
    }
  };

  const handleEditPassword = async (id: number) => {
    try {
      const password = await passwordsApi.getById(id);
      setEditingPassword(password);
    } catch (error) {
      console.error('Error fetching password details:', error);
    }
  };

  const handleDeletePassword = async (id: number) => {
    if (window.confirm('¿Estás seguro de que quieres eliminar esta contraseña?')) {
      try {
        const success = await deletePassword(id);
        if (success) {
          refetch();
          showToast('✓ Contraseña eliminada correctamente', 'success', 2500);
        } else {
          showToast('Error al eliminar la contraseña', 'error', 3000);
        }
      } catch (error) {
        showToast('Error al eliminar la contraseña', 'error', 3000);
      }
    }
  };

  const copyToClipboard = async (text: string, type: 'username' | 'password' = 'password') => {
    try {
      await navigator.clipboard.writeText(text);
      const message = type === 'username' 
        ? '✓ Usuario copiado al portapapeles' 
        : '✓ Contraseña copiada al portapapeles';
      showToast(message, 'success', 2000);
    } catch (error) {
      showToast('Error al copiar al portapapeles', 'error', 3000);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 dark:border-primary-400"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Mis Contraseñas</h1>
          <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
            Gestiona todas tus credenciales de forma segura
          </p>
        </div>
        <button
          onClick={() => setShowCreateForm(true)}
          className="mt-4 sm:mt-0 btn btn-primary flex items-center space-x-2"
        >
          <Plus size={20} />
          <span>Nueva Contraseña</span>
        </button>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <SearchInput
          onSearch={handleSearch}
          placeholder="Buscar por plataforma... (presiona Enter)"
        />
        <div className="flex items-center space-x-2">
          <Filter size={20} className="text-gray-400 dark:text-gray-500" />
          <select
            value={selectedCategory || ''}
            onChange={(e) => handleCategoryFilter(e.target.value ? Number(e.target.value) : undefined)}
            className="input"
          >
            <option value="">Todas las categorías</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Password Grid */}
      {passwords.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-gray-400 dark:text-gray-500 mb-4">
            <Search size={48} className="mx-auto" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">
            No se encontraron contraseñas
          </h3>
          <p className="text-gray-600 dark:text-gray-400">
            {searchTerm || selectedCategory
              ? 'Intenta ajustar tus filtros de búsqueda'
              : 'Comienza agregando tu primera contraseña'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {passwords.map((password) => (
            <div key={password.id} className="card card-hover p-6 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-1">
                    {password.plataforma}
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">{password.username}</p>
                </div>
                <div className="flex space-x-1">
                  <button
                    onClick={() => handleViewPassword(password.id)}
                    className="p-2 text-gray-400 dark:text-gray-500 hover:text-primary-600 dark:hover:text-primary-400 hover:bg-primary-50 dark:hover:bg-primary-900/20 rounded-md transition-colors"
                    title="Ver detalles"
                  >
                    <Eye size={16} />
                  </button>
                  <button
                    onClick={() => handleEditPassword(password.id)}
                    className="p-2 text-gray-400 dark:text-gray-500 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-md transition-colors"
                    title="Editar"
                  >
                    <Edit size={16} />
                  </button>
                  <button
                    onClick={() => handleDeletePassword(password.id)}
                    className="p-2 text-gray-400 dark:text-gray-500 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-md transition-colors"
                    title="Eliminar"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
              
              <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
                <span>Modificado: {formatDate(password.fecha_modificacion)}</span>
                {/* Category badge if needed */}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Password Detail Modal */}
      {viewingPassword && (
        <div className="fixed inset-0 bg-black bg-opacity-50 dark:bg-black dark:bg-opacity-70 flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-gray-800 rounded-xl max-w-md w-full p-6 border border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Detalles de la Contraseña</h3>
              <button
                onClick={() => {
                  setViewingPassword(null);
                  setShowPasswordInModal(false);
                }}
                className="text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300"
              >
                ×
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">
                  Plataforma
                </label>
                <p className="text-gray-900 dark:text-gray-100">{viewingPassword.plataforma}</p>
              </div>
              
              <div>
                <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">
                  Usuario/Email
                </label>
                <div className="flex items-center space-x-2">
                  <p className="text-gray-900 dark:text-gray-100 flex-1">{viewingPassword.username}</p>
                  <button
                    onClick={() => copyToClipboard(viewingPassword.username, 'username')}
                    className="p-1 text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300"
                    title="Copiar"
                  >
                    <Copy size={16} />
                  </button>
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">
                  Contraseña
                </label>
                <div className="flex items-center space-x-2">
                  <p className="text-gray-900 dark:text-gray-100 flex-1 font-mono">
                    {showPasswordInModal ? viewingPassword.password_encriptada : '••••••••••••'}
                  </p>
                  <button
                    onClick={() => setShowPasswordInModal(!showPasswordInModal)}
                    className="p-1 text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300"
                    title={showPasswordInModal ? "Ocultar contraseña" : "Mostrar contraseña"}
                  >
                    {showPasswordInModal ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                  <button
                    onClick={() => copyToClipboard(viewingPassword.password_encriptada || '', 'password')}
                    className="p-1 text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300"
                    title="Copiar"
                  >
                    <Copy size={16} />
                  </button>
                </div>
              </div>
              
              {viewingPassword.categoria && (
                <div>
                  <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">
                    Categoría
                  </label>
                  <div className="flex items-center space-x-2">
                    <Tag size={16} className="text-gray-400 dark:text-gray-500" />
                    <span className="text-gray-900 dark:text-gray-100">
                      {typeof viewingPassword.categoria === 'number' 
                        ? categories.find(cat => cat.id === viewingPassword.categoria)?.name || 'Sin categoría'
                        : viewingPassword.categoria.name
                      }
                    </span>
                  </div>
                </div>
              )}
              
              <div className="text-xs text-gray-500 dark:text-gray-400 pt-4 border-t border-gray-200 dark:border-gray-600">
                <p>Creado: {formatDate(viewingPassword.fecha_creacion)}</p>
                <p>Modificado: {formatDate(viewingPassword.fecha_modificacion)}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Password Form Modal */}
      <PasswordForm
        isOpen={showCreateForm || !!editingPassword}
        onClose={() => {
          setShowCreateForm(false);
          setEditingPassword(null);
        }}
        onSuccess={refetch}
        editingPassword={editingPassword}
        onShowToast={showToast}
      />

      {/* Toast Notifications */}
      <ToastContainer toasts={toasts} onRemoveToast={removeToast} />
    </div>
  );
};

export default Dashboard;
