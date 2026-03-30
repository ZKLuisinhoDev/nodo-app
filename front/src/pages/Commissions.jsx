import { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Plus, Briefcase, ChevronRight, AlertCircle, Shield, Crown, Loader2, UserCheck, Users } from 'lucide-react';
import apiClient from '../api/client';

export default function Commissions() {
  const { campaignId } = useParams();
  const [commsList, setCommsList] = useState([]);
  const [campaignPool, setCampaignPool] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newComm, setNewComm] = useState({ name: '', description: '', coordinator: '' });
  const [warning, setWarning] = useState('');

  useEffect(() => {
    fetchAll();
  }, [campaignId]);

  const fetchAll = async () => {
    setIsLoading(true);
    try {
      const [commResp, campResp] = await Promise.all([
        apiClient.get(`/commissions/?campaign=${campaignId}`),
        apiClient.get(`/campaigns/${campaignId}/`)
      ]);
      setCommsList(commResp.data.results || []);
      setCampaignPool(campResp.data.members_list || []);
    } catch (err) {
      console.error('Error fetching commissions:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateCommission = async (e) => {
    e.preventDefault();

    if (!newComm.name.trim()) {
      setWarning('El nombre de la comisión es obligatorio.');
      return;
    }
    if (!newComm.coordinator) {
      setWarning('Debes asignar un coordinador antes de crear la comisión.');
      return;
    }
    if (commsList.some(c => c.name.toLowerCase() === newComm.name.trim().toLowerCase())) {
      setWarning('Ya existe una comisión con un nombre similar.');
      return;
    }

    try {
      await apiClient.post('/commissions/', {
        name: newComm.name.trim(),
        description: newComm.description?.trim() || '',
        campaign: campaignId,
        coordinator: newComm.coordinator
      });
      setIsModalOpen(false);
      setNewComm({ name: '', description: '', coordinator: '' });
      setWarning('');
      fetchAll();
    } catch (err) {
      setWarning('Error al crear la comisión. Verifica tus permisos.');
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-slate-900 dark:text-slate-100 transition-colors">Comisiones</h1>
          <p className="text-slate-500 dark:text-slate-400 font-medium mt-1">
            Gestiona los proyectos y equipos de la organización
          </p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 dark:hover:bg-blue-500 text-white px-5 py-2.5 rounded-xl font-bold shadow-md shadow-blue-500/20 transition-all hover:shadow-lg focus:ring-2 focus:ring-offset-2 focus:ring-offset-white dark:focus:ring-offset-slate-950 focus:ring-blue-500 active:scale-95 whitespace-nowrap"
        >
          <Plus size={20} />
          <span>Nueva Comisión</span>
        </button>
      </div>

      <div className="bg-white dark:bg-slate-900/60 backdrop-blur-md rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm dark:shadow-xl overflow-hidden transition-colors">
        {isLoading ? (
          <div className="p-20 text-center">
            <Loader2 className="h-10 w-10 text-blue-500 animate-spin mx-auto mb-4" />
            <p className="text-slate-500 font-medium tracking-wide">Descifrando unidades estratégicas...</p>
          </div>
        ) : commsList.length > 0 ? (
          <ul className="divide-y divide-slate-100 dark:divide-slate-800/60">
            {commsList.map((comm) => {
              const hasCoordinator = !!comm.coordinator_user;
              return (
                <li key={comm.id}>
                  <Link
                    to={`/${campaignId}/commissions/${comm.id}`}
                    className="flex items-center justify-between p-4 sm:p-6 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors group"
                  >
                    <div className="flex items-center gap-5">
                      <div className="w-12 h-12 bg-blue-50 dark:bg-slate-800 text-blue-600 dark:text-blue-400 rounded-2xl flex items-center justify-center shrink-0 border border-blue-100 dark:border-slate-700/50 group-hover:bg-blue-600 group-hover:text-white dark:group-hover:bg-blue-500 transition-colors shadow-sm">
                        <Briefcase size={22} />
                      </div>
                      <div>
                        <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors flex items-center gap-3">
                          {comm.name}
                          <span className="inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-bold ring-1 ring-inset uppercase tracking-wider bg-emerald-100 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 ring-emerald-600/20">
                            Activo
                          </span>
                        </h3>
                        <div className="flex items-center gap-4 mt-2 text-sm text-slate-500 dark:text-slate-400 font-medium">
                          {hasCoordinator ? (
                            <span className="flex items-center gap-1.5 text-indigo-600 dark:text-indigo-400 font-bold">
                              <Crown size={14} />
                              {comm.coordinator_user.username}
                            </span>
                          ) : (
                            <span className="flex items-center gap-1.5 text-amber-500 dark:text-amber-400 font-bold">
                              <AlertCircle size={14} />
                              Sin coordinador
                            </span>
                          )}
                          <span className="hidden sm:inline text-slate-300 dark:text-slate-700">•</span>
                          <span className="hidden sm:inline flex items-center gap-1.5">
                            <Users size={14} className="text-slate-400" />
                            {comm.members_list?.length || 0} miembro{comm.members_list?.length !== 1 ? 's' : ''}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="text-slate-300 dark:text-slate-600 group-hover:text-blue-500 dark:group-hover:text-blue-400 transition-colors">
                      <ChevronRight size={24} />
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="p-12 text-center">
            <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4 border border-slate-200 dark:border-slate-700/50 text-slate-400">
              <Briefcase size={32} />
            </div>
            <h3 className="text-lg font-bold text-slate-700 dark:text-slate-300 mb-1">No hay comisiones</h3>
            <p className="text-slate-500 dark:text-slate-400 font-medium">Crea tu primera comisión para empezar a organizarte.</p>
          </div>
        )}
      </div>

      {/* Create Commission Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 dark:bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white dark:bg-slate-900 rounded-2xl w-full max-w-md shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden animate-in zoom-in-95 duration-200 transition-colors">
            <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800/80 flex justify-between items-center bg-slate-50 dark:bg-slate-900/50 transition-colors">
              <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">Nueva Comisión</h2>
              <button
                onClick={() => { setIsModalOpen(false); setWarning(''); setNewComm({ name: '', description: '', coordinator: '' }); }}
                className="text-slate-400 hover:text-slate-600 p-1.5 rounded-full hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
              >✕</button>
            </div>

            <form onSubmit={handleCreateCommission} className="p-6 space-y-5 bg-white dark:bg-slate-900 transition-colors">
              {warning && (
                <div className="bg-amber-50 dark:bg-amber-500/10 text-amber-800 dark:text-amber-400 p-3.5 rounded-xl border border-amber-200/50 flex items-center gap-3 text-sm font-bold">
                  <AlertCircle size={18} className="text-amber-500 shrink-0" />
                  {warning}
                </div>
              )}

              <div>
                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Nombre de la Comisión <span className="text-rose-500">*</span>
                </label>
                <input
                  required
                  type="text"
                  value={newComm.name}
                  onChange={e => { setNewComm({...newComm, name: e.target.value}); setWarning(''); }}
                  className="w-full px-4 py-3 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 outline-none transition-all text-slate-900 dark:text-slate-100 placeholder-slate-400 font-medium"
                  placeholder="Ej. Estrategia Digital"
                />
              </div>

              {/* Coordinator — required to unlock member assignment */}
              <div>
                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1.5 flex items-center gap-2">
                  <Crown size={14} className="text-indigo-500" />
                  Coordinador <span className="text-rose-500">*</span>
                </label>
                {campaignPool.length === 0 ? (
                  <div className="flex items-center gap-2 px-4 py-3 bg-amber-50 dark:bg-amber-500/10 rounded-xl border border-amber-200/50 text-amber-700 dark:text-amber-400 text-sm font-bold">
                    <AlertCircle size={16} className="shrink-0" />
                    Sin personas en el pool. Añádelas en "Pool de Equipo" primero.
                  </div>
                ) : (
                  <select
                    value={newComm.coordinator}
                    onChange={e => { setNewComm({...newComm, coordinator: e.target.value}); setWarning(''); }}
                    className="w-full px-4 py-3 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 outline-none transition-all text-slate-900 dark:text-slate-100 font-medium"
                  >
                    <option value="">-- Seleccionar coordinador --</option>
                    {campaignPool.filter(u => u.role === 'COORDINATOR').map(u => (
                      <option key={u.user} value={u.user}>{u.username}</option>
                    ))}
                  </select>
                )}
                <p className="text-[11px] text-slate-400 mt-1.5 italic">El coordinador es requerido para luego poder sumar miembros.</p>
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Descripción <span className="text-slate-400 font-medium text-xs">(Opcional)</span>
                </label>
                <textarea
                  value={newComm.description}
                  onChange={e => setNewComm({...newComm, description: e.target.value})}
                  className="w-full px-4 py-3 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 outline-none transition-all text-slate-900 dark:text-slate-100 placeholder-slate-400 font-medium min-h-[90px] resize-none"
                  placeholder="Objetivos de esta unidad..."
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800/80 transition-colors">
                <button type="button" onClick={() => { setIsModalOpen(false); setWarning(''); }} className="px-5 py-2.5 font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors">
                  Cancelar
                </button>
                <button type="submit" className="px-6 py-2.5 font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-md transition-all active:scale-95">
                  Crear Comisión
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
