import { useState, useEffect } from 'react';
import { Plus, Target, ChevronRight, AlertCircle, Building2, Sun, Moon, LogOut, Loader2, Pencil } from 'lucide-react';
import { useTheme } from '../hooks/useTheme';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import apiClient from '../api/client';

export default function Campaigns() {
  const [campsList, setCampsList] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCampId, setEditingCampId] = useState(null);
  const [newCamp, setNewCamp] = useState({ name: '', status: 'Activo' });
  const [warning, setWarning] = useState('');
  
  const { theme, toggleTheme } = useTheme();
  const { logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchCampaigns();
  }, []);

  const fetchCampaigns = async () => {
    setIsLoading(true);
    try {
      const response = await apiClient.get('/campaigns/');
      setCampsList(response.data.results || []);
    } catch (err) {
      console.error("Error fetching campaigns:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const openCreateModal = () => {
    setEditingCampId(null);
    setNewCamp({ name: '', status: 'Activo' });
    setIsModalOpen(true);
  };

  const openEditModal = (camp) => {
    setEditingCampId(camp.id);
    setNewCamp({ name: camp.name, status: camp.status || 'Activo' });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!newCamp.name.trim()) {
      setWarning('El nombre de la campaña es obligatorio.');
      return;
    }

    try {
      if (editingCampId) {
        await apiClient.patch(`/campaigns/${editingCampId}/`, {
          name: newCamp.name.trim()
        });
      } else {
        await apiClient.post('/campaigns/', {
          name: newCamp.name.trim(),
          description: 'Nueva campaña política creada desde el portal.',
        });
      }
      setIsModalOpen(false);
      setWarning('');
      fetchCampaigns();
    } catch (err) {
      setWarning('Error al procesar la campaña. Verifica tus permisos.');
    }
  };

  const statusColors = {
    'Activo': 'bg-emerald-100 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 ring-emerald-600/20 dark:ring-emerald-500/20',
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors duration-300 flex flex-col items-center py-12 px-4 selection:bg-blue-500/30">
      {/* Header Area */}
      <div className="w-full max-w-4xl flex items-center justify-between mb-12">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white font-black text-xl shadow-lg shadow-blue-500/30">N</div>
          <span className="text-2xl font-black bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-400 dark:to-indigo-400 bg-clip-text text-transparent">NODO</span>
        </div>
        <div className="flex items-center gap-4">
          <button onClick={toggleTheme} className="p-2 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-amber-300 transition-colors group">
            {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
          </button>
          <div className="h-6 w-px bg-slate-200 dark:bg-slate-800"></div>
          <button onClick={logout} className="flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-slate-800 transition-colors">
            <LogOut size={16} />
            <span className="hidden sm:inline">Salir</span>
          </button>
        </div>
      </div>

      <div className="w-full max-w-4xl space-y-8 animate-in slide-in-from-bottom-4 duration-700">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-4xl font-black tracking-tight text-slate-900 dark:text-slate-100 mb-2">Mis Campañas</h1>
            <p className="text-lg text-slate-500 dark:text-slate-400 font-medium">Administra tus unidades estratégicas territoriales.</p>
          </div>
          <button onClick={openCreateModal} className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-bold shadow-lg shadow-blue-500/20 active:scale-95 transition-all shrink-0">
            <Plus size={20} />
            <span>Crear Campaña</span>
          </button>
        </div>

        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 className="h-12 w-12 text-blue-500 animate-spin mb-4" />
            <p className="text-slate-500 font-medium">Consultando registros seguros...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {campsList.map(camp => (
              <div 
                key={camp.id} 
                onClick={() => navigate(`/${camp.id}`)}
                className="group relative bg-white dark:bg-slate-900/60 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-blue-500/50 transition-all cursor-pointer overflow-hidden"
              >
                <div className="flex items-start justify-between mb-6">
                  <div className="w-14 h-14 rounded-2xl bg-blue-50 dark:bg-slate-800 flex items-center justify-center text-blue-600 dark:text-blue-400 group-hover:bg-blue-600 group-hover:text-white transition-colors border border-slate-100 dark:border-slate-700/50">
                    <Target size={28} />
                  </div>
                  <div className="flex items-center gap-2">
                    <button 
                      onClick={(e) => { e.stopPropagation(); openEditModal(camp); }}
                      className="p-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-400 hover:text-blue-500 rounded-lg transition-colors"
                    >
                      <Pencil size={14} />
                    </button>
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ring-1 ring-inset ${statusColors['Activo']}`}>Activo</span>
                  </div>
                </div>
                <h3 className="text-2xl font-black text-slate-800 dark:text-slate-100 group-hover:text-blue-600 transition-colors mb-2 truncate">{camp.name}</h3>
                <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400 mb-6">
                  <Building2 size={16} />
                  <span>Por: {camp.created_by_user?.username || 'Hunter'}</span>
                </div>
                <div className="flex items-center gap-2 text-sm font-bold text-blue-600 dark:text-blue-400">
                  <span>Gestionar</span>
                  <ChevronRight size={16} className="group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            ))}
            {campsList.length === 0 && (
              <div className="col-span-full py-20 text-center border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-3xl">
                <Target size={48} className="mx-auto text-slate-300 mb-4" />
                <h3 className="text-xl font-bold text-slate-800 dark:text-slate-200">Sin campañas</h3>
                <p className="text-slate-500">Comienza creando tu primera unidad electoral.</p>
              </div>
            )}
          </div>
        )}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl w-full max-w-md shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50 dark:bg-slate-900/50">
              <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">{editingCampId ? 'Editar Campaña' : 'Crear Campaña'}</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600 truncate">✕</button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-5">
              {warning && (
                <div className="bg-amber-50 text-amber-800 p-3 rounded-xl border border-amber-200 flex items-center gap-3 text-sm font-bold">
                  <AlertCircle size={18} />
                  {warning}
                </div>
              )}
              <div>
                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1.5">Nombre</label>
                <input required type="text" value={newCamp.name} onChange={e => setNewCamp({...newCamp, name: e.target.value})} className="w-full px-4 py-3 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-slate-900 dark:text-slate-100 placeholder-slate-400" placeholder="Ej. Campaña 2026" />
              </div>
              <div className="flex justify-end gap-3 pt-5 border-t border-slate-100 dark:border-slate-800">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-5 py-2.5 font-bold text-slate-600 dark:text-slate-400">Cancelar</button>
                <button type="submit" className="px-6 py-2.5 font-bold text-white bg-blue-600 rounded-xl shadow-lg shadow-blue-500/20 active:scale-95">{editingCampId ? 'Guardar' : 'Crear'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
