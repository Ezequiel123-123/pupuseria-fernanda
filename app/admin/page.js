'use client';

import { useState, useEffect, useCallback } from 'react';
import { defaultData } from '@/data/defaultData';

const ADMIN_PASSWORD = 'fernanda2026';
const STORAGE_KEY = 'pupuseria_data';

// ============================================================
// TOAST NOTIFICATION SYSTEM
// ============================================================
function ToastContainer({ toasts, onRemove }) {
  return (
    <div className="admin-toast-container">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`admin-toast admin-toast-${toast.type} ${toast.exiting ? 'admin-toast-exit' : ''}`}
          onClick={() => onRemove(toast.id)}
        >
          <span>{toast.type === 'success' ? '✅' : '❌'}</span>
          <span>{toast.message}</span>
        </div>
      ))}
    </div>
  );
}

// ============================================================
// CONFIRM DIALOG
// ============================================================
function ConfirmDialog({ message, onConfirm, onCancel }) {
  return (
    <div className="admin-modal-overlay" onClick={onCancel}>
      <div className="admin-confirm" onClick={(e) => e.stopPropagation()}>
        <h4>⚠️ Confirmar acción</h4>
        <p>{message}</p>
        <div className="admin-confirm-actions">
          <button className="admin-btn admin-btn-secondary" onClick={onCancel}>
            Cancelar
          </button>
          <button className="admin-btn admin-btn-danger" onClick={onConfirm}>
            Eliminar
          </button>
        </div>
      </div>
    </div>
  );
}

