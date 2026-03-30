import { useState, useMemo, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Plus, GripVertical, Calendar, Tag, AlertCircle, Loader2, Pencil, Building2 } from 'lucide-react';
import apiClient from '../api/client';

const SECTIONS = ['PENDING', 'IN_PROGRESS', 'DONE'];

export default function CommissionDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [commission, setCommission] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSumarModalOpen, setIsSumarModalOpen] = useState(false);
  const [campaignPool, setCampaignPool] = useState([]);
  const [selectedUser, setSelectedUser] = useState('');
  const [draggedTaskId, setDraggedTaskId] = useState(null);
  
  // Modal State
  const [newTask, setNewTask] = useState({ title: '', description: '', assigned_to: '' });
  const [warning, setWarning] = useState('');

  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const { data: commData } = await apiClient.get(`/commissions/${id}/`);
      setCommission(commData);
      
      const { data: tasksData } = await apiClient.get(`/tasks/?commission=${id}`);
      setTasks(tasksData.results || []);

      // Fetch campaign pool to restrict user selection
      if (commData.campaign) {
        // Ensure we handle campaign being either an ID or an object
        const campaignId = typeof commData.campaign === 'object' ? commData.campaign.id : commData.campaign;
        
        const { data: campData } = await apiClient.get(`/campaigns/${campaignId}/`);
        
        // Members already in the commission
        const inCommIds = (commData.members_list || []).map(m => Number(m.user));
        
        // Coordinator also shouldn't be in the member pool
        if (commData.coordinator) inCommIds.push(Number(commData.coordinator));

        // Filter the pool: anyone NOT in inCommIds shows up
        const finalPool = (campData.members_list || []).filter(u => {
            const userId = Number(u.user);
            return !inCommIds.includes(userId);
        });
        
        setCampaignPool(finalPool);
      }
    } catch (err) {
      console.error("Error fetching detail:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddMember = async (e) => {
    e.preventDefault();
    if (!selectedUser) return;
    setWarning('');

    try {
      await apiClient.post('/memberships/', {
        user: selectedUser,
        commission: id
      });
      setIsSumarModalOpen(false);
      setSelectedUser('');
      fetchData();
    } catch (err) {
      console.error("Error adding member:", err);
      const errorMsg = err.response?.data?.non_field_errors?.[0] || 
                      err.response?.data?.detail || 
                      err.response?.data?.error || 
                      "Error al sumar miembro. Verifica permisos o si ya existe.";
      setWarning(errorMsg);
    }
  };

  const handleDragStart = (e, taskId) => {
    setDraggedTaskId(taskId);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = async (e, status) => {
    e.preventDefault();
    if (!draggedTaskId) return;

    // Optimistic Update
    const originalTasks = [...tasks];
    setTasks(prev => prev.map(t => 
      t.id === draggedTaskId ? { ...t, status } : t
    ));

    try {
      await apiClient.patch(`/tasks/${draggedTaskId}/`, { status });
    } catch (err) {
      console.error("Failed to update status:", err);
      setTasks(originalTasks); // Revert on failure
    }
    setDraggedTaskId(null);
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    
    if (!newTask.title.trim()) {
      setWarning('El título no puede estar vacío.');
      return;
    }

    try {
      const payload = {
        title: newTask.title,
        description: newTask.description || '',
        commission: id,
        status: 'PENDING'
      };
      if (newTask.assigned_to) payload.assigned_to = newTask.assigned_to;
      const resp = await apiClient.post('/tasks/', payload);

      setTasks(prev => [...prev, resp.data]);
      setIsModalOpen(false);
      setNewTask({ title: '', description: '', assigned_to: '' });
      setWarning('');
    } catch (err) {
      setWarning('Error al crear tarea. Verifica los campos.');
    }
  };

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editName, setEditName] = useState('');

  const handleEditCommission = async (e) => {
    e.preventDefault();
    if (!editName.trim()) return;

    try {
      await apiClient.patch(`/commissions/${id}/`, { name: editName.trim() });
      setCommission({ ...commission, name: editName.trim() });
      setIsEditModalOpen(false);
    } catch (err) {
      console.error("Error updating commission:", err);
    }
  };

  const taskCountByMember = useMemo(() => {
    const counts = {};
    tasks.forEach(t => {
      const uid = t.assigned_to;
      if (uid) counts[uid] = (counts[uid] || 0) + 1;
    });
    return counts;
  }, [tasks]);

  const groupedTasks = useMemo(() => {
    return SECTIONS.reduce((acc, status) => {
      acc[status] = tasks.filter(t => t.status === status);
      return acc;
    }, {});
  }, [tasks]);

  if (isLoading) return (
    <div className="h-full flex flex-col items-center justify-center space-y-4">
      <Loader2 className="h-12 w-12 text-blue-500 animate-spin" />
      <p className="text-slate-500 font-bold tracking-widest uppercase text-xs">Accediendo a la bóveda de tareas...</p>
    </div>
  );

  if (!commission) return <div className="p-8 text-center text-slate-500 dark:text-slate-400 font-medium">Comisión no encontrada.</div>;

  return (
    <div className="h-full flex flex-col space-y-6 animate-in fade-in duration-500 pb-12">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-3 group">
            <h1 className="text-3xl font-black tracking-tight text-slate-900 dark:text-slate-100 transition-colors uppercase">{commission.name}</h1>
            <button 
              onClick={() => { setEditName(commission.name); setIsEditModalOpen(true); }}
              className="p-1.5 text-slate-400 hover:text-blue-500 opacity-0 group-hover:opacity-100 transition-all bg-slate-100 dark:bg-slate-800 rounded-lg"
              title="Editar nombre"
            >
              <Pencil size={14} />
            </button>
          </div>
          <div className="flex items-center mt-2 gap-3 text-sm text-slate-500 dark:text-slate-400 font-semibold">
            <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold ring-1 ring-inset bg-emerald-100 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 ring-emerald-600/20 dark:ring-emerald-500/20 shadow-inner transition-colors`}>
              Activo
            </span>
            <span>•</span>
            <span>{tasks.length} tareas totales</span>
          </div>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 dark:hover:bg-blue-500 text-white px-5 py-2.5 rounded-xl font-bold shadow-md shadow-blue-500/20 dark:shadow-blue-500/20 transition-all hover:shadow-lg dark:hover:shadow-blue-500/40 focus:ring-2 focus:ring-offset-2 focus:ring-offset-white dark:focus:ring-offset-slate-950 focus:ring-blue-500 active:scale-95"
        >
          <Plus size={20} />
          <span className="hidden sm:inline">Nueva Tarea</span>
        </button>
      </div>

      {/* Kanban Board */}
      <div className="flex-1 flex gap-6 overflow-x-auto pb-4 custom-scrollbar">
        {SECTIONS.map(status => (
          <div 
            key={status}
            onDragOver={handleDragOver}
            onDrop={(e) => handleDrop(e, status)}
            className="flex-1 min-w-[320px] bg-slate-100/50 dark:bg-slate-900/40 border border-slate-200/60 dark:border-slate-800/80 rounded-2xl p-4 flex flex-col shadow-inner backdrop-blur-sm transition-colors duration-300"
          >
            <div className="flex items-center justify-between mb-4 px-2">
              <h3 className="font-extrabold text-slate-500 dark:text-slate-400 uppercase tracking-widest text-[11px] flex items-center gap-2 transition-colors">
                {status.replace('_', ' ')}
                <span className="bg-slate-200/50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-2 py-0.5 rounded-full text-[10px] shadow-inner font-bold border border-slate-200 dark:border-slate-700/50 transition-colors">{groupedTasks[status].length}</span>
              </h3>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto pr-1 custom-scrollbar">
              {groupedTasks[status].map(task => {
                return (
                  <div
                    key={task.id}
                    draggable
                    onDragStart={(e) => handleDragStart(e, task.id)}
                    className="bg-white dark:bg-slate-800 p-4 rounded-xl border border-slate-200 dark:border-slate-700/60 shadow-sm dark:shadow-lg shadow-slate-200/50 dark:shadow-black/20 cursor-grab active:cursor-grabbing hover:border-blue-300 dark:hover:border-blue-500/50 hover:bg-slate-50 dark:hover:bg-slate-800/80 transition-all group relative overflow-hidden"
                  >
                    <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-slate-200 dark:via-slate-600/30 to-transparent group-hover:via-blue-200 dark:group-hover:via-blue-400/30 transition-all"></div>
                    <div className="flex items-start justify-between mb-3">
                      <h4 className="font-bold text-slate-800 dark:text-slate-200 text-sm leading-snug group-hover:text-blue-600 dark:group-hover:text-blue-300 transition-colors">{task.title}</h4>
                      <div className="text-slate-300 dark:text-slate-600 group-hover:text-slate-400 dark:group-hover:text-slate-400 transition-colors"><GripVertical size={16} /></div>
                    </div>
                    
                    <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mb-4 group-hover:text-slate-600 dark:group-hover:text-slate-300 transition-colors">
                      {task.description}
                    </p>
                    
                    <div className="flex items-center justify-between mt-auto pt-3 border-t border-slate-100 dark:border-slate-700/50 transition-colors">
                      <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-tight">
                        <Calendar size={12} />
                        ID: #{task.id}
                      </div>
                      
                      <div className="w-7 h-7 rounded-lg bg-indigo-50 dark:bg-slate-700 text-indigo-700 dark:text-slate-300 flex items-center justify-center text-[10px] font-black border border-indigo-100 dark:border-slate-600 shadow-sm transition-colors" title="Asignado">
                        {task.assigned_to_user?.username?.substring(0,2).toUpperCase() || '??'}
                      </div>
                    </div>
                  </div>
                );
              })}
              {groupedTasks[status].length === 0 && (
                <div className="h-full flex items-center justify-center p-8 border-2 border-dashed border-slate-200 dark:border-slate-800/80 rounded-xl bg-slate-50 dark:bg-slate-900/20 text-slate-400 dark:text-slate-600 transition-colors">
                  <span className="text-sm font-semibold text-slate-400 dark:text-slate-500">Vacío</span>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Personas Section */}
      <div className="bg-white dark:bg-slate-900/40 rounded-2xl p-6 border border-slate-200 dark:border-slate-800/80">
        <h2 className="text-xl font-black text-slate-900 dark:text-slate-100 mb-4 flex items-center gap-3">
          <Building2 size={24} className="text-blue-500" />
          Equipo Estratégico
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {/* Coordinator — always first, always distinct */}
          {commission.coordinator_user && (() => {
            const coordId = commission.coordinator_user.id;
            const taskCount = taskCountByMember[coordId] || 0;
            return (
              <div className="flex flex-col items-center bg-indigo-50 dark:bg-indigo-900/20 p-4 rounded-xl border border-indigo-200 dark:border-indigo-700/50 relative group hover:shadow-md transition-all">
                <div className="relative">
                  <div className="w-12 h-12 rounded-full bg-indigo-100 dark:bg-indigo-800/50 text-indigo-700 dark:text-indigo-300 flex items-center justify-center font-black text-xl mb-2 ring-2 ring-indigo-400 ring-offset-2 dark:ring-offset-slate-900">
                    {commission.coordinator_user.username?.substring(0, 1).toUpperCase()}
                  </div>
                  {taskCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-5 h-5 bg-indigo-600 text-white text-[9px] font-black rounded-full flex items-center justify-center shadow-md">
                      {taskCount}
                    </span>
                  )}
                </div>
                <span className="text-xs font-black text-slate-800 dark:text-slate-200 text-center truncate w-full">{commission.coordinator_user.username}</span>
                <span className="text-[10px] font-black text-indigo-600 dark:text-indigo-400 uppercase mt-1 flex items-center gap-1">
                  👑 Coordinador
                </span>
                <span className="text-[10px] text-slate-400 mt-1">{taskCount} {taskCount === 1 ? 'tarea' : 'tareas'}</span>
              </div>
            );
          })()}

          {/* Regular members — skip if they are the coordinator to avoid duplication */}
          {commission.members_list
            ?.filter(m => m.user !== commission.coordinator)
            .map((member, i) => {
              const taskCount = taskCountByMember[member.user] || 0;
              const roleLabel = member.role === 'COORDINATOR' ? '👑 Coordinador' : 'Integrante';
              return (
                <div key={i} className="flex flex-col items-center bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-100 dark:border-slate-700/50 relative group hover:border-blue-300 dark:hover:border-blue-700 hover:shadow-md transition-all">
                  <div className="relative">
                    <div className="w-12 h-12 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 flex items-center justify-center font-black text-xl mb-2">
                      {member.user_detail?.username?.substring(0, 1).toUpperCase()}
                    </div>
                    {taskCount > 0 && (
                      <span className="absolute -top-1 -right-1 w-5 h-5 bg-indigo-600 text-white text-[9px] font-black rounded-full flex items-center justify-center shadow-md">
                        {taskCount}
                      </span>
                    )}
                  </div>
                  <span className="text-xs font-black text-slate-800 dark:text-slate-200 text-center truncate w-full">{member.user_detail?.username}</span>
                  <span className="text-[10px] font-bold text-slate-400 uppercase mt-1">{roleLabel}</span>
                  <span className="text-[10px] text-slate-400 mt-1">{taskCount} {taskCount === 1 ? 'tarea' : 'tareas'}</span>
                </div>
              );
            })}

          {commission.members_list?.length === 0 && !commission.coordinator && (
            <div className="col-span-full flex items-center gap-3 bg-amber-50 dark:bg-amber-500/10 border border-amber-200/50 dark:border-amber-500/20 text-amber-700 dark:text-amber-400 rounded-xl px-4 py-3 text-sm font-bold">
              <AlertCircle size={18} className="shrink-0" />
              Asigna un coordinador a esta comisión antes de sumar integrantes.
            </div>
          )}
          {commission.coordinator ? (
            <button
              onClick={() => setIsSumarModalOpen(true)}
              className="flex flex-col items-center justify-center p-4 rounded-xl border-2 border-dashed border-slate-200 dark:border-slate-800 hover:border-blue-500/50 hover:bg-blue-50/50 dark:hover:bg-blue-500/5 transition-all group text-slate-400"
            >
              <Plus size={24} className="group-hover:text-blue-500 transition-colors" />
              <span className="text-[10px] font-bold uppercase mt-2 group-hover:text-blue-500 transition-colors">Sumar Miembro</span>
            </button>
          ) : null}
        </div>
      </div>

      {/* Sumar Miembro Modal */}
      {isSumarModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl w-full max-w-sm shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden animate-in zoom-in-95">
            <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50 dark:bg-slate-900/50">
              <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">Sumar Miembro</h2>
              <button onClick={() => setIsSumarModalOpen(false)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>
            <form onSubmit={handleAddMember} className="p-6 space-y-4">
              {warning && (
                <div className="bg-rose-50 dark:bg-rose-500/10 text-rose-800 dark:text-rose-400 p-3 rounded-xl border border-rose-200/50 dark:border-rose-500/20 flex items-center gap-3 text-sm font-bold shadow-inner">
                  <AlertCircle size={18} className="text-rose-500" />
                  {warning}
                </div>
              )}
              {campaignPool.length === 0 ? (
                 <div className="py-6 flex flex-col items-center gap-4 animate-in fade-in zoom-in duration-300">
                    <p className="text-sm text-slate-500 text-center italic">No hay más integrantes disponibles en el pool de esta campaña.</p>
                    <button 
                        type="button"
                        onClick={() => navigate(`/${commission.campaign}/team`)}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-xl text-xs font-black uppercase shadow-lg shadow-blue-500/20 active:scale-95 transition-all"
                    >
                        Ir al Equipo Estratégico
                    </button>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-2 px-6 text-center">Crea credenciales para esta campaña y luego súmalas aquí.</p>
                 </div>
              ) : (
                <>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-2 flex items-center gap-2">Seleccionar Persona <span className="text-rose-500">*</span></label>
                    <select 
                      value={selectedUser} 
                      onChange={e => {
                        setSelectedUser(e.target.value);
                        setWarning('');
                      }}
                      className="w-full px-4 py-3 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none text-sm dark:text-slate-100 font-bold focus:ring-2 focus:ring-blue-500/50 transition-all font-bold"
                    >
                      <option value="">-- Escoger del Pool --</option>
                      {campaignPool.map(u => (
                        <option key={u.user} value={u.user}>{u.username}</option>
                      ))}
                    </select>
                  </div>
                  <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800/80">
                    <button type="button" onClick={() => { setIsSumarModalOpen(false); setWarning(''); }} className="px-4 py-2 font-bold text-slate-500 hover:text-slate-700 transition-colors">Volver</button>
                    <button type="submit" disabled={!selectedUser} className="px-6 py-2 font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-lg disabled:opacity-50 transition-all hover:scale-105 active:scale-95 duration-200">Sumar al Equipo</button>
                  </div>
                </>
              )}
            </form>
          </div>
        </div>
      )}

      {/* Create Task Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 dark:bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white dark:bg-slate-900 rounded-2xl w-full max-w-lg shadow-2xl shadow-slate-900/20 dark:shadow-black/50 border border-slate-200 dark:border-slate-800 overflow-hidden animate-in zoom-in-95 duration-200 transition-colors">
            <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800/80 flex justify-between items-center bg-slate-50 dark:bg-slate-900/50 transition-colors">
              <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">Crear Nueva Tarea</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300 p-1.5 rounded-full hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors">
                ✕
              </button>
            </div>
            
            <form onSubmit={handleCreateTask} className="p-6 space-y-5 bg-white dark:bg-slate-900 transition-colors">
              {warning && (
                <div className="bg-amber-50 dark:bg-amber-500/10 text-amber-800 dark:text-amber-400 p-3.5 rounded-xl border border-amber-200/50 dark:border-amber-500/20 flex items-center gap-3 text-sm font-bold shadow-inner">
                  <AlertCircle size={18} className="text-amber-500 dark:text-amber-500/80" />
                  {warning}
                </div>
              )}

              <div>
                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1.5 flex items-center gap-2">Título de Tarea <span className="text-rose-500">*</span></label>
                <input 
                  required
                  type="text" 
                  value={newTask.title}
                  onChange={e => {
                    setNewTask({...newTask, title: e.target.value});
                    setWarning('');
                  }}
                  className="w-full px-4 py-3 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 outline-none transition-all shadow-sm dark:shadow-inner text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-600 font-medium" 
                  placeholder="Ej. Diseñar encabezado de inicio" 
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1.5">Descripción <span className="text-slate-400 dark:text-slate-500 font-medium text-xs">(Opcional)</span></label>
                <textarea 
                  rows={3}
                  value={newTask.description}
                  onChange={e => setNewTask({...newTask, description: e.target.value})}
                  className="w-full px-4 py-3 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 outline-none transition-all shadow-sm dark:shadow-inner resize-none text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-600 font-medium" 
                  placeholder="Detalles de la tarea..." 
                />
              </div>

              {commission.members_list?.length > 0 && (
                <div>
                  <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1.5 flex items-center gap-2">
                    Asignar a <span className="text-slate-400 font-medium text-xs">(Opcional)</span>
                  </label>
                  <select
                    value={newTask.assigned_to}
                    onChange={e => setNewTask({...newTask, assigned_to: e.target.value})}
                    className="w-full px-4 py-3 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 outline-none transition-all text-slate-900 dark:text-slate-100 font-medium"
                  >
                    <option value="">-- Sin asignar --</option>
                    {commission.members_list.map(m => (
                      <option key={m.user} value={m.user}>{m.user_detail?.username}</option>
                    ))}
                  </select>
                </div>
              )}

              <div className="flex justify-end gap-3 pt-5 mt-2 border-t border-slate-100 dark:border-slate-800/80 transition-colors">
                <button 
                  type="button" 
                  onClick={() => setIsModalOpen(false)}
                  className="px-5 py-2.5 font-bold text-slate-600 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors"
                >
                  Cancelar
                </button>
                <button 
                  type="submit" 
                  className="px-6 py-2.5 font-bold text-white bg-blue-600 hover:bg-blue-700 dark:hover:bg-blue-500 rounded-xl shadow-md dark:shadow-[0_0_15px_rgba(37,99,235,0.3)] transition-all hover:shadow-lg dark:hover:shadow-[0_0_20px_rgba(59,130,246,0.5)] active:scale-95"
                >
                  Crear Tarea
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
