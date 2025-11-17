import React, { useState, useEffect } from 'react';
import { checkAuth, updateUserRequest } from '../api/authFront';

const UserProfile = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    nombre: '',
    correo: '',
    pass: '',
    confirmPass: ''
  });
  const [errors, setErrors] = useState({});

  // Cargar datos del usuario al montar el componente
  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    try {
      setLoading(true);
      const response = await checkAuth();
      if (response.data.user) {
        setUser(response.data.user);
        setFormData({
          nombre: response.data.user.nombre || '',
          correo: response.data.user.correo || '',
          pass: '',
          confirmPass: ''
        });
      }
    } catch (error) {
      console.error('Error cargando datos del usuario:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Limpiar error del campo cuando el usuario empiece a escribir
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.nombre.trim()) {
      newErrors.nombre = 'El nombre es requerido';
    }

    if (!formData.correo.trim()) {
      newErrors.correo = 'El correo es requerido';
    } else if (!/\S+@\S+\.\S+/.test(formData.correo)) {
      newErrors.correo = 'El correo no es válido';
    }

    if (isEditing) {
      if (formData.pass && formData.pass.length < 6) {
        newErrors.pass = 'La contraseña debe tener al menos 6 caracteres';
      }
      
      if (formData.pass && formData.pass !== formData.confirmPass) {
        newErrors.confirmPass = 'Las contraseñas no coinciden';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleEdit = () => {
    setIsEditing(true);
    setFormData(prev => ({
      ...prev,
      pass: '',
      confirmPass: ''
    }));
  };

  const handleCancel = () => {
    setIsEditing(false);
    setFormData({
      nombre: user.nombre || '',
      correo: user.correo || '',
      pass: '',
      confirmPass: ''
    });
    setErrors({});
  };

  const handleSave = async () => {
    if (!validateForm()) {
      return;
    }

    try {
      setSaving(true);
      
      // Preparar datos para enviar
      const updateData = {
        nombre: formData.nombre,
        correo: formData.correo,
        pass: formData.pass || undefined // Solo enviar contraseña si se proporcionó
      };

      const response = await updateUserRequest(updateData.nombre, updateData.correo, updateData.pass);
      
      if (response.data.user) {
        // Actualizar el estado del usuario con los nuevos datos
        setUser(response.data.user);
        setIsEditing(false);
        setFormData({
          nombre: response.data.user.nombre || '',
          correo: response.data.user.correo || '',
          pass: '',
          confirmPass: ''
        });
        setErrors({});
        
        // Mostrar mensaje de éxito
        alert('Perfil actualizado exitosamente');
      }
    } catch (error) {
      console.error('Error actualizando usuario:', error);
      
      // Mostrar mensaje de error específico
      if (error.response?.data?.msg) {
        alert(`Error: ${error.response.data.msg}`);
      } else {
        alert('Error al actualizar el perfil. Inténtalo de nuevo.');
      }
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="text-lg">Cargando perfil...</div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="text-lg text-red-600">Error cargando datos del usuario</div>
      </div>
    );
  }

  return (
    <div className="min-h-max py-8">
      <div className="max-w-4xl mx-auto px-4">
        <div className="bg-white rounded-lg shadow-md p-8">
          {/* Header */}
          <div className="flex justify-between items-center mb-8">
            <h1 className="text-3xl font-bold text-gray-800">Mi Perfil</h1>
            {!isEditing && (
              <button
                onClick={handleEdit}
                className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
              >
                Editar Perfil
              </button>
            )}
          </div>

          {/* Contenido principal */}
          <div className="flex gap-8">
            {/* Imagen de perfil - lado izquierdo */}
            <div className="flex-shrink-0">
              <div className="w-48 h-48 bg-gray-200 rounded-lg flex items-center justify-center">
                <svg className="w-24 h-24 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                </svg>
              </div>
            </div>

            {/* Datos del usuario - lado derecho */}
            <div className="flex-1 space-y-6">
              {/* Información personal */}
              <div className="space-y-4">
                <h2 className="text-xl font-semibold text-gray-800 mb-4">Información Personal</h2>
                
                {/* Nombre */}
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">
                    Nombre
                  </label>
                  {isEditing ? (
                    <input
                      type="text"
                      name="nombre"
                      value={formData.nombre}
                      onChange={handleInputChange}
                      className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                        errors.nombre ? 'border-red-500' : 'border-gray-300'
                      }`}
                      placeholder="Ingresa tu nombre"
                    />
                  ) : (
                    <p className="text-lg text-gray-800 py-2">{user.nombre}</p>
                  )}
                  {errors.nombre && (
                    <p className="text-red-500 text-sm mt-1">{errors.nombre}</p>
                  )}
                </div>

                {/* Correo */}
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">
                    Correo Electrónico
                  </label>
                  {isEditing ? (
                    <input
                      type="email"
                      name="correo"
                      value={formData.correo}
                      onChange={handleInputChange}
                      className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                        errors.correo ? 'border-red-500' : 'border-gray-300'
                      }`}
                      placeholder="Ingresa tu correo"
                    />
                  ) : (
                    <p className="text-lg text-gray-800 py-2">{user.correo}</p>
                  )}
                  {errors.correo && (
                    <p className="text-red-500 text-sm mt-1">{errors.correo}</p>
                  )}
                </div>

                {/* Contraseña (solo en modo edición) */}
                {isEditing && (
                  <>
                    <div>
                      <label className="block text-sm font-medium text-gray-600 mb-1">
                        Nueva Contraseña
                      </label>
                      <input
                        type="password"
                        name="pass"
                        value={formData.pass}
                        onChange={handleInputChange}
                        className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                          errors.pass ? 'border-red-500' : 'border-gray-300'
                        }`}
                        placeholder="Deja vacío para no cambiar"
                      />
                      {errors.pass && (
                        <p className="text-red-500 text-sm mt-1">{errors.pass}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-600 mb-1">
                        Confirmar Contraseña
                      </label>
                      <input
                        type="password"
                        name="confirmPass"
                        value={formData.confirmPass}
                        onChange={handleInputChange}
                        className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                          errors.confirmPass ? 'border-red-500' : 'border-gray-300'
                        }`}
                        placeholder="Confirma tu nueva contraseña"
                      />
                      {errors.confirmPass && (
                        <p className="text-red-500 text-sm mt-1">{errors.confirmPass}</p>
                      )}
                    </div>
                  </>
                )}
              </div>

              {/* Estadísticas */}
              <div className="pt-6">
                <h3 className="text-xl font-semibold text-gray-800 mb-4">Estadísticas</h3>
                
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-600 mb-1">
                      Racha Actual
                    </label>
                    <p className="text-2xl font-bold text-blue-600 py-2">
                      {user.racha_actual || 0} días
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-600 mb-1">
                      Puntos Totales
                    </label>
                    <p className="text-2xl font-bold text-green-600 py-2">
                      {user.puntos_totales || 0} puntos
                    </p>
                  </div>
                </div>
              </div>

              {/* Botones de acción */}
              {isEditing && (
                <div className="flex justify-end space-x-4 pt-6 border-t">
                  <button
                    type="button"
                    onClick={handleCancel}
                    className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    Cancelar
                  </button>
                  <button
                    type="button"
                    onClick={handleSave}
                    disabled={saving}
                    className={`px-6 py-2 rounded-lg transition-colors ${
                      saving 
                        ? 'bg-gray-400 cursor-not-allowed' 
                        : 'bg-green-600 hover:bg-green-700'
                    } text-white`}
                  >
                    {saving ? 'Guardando...' : 'Guardar Cambios'}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserProfile;