// ============================================================
// TAG INPUT COMPONENT
// ============================================================
function TagInput({ tags, availableTags, onChange }) {
  const [inputValue, setInputValue] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);

  const addTag = (tag) => {
    if (tag && !tags.includes(tag)) {
      onChange([...tags, tag]);
    }
    setInputValue('');
    setShowSuggestions(false);
  };

  const removeTag = (tagToRemove) => {
    onChange(tags.filter((t) => t !== tagToRemove));
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (inputValue.trim()) {
        addTag(inputValue.trim());
      }
    } else if (e.key === 'Backspace' && !inputValue && tags.length > 0) {
      removeTag(tags[tags.length - 1]);
    }
  };

  const filteredSuggestions = availableTags.filter(
    (t) => !tags.includes(t) && t.toLowerCase().includes(inputValue.toLowerCase())
  );

  return (
    <div style={{ position: 'relative' }}>
      <div
        className="admin-tag-input-container"
        onClick={() => document.getElementById('tag-input-field')?.focus()}
      >
        {tags.map((tag) => (
          <span key={tag} className="admin-tag-pill">
            {tag}
            <button type="button" onClick={() => removeTag(tag)}>
              ×
            </button>
          </span>
        ))}
        <input
          id="tag-input-field"
          type="text"
          className="admin-tag-input-field"
          value={inputValue}
          onChange={(e) => {
            setInputValue(e.target.value);
            setShowSuggestions(true);
          }}
          onFocus={() => setShowSuggestions(true)}
          onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
          onKeyDown={handleKeyDown}
          placeholder={tags.length === 0 ? 'Escribe o selecciona etiquetas...' : ''}
        />
      </div>
      {showSuggestions && inputValue && filteredSuggestions.length > 0 && (
        <div
          style={{
            position: 'absolute',
            top: '100%',
            left: 0,
            right: 0,
            background: '#1e1e35',
            border: '1px solid rgba(255,255,255,0.12)',
            borderRadius: '8px',
            marginTop: '4px',
            zIndex: 10,
            maxHeight: '160px',
            overflowY: 'auto',
          }}
        >
          {filteredSuggestions.map((suggestion) => (
            <div
              key={suggestion}
              style={{
                padding: '10px 16px',
                cursor: 'pointer',
                transition: 'background 0.2s',
                fontSize: '0.9rem',
              }}
              onMouseEnter={(e) => (e.target.style.background = 'rgba(255,255,255,0.08)')}
              onMouseLeave={(e) => (e.target.style.background = 'transparent')}
              onMouseDown={() => addTag(suggestion)}
            >
              {suggestion}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ============================================================
// ITEM FORM MODAL
// ============================================================
function ItemFormModal({ item, section, availableTags, onSave, onClose }) {
  const hasDescription = section !== 'pupusas' && section !== 'bebidas';
  const [form, setForm] = useState({
    nombre: item?.nombre || '',
    descripcion: item?.descripcion || '',
    precio: item?.precio?.toString() || '',
    etiquetas: item?.etiquetas || [],
    disponible: item?.disponible !== false,
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.nombre.trim() || !form.precio) return;

    const saved = {
      ...form,
      precio: parseFloat(form.precio),
      id: item?.id || Date.now(),
    };

    if (!hasDescription) {
      delete saved.descripcion;
    }

    onSave(saved);
  };

  return (
    <div className="admin-modal-overlay" onClick={onClose}>
      <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
        <h3>{item ? '✏️ Editar Item' : '➕ Agregar Item'}</h3>
        <form onSubmit={handleSubmit}>
          <div className="admin-form-group">
            <label className="admin-label">Nombre *</label>
            <input
              className="admin-input"
              type="text"
              value={form.nombre}
              onChange={(e) => setForm({ ...form, nombre: e.target.value })}
              placeholder="Ej: Pupusa de loroco c/queso"
              required
            />
          </div>

          {hasDescription && (
            <div className="admin-form-group">
              <label className="admin-label">Descripción</label>
              <textarea
                className="admin-input admin-textarea"
                value={form.descripcion}
                onChange={(e) => setForm({ ...form, descripcion: e.target.value })}
                placeholder="Descripción del platillo..."
              />
            </div>
          )}

          <div className="admin-form-group">
            <label className="admin-label">Precio (USD) *</label>
            <input
              className="admin-input"
              type="number"
              step="0.01"
              min="0"
              value={form.precio}
              onChange={(e) => setForm({ ...form, precio: e.target.value })}
              placeholder="0.75"
              required
            />
          </div>

          <div className="admin-form-group">
            <label className="admin-label">Etiquetas</label>
            <TagInput
              tags={form.etiquetas}
              availableTags={availableTags}
              onChange={(tags) => setForm({ ...form, etiquetas: tags })}
            />
          </div>

          <div className="admin-form-group">
            <label className="admin-label" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              Disponible
              <label className="admin-switch">
                <input
                  type="checkbox"
                  checked={form.disponible}
                  onChange={(e) => setForm({ ...form, disponible: e.target.checked })}
                />
                <span className="admin-switch-slider"></span>
              </label>
            </label>
          </div>

          <div className="admin-modal-actions">
            <button type="button" className="admin-btn admin-btn-secondary" onClick={onClose}>
              Cancelar
            </button>
            <button type="submit" className="admin-btn admin-btn-primary">
              {item ? 'Guardar Cambios' : 'Agregar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ============================================================
// SCHEDULE EDITOR MODAL
// ============================================================
function ScheduleEditorModal({ horarios, onSave, onClose }) {
  const [form, setForm] = useState(JSON.parse(JSON.stringify(horarios)));

  const updateShift = (hIdx, sIdx, field, value) => {
    const updated = [...form];
    updated[hIdx].turnos[sIdx][field] = value;
    setForm(updated);
  };

  const addShift = (hIdx) => {
    const updated = [...form];
    updated[hIdx].turnos.push({ nombre: '', inicio: '', fin: '' });
    if (updated[hIdx].cerrado) {
      updated[hIdx].cerrado = false;
    }
    setForm(updated);
  };

  const removeShift = (hIdx, sIdx) => {
    const updated = [...form];
    updated[hIdx].turnos.splice(sIdx, 1);
    setForm(updated);
  };

  const toggleClosed = (hIdx) => {
    const updated = [...form];
    updated[hIdx].cerrado = !updated[hIdx].cerrado;
    if (updated[hIdx].cerrado) {
      updated[hIdx].turnos = [];
    }
    setForm(updated);
  };

  return (
    <div className="admin-modal-overlay" onClick={onClose}>
      <div className="admin-modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '700px' }}>
        <h3>🕐 Editar Horarios</h3>
        <div className="admin-horarios-editor">
          {form.map((horario, hIdx) => (
            <div key={hIdx} className="admin-horario-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                <div className="admin-horario-day">📅 {horario.dias}</div>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem', color: '#EF4444' }}>
                  Cerrado
                  <label className="admin-switch">
                    <input
                      type="checkbox"
                      checked={horario.cerrado || false}
                      onChange={() => toggleClosed(hIdx)}
                    />
                    <span className="admin-switch-slider"></span>
                  </label>
                </label>
              </div>

              {!horario.cerrado && (
                <>
                  <div className="admin-horario-shifts">
                    {horario.turnos.map((turno, sIdx) => (
                      <div key={sIdx} className="admin-horario-shift">
                        <input
                          className="admin-input"
                          placeholder="Nombre del turno"
                          value={turno.nombre}
                          onChange={(e) => updateShift(hIdx, sIdx, 'nombre', e.target.value)}
                          style={{ flex: 2 }}
                        />
                        <input
                          className="admin-input"
                          placeholder="Inicio"
                          value={turno.inicio}
                          onChange={(e) => updateShift(hIdx, sIdx, 'inicio', e.target.value)}
                          style={{ flex: 1 }}
                        />
                        <input
                          className="admin-input"
                          placeholder="Fin"
                          value={turno.fin}
                          onChange={(e) => updateShift(hIdx, sIdx, 'fin', e.target.value)}
                          style={{ flex: 1 }}
                        />
                        <button
                          type="button"
                          className="admin-btn admin-btn-danger admin-btn-sm"
                          onClick={() => removeShift(hIdx, sIdx)}
                        >
                          🗑️
                        </button>
                      </div>
                    ))}
                  </div>
                  <button
                    type="button"
                    className="admin-btn admin-btn-secondary admin-btn-sm"
                    onClick={() => addShift(hIdx)}
                    style={{ marginTop: '8px' }}
                  >
                    + Agregar turno
                  </button>
                </>
              )}
            </div>
          ))}
        </div>
        <div className="admin-modal-actions">
          <button className="admin-btn admin-btn-secondary" onClick={onClose}>
            Cancelar
          </button>
          <button className="admin-btn admin-btn-primary" onClick={() => onSave(form)}>
            Guardar Horarios
          </button>
        </div>
      </div>
    </div>
  );
}

// ============================================================
// CONTACT EDITOR MODAL
// ============================================================
function ContactEditorModal({ info, onSave, onClose }) {
  const [form, setForm] = useState({
    nombre: info.nombre,
    slogan: info.slogan,
    telefonos: [...info.telefonos],
  });

  const updatePhone = (idx, value) => {
    const updated = [...form.telefonos];
    updated[idx] = value;
    setForm({ ...form, telefonos: updated });
  };

  const addPhone = () => {
    setForm({ ...form, telefonos: [...form.telefonos, ''] });
  };

  const removePhone = (idx) => {
    if (form.telefonos.length <= 1) return;
    setForm({ ...form, telefonos: form.telefonos.filter((_, i) => i !== idx) });
  };

  return (
    <div className="admin-modal-overlay" onClick={onClose}>
      <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
        <h3>📋 Editar Información</h3>
        <div className="admin-form-group">
          <label className="admin-label">Nombre del negocio</label>
          <input
            className="admin-input"
            value={form.nombre}
            onChange={(e) => setForm({ ...form, nombre: e.target.value })}
          />
        </div>
        <div className="admin-form-group">
          <label className="admin-label">Slogan</label>
          <input
            className="admin-input"
            value={form.slogan}
            onChange={(e) => setForm({ ...form, slogan: e.target.value })}
          />
        </div>
        <div className="admin-form-group">
          <label className="admin-label">Teléfonos</label>
          {form.telefonos.map((tel, idx) => (
            <div key={idx} style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
              <input
                className="admin-input"
                value={tel}
                onChange={(e) => updatePhone(idx, e.target.value)}
                placeholder="0000-0000"
              />
              {form.telefonos.length > 1 && (
                <button
                  type="button"
                  className="admin-btn admin-btn-danger admin-btn-sm"
                  onClick={() => removePhone(idx)}
                >
                  🗑️
                </button>
              )}
            </div>
          ))}
          <button
            type="button"
            className="admin-btn admin-btn-secondary admin-btn-sm"
            onClick={addPhone}
          >
            + Agregar teléfono
          </button>
        </div>
        <div className="admin-modal-actions">
          <button className="admin-btn admin-btn-secondary" onClick={onClose}>
            Cancelar
          </button>
          <button className="admin-btn admin-btn-primary" onClick={() => onSave(form)}>
            Guardar
          </button>
        </div>
      </div>
    </div>
  );
}

// ============================================================
// MAIN ADMIN PAGE
// ============================================================
export default function AdminPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [data, setData] = useState(defaultData);
  const [activeTab, setActiveTab] = useState('pupusas');
  const [searchQuery, setSearchQuery] = useState('');
  const [toasts, setToasts] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [showConfirm, setShowConfirm] = useState(null);
  const [showScheduleEditor, setShowScheduleEditor] = useState(false);
  const [showContactEditor, setShowContactEditor] = useState(false);

  // Load data from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        setData({ ...defaultData, ...parsed });
      }
    } catch (e) {
      console.log('Using default data');
    }

    // Check if already authenticated in session
    if (sessionStorage.getItem('admin_auth') === 'true') {
      setIsAuthenticated(true);
    }
  }, []);

  // Save data to localStorage
  const saveData = useCallback(
    (newData) => {
      setData(newData);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(newData));
        addToast('Cambios guardados correctamente', 'success');
      } catch (e) {
        addToast('Error al guardar los cambios', 'error');
      }
    },
    []
  );

  // Toast helpers
  const addToast = (message, type = 'success') => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) =>
        prev.map((t) => (t.id === id ? { ...t, exiting: true } : t))
      );
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 300);
    }, 3000);
  };

  const removeToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Authentication
  const handleLogin = (e) => {
    e.preventDefault();
    if (password === ADMIN_PASSWORD) {
      setIsAuthenticated(true);
      sessionStorage.setItem('admin_auth', 'true');
      setLoginError('');
    } else {
      setLoginError('Contraseña incorrecta');
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    sessionStorage.removeItem('admin_auth');
  };

  // CRUD Operations
  const sectionKeys = {
    pupusas: 'pupusas',
    desayunoCena: 'desayunoCena',
    almuerzo: 'almuerzo',
    bebidas: 'bebidas',
  };

  const sectionLabels = {
    pupusas: '🫓 Pupusas',
    desayunoCena: '🍳 Desayuno y Cena',
    almuerzo: '🍽️ Almuerzo',
    bebidas: '🥤 Bebidas',
    horarios: '🕐 Horarios',
    contacto: '📋 Información',
  };

  const handleAddItem = () => {
    setEditingItem(null);
    setShowModal(true);
  };

  const handleEditItem = (item) => {
    setEditingItem(item);
    setShowModal(true);
  };

  const handleSaveItem = (item) => {
    const key = sectionKeys[activeTab];
    if (!key) return;

    let items = [...(data[key] || [])];

    if (editingItem) {
      items = items.map((i) => (i.id === editingItem.id ? { ...item, id: editingItem.id } : i));
    } else {
      items.push(item);
    }

    saveData({ ...data, [key]: items });
    setShowModal(false);
    setEditingItem(null);
  };

  const handleDeleteItem = (id) => {
    setShowConfirm({
      message: '¿Estás seguro de que quieres eliminar este item? Esta acción no se puede deshacer.',
      onConfirm: () => {
        const key = sectionKeys[activeTab];
        const items = data[key].filter((i) => i.id !== id);
        saveData({ ...data, [key]: items });
        setShowConfirm(null);
      },
    });
  };

  const handleToggleAvailability = (id) => {
    const key = sectionKeys[activeTab];
    const items = data[key].map((i) =>
      i.id === id ? { ...i, disponible: !i.disponible } : i
    );
    saveData({ ...data, [key]: items });
  };

  const handleSaveSchedule = (horarios) => {
    saveData({ ...data, horarios });
    setShowScheduleEditor(false);
  };

  const handleSaveContact = (info) => {
    saveData({ ...data, info: { ...data.info, ...info } });
    setShowContactEditor(false);
  };

  // Export / Import
  const handleExport = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pupuseria_data_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    addToast('Datos exportados correctamente', 'success');
  };

  const handleImport = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        try {
          const imported = JSON.parse(ev.target.result);
          saveData({ ...defaultData, ...imported });
          addToast('Datos importados correctamente', 'success');
        } catch {
          addToast('Error al importar el archivo. Verifica que sea un JSON válido.', 'error');
        }
      };
      reader.readAsText(file);
    };
    input.click();
  };

  const handleResetToDefaults = () => {
    setShowConfirm({
      message: '¿Restablecer todos los datos a los valores predeterminados? Se perderán todos los cambios.',
      onConfirm: () => {
        localStorage.removeItem(STORAGE_KEY);
        setData(defaultData);
        setShowConfirm(null);
        addToast('Datos restablecidos a los valores predeterminados', 'success');
      },
    });
  };

  // Get filtered items
  const currentKey = sectionKeys[activeTab];
  const currentItems = (data[currentKey] || []).filter((item) =>
    !searchQuery || item.nombre.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Stats
  const totalItems =
    data.pupusas.length + data.desayunoCena.length + data.almuerzo.length + data.bebidas.length;
  const unavailableItems = [
    ...data.pupusas,
    ...data.desayunoCena,
    ...data.almuerzo,
    ...data.bebidas,
  ].filter((i) => !i.disponible).length;

  // ============================================================
  // LOGIN SCREEN
  // ============================================================
  if (!isAuthenticated) {
    return (
      <div className="admin-login">
        <div className="admin-login-card">
          <div style={{ fontSize: '3rem', marginBottom: '16px' }}>🔐</div>
          <h2>Panel de Administración</h2>
          <p>Pupusería Fernanda</p>
          <form onSubmit={handleLogin}>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Ingresa la contraseña"
              autoFocus
            />
            <button type="submit">Ingresar</button>
            {loginError && <p className="admin-login-error">{loginError}</p>}
          </form>
        </div>
      </div>
    );
  }

  // ============================================================
  // ADMIN DASHBOARD
  // ============================================================
  return (
    <div className="admin-container">
      <ToastContainer toasts={toasts} onRemove={removeToast} />

      {/* Confirm Dialog */}
      {showConfirm && (
        <ConfirmDialog
          message={showConfirm.message}
          onConfirm={showConfirm.onConfirm}
          onCancel={() => setShowConfirm(null)}
        />
      )}

      {/* Item Form Modal */}
      {showModal && (
        <ItemFormModal
          item={editingItem}
          section={activeTab}
          availableTags={data.etiquetasDisponibles || []}
          onSave={handleSaveItem}
          onClose={() => {
            setShowModal(false);
            setEditingItem(null);
          }}
        />
      )}

      {/* Schedule Editor */}
      {showScheduleEditor && (
        <ScheduleEditorModal
          horarios={data.horarios}
          onSave={handleSaveSchedule}
          onClose={() => setShowScheduleEditor(false)}
        />
      )}

      {/* Contact Editor */}
      {showContactEditor && (
        <ContactEditorModal
          info={data.info}
          onSave={handleSaveContact}
          onClose={() => setShowContactEditor(false)}
        />
      )}

      {/* HEADER */}
      <div className="admin-header">
        <div>
          <h1>🛠️ Panel de Administración</h1>
          <p style={{ color: '#9CA3AF', fontSize: '0.9rem', marginTop: '4px' }}>
            Pupusería Fernanda — Gestión de contenido
          </p>
        </div>
        <div className="admin-header-actions">
          <a
            href="/"
            className="admin-btn admin-btn-secondary"
            target="_blank"
            rel="noopener noreferrer"
          >
            👁️ Ver Página
          </a>
          <button className="admin-btn admin-btn-secondary" onClick={handleLogout}>
            🚪 Cerrar Sesión
          </button>
        </div>
      </div>

      {/* STATS */}
      <div className="admin-stats">
        <div className="admin-stat-card">
          <div className="admin-stat-number">{data.pupusas.length}</div>
          <div className="admin-stat-label">Pupusas</div>
        </div>
        <div className="admin-stat-card">
          <div className="admin-stat-number">{data.desayunoCena.length + data.almuerzo.length}</div>
          <div className="admin-stat-label">Platillos</div>
        </div>
        <div className="admin-stat-card">
          <div className="admin-stat-number">{data.bebidas.length}</div>
          <div className="admin-stat-label">Bebidas</div>
        </div>
        <div className="admin-stat-card">
          <div className="admin-stat-number">{totalItems}</div>
          <div className="admin-stat-label">Total Items</div>
        </div>
      </div>

      {/* EXPORT / IMPORT */}
      <div className="admin-export-import" style={{ marginBottom: '24px' }}>
        <button className="admin-btn admin-btn-success" onClick={handleExport}>
          📥 Exportar Datos
        </button>
        <button className="admin-btn admin-btn-secondary" onClick={handleImport}>
          📤 Importar Datos
        </button>
        <button className="admin-btn admin-btn-secondary" onClick={handleResetToDefaults}>
          🔄 Restablecer por Defecto
        </button>
      </div>

      {/* TABS */}
      <div className="admin-tabs">
        {Object.entries(sectionLabels).map(([key, label]) => (
          <button
            key={key}
            className={`admin-tab ${activeTab === key ? 'active' : ''}`}
            onClick={() => {
              setActiveTab(key);
              setSearchQuery('');
              if (key === 'horarios') setShowScheduleEditor(true);
              if (key === 'contacto') setShowContactEditor(true);
            }}
          >
            {label}
          </button>
        ))}
      </div>

      {/* CONTENT AREA - Menu Items */}
      {currentKey && (
        <>
          {/* Toolbar */}
          <div className="admin-toolbar">
            <input
              className="admin-search"
              type="text"
              placeholder={`🔍 Buscar en ${sectionLabels[activeTab]}...`}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <button className="admin-btn admin-btn-primary" onClick={handleAddItem}>
              ➕ Agregar Nuevo
            </button>
          </div>

          {/* Table */}
          {currentItems.length > 0 ? (
            <div className="admin-table-wrapper">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Nombre</th>
                    <th>Precio</th>
                    <th>Etiquetas</th>
                    <th>Disponible</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {currentItems.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <div>
                          <strong>{item.nombre}</strong>
                          {item.descripcion && (
                            <div style={{ fontSize: '0.8rem', color: '#9CA3AF', marginTop: '4px' }}>
                              {item.descripcion}
                            </div>
                          )}
                        </div>
                      </td>
                      <td style={{ fontWeight: 700, color: '#F5A623' }}>
                        ${item.precio.toFixed(2)}
                      </td>
                      <td>
                        <div className="admin-table-tags">
                          {item.etiquetas?.map((tag) => (
                            <span key={tag} className="admin-table-tag">
                              {tag}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td>
                        <label className="admin-switch">
                          <input
                            type="checkbox"
                            checked={item.disponible !== false}
                            onChange={() => handleToggleAvailability(item.id)}
                          />
                          <span className="admin-switch-slider"></span>
                        </label>
                      </td>
                      <td>
                        <div className="admin-table-actions">
                          <button
                            className="admin-btn admin-btn-secondary admin-btn-sm"
                            onClick={() => handleEditItem(item)}
                          >
                            ✏️ Editar
                          </button>
                          <button
                            className="admin-btn admin-btn-danger admin-btn-sm"
                            onClick={() => handleDeleteItem(item.id)}
                          >
                            🗑️
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="admin-empty">
              <div className="admin-empty-icon">📭</div>
              <p>
                {searchQuery
                  ? `No se encontraron resultados para "${searchQuery}"`
                  : 'No hay items en esta sección. ¡Agrega el primero!'}
              </p>
            </div>
          )}
        </>
      )}
    </div>
  );
}
