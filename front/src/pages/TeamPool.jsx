import { useState, useEffect, useMemo } from 'react';
import { useParams } from 'react-router-dom';
import { UserPlus, Shield, User, Trash2, Loader2, AlertCircle, Crown, Info } from 'lucide-react';
import apiClient from '../api/client';

export default function TeamPool() {
  const { campaignId } = useParams();
  const [campaign, setCampaign] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newUser, setNewUser] = useState({ username: '', password: '', access_expires_at: '', role: 'MEMBER' });
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState(null);
  const [editExpiresAt, setEditExpiresAt] = useState('');
  const [editRole, setEditRole] = useState('MEMBER');
  const [editPassword, setEditPassword] = useState('');
  const [warning, setWarning] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchPool();
  }, [campaignId]);

  const fetchPool = async () => {
    setIsLoading(true);
    try {
      const resp = await apiClient.get(`/campaigns/${campaignId}/`);
      setCampaign(resp.data);
    } catch (err) {
      console.error("Error fetching pool:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateMember = async (e) => {
    e.preventDefault();
    if (!newUser.username || !newUser.password) return;

    try {
      await apiClient.post('/users/create-campaign-member/', {
        ...newUser,
        campaign_id: campaignId,
        access_expires_at: newUser.access_expires_at || null,
        role: newUser.role
      });
      setIsModalOpen(false);
      setNewUser({ username: '', password: '', access_expires_at: '', role: 'MEMBER' });
      fetchPool();
    } catch (err) {
      setWarning(err.response?.data?.error || 'Error al crear integrante.');
    }
  };

  const handleUpdateMember = async (e) => {
    e.preventDefault();
    if (!editingMember) return;

    try {
      // 1. Update user expiration
      await apiClient.patch(`/users/${editingMember.user}/`, {
        access_expires_at: editExpiresAt || null
      });

      // 2. Update role in campaign pool
      await apiClient.patch('/users/update-pool-role/', {
        campaign_id: campaignId,
        user_id: editingMember.user,
        role: editRole
      });

      // 3. Reset password if provided
      if (editPassword) {
        await apiClient.post(`/users/${editingMember.user}/reset-password/`, {
          password: editPassword
        });
      }

      setSuccess('Usuario actualizado correctamente.');
      setTimeout(() => {
          setIsEditModalOpen(false);
          setEditingMember(null);
          setEditPassword('');
          setSuccess('');
          fetchPool();
      }, 1000);
    } catch (err) {
      setWarning('Error al actualizar integrante.');
    }
  };

  const openEditModal = (member) => {
    setEditingMember(member);
    setEditExpiresAt(member.access_expires_at ? member.access_expires_at.slice(0, 16) : '');
    setEditRole(member.role || 'MEMBER');
    setIsEditModalOpen(true);
    setWarning('');
  };

  if (isLoading) return (
    <div className="h-full flex flex-col items-center justify-center py-20">
      <Loader2 className="h-12 w-12 text-blue-500 animate-spin mb-4" />
      <p className="text-slate-500 font-bold tracking-widest uppercase text-xs">Accediendo al Pool Estratégico...</p>
    </div>
  );

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 dark:text-slate-100 uppercase tracking-tight">Pool de Integrantes</h1>
          <p className="text-slate-500 font-medium mt-1">Personas autorizadas exclusivamente para la campaña: <span className="text-blue-600 font-bold">{campaign?.name}</span></p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-bold shadow-lg shadow-blue-500/20 active:scale-95 transition-all"
        >
          <UserPlus size={20} />
          <span>Crear Credenciales</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {campaign?.members_list?.map((member) => {
          const isExpired = member.access_expires_at && new Date(member.access_expires_at) < new Date();
          const isCoord = member.role === 'COORDINATOR';
          return (
            <div 
              key={member.user} 
              onClick={() => openEditModal(member)}
              className={`bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-4 group hover:border-blue-500 hover:ring-2 hover:ring-blue-500/20 transition-all relative overflow-hidden cursor-pointer ${isExpired ? 'opacity-90 border-rose-200 dark:border-rose-900/50 ring-2 ring-rose-500/20' : ''}`}
            >
              <div className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-colors duration-300 border border-slate-100 dark:border-slate-700/50 ${isExpired ? 'bg-rose-50 text-rose-500' : isCoord ? 'bg-indigo-50 text-indigo-600 dark:bg-indigo-900/30' : 'bg-slate-50 text-slate-400 dark:bg-slate-800 group-hover:bg-blue-600 group-hover:text-white'}`}>
                {isCoord ? <Crown size={28} /> : <User size={28} />}
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-black text-slate-800 dark:text-slate-200 truncate capitalize flex items-center gap-2">
                  {member.username} 
                  {isExpired && <AlertCircle size={14} className="text-rose-500" />}
                </h3>
                <div className="flex flex-col gap-0.5 mt-0.5">
                    <span className={`text-[9px] font-black uppercase tracking-tight py-0.5 px-1.5 rounded-full inline-block w-fit ${isCoord ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-400' : 'bg-slate-100 text-slate-500 dark:bg-slate-800'}`}>
                        {isCoord ? 'Coordinador' : 'Integrante'}
                    </span>
                    <p className="text-[10px] font-bold text-slate-400">
                        {member.access_expires_at ? `Exp: ${new Date(member.access_expires_at).toLocaleDateString()}` : 'Acceso Vitalicio'}
                    </p>
                </div>
              </div>
              <div className="opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-2">
                 <Shield size={16} className={`${isExpired ? 'text-rose-500' : 'text-blue-500'}`} />
                 <span className="text-[10px] font-black text-blue-500 uppercase">Gestion</span>
              </div>
              {isExpired && <div className="absolute top-0 right-0 bg-rose-500 text-white text-[8px] px-2 py-0.5 font-black uppercase tracking-tighter shadow-lg translate-x-1 rotate-12">Bloqueado</div>}
            </div>
          );
        })}

        {campaign?.members_list?.length === 0 && (
          <div className="col-span-full py-20 text-center border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-3xl">
            <UserPlus size={48} className="mx-auto text-slate-300 mb-4" />
            <h3 className="text-xl font-bold text-slate-400 uppercase tracking-widest">Pool Vacío</h3>
            <p className="text-slate-500">Crea las primeras personas para esta campaña.</p>
          </div>
        )}
      </div>

      {/* New Member Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl w-full max-w-sm shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden animate-in zoom-in-95">
            <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50 dark:bg-slate-900/50">
              <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">Nuevas Credenciales</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>
            <form onSubmit={handleCreateMember} className="p-6 space-y-4">
              {warning && <div className="bg-rose-50 text-rose-800 p-3 rounded-xl border border-rose-200 flex items-center gap-3 text-sm font-bold"><AlertCircle size={18} />{warning}</div>}
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Usuario / Alias</label>
                <input required type="text" value={newUser.username} onChange={e => {setNewUser({...newUser, username: e.target.value}); setWarning('');}} className="w-full px-4 py-3 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none text-slate-900 dark:text-slate-100 font-bold" placeholder="Ejem: estratega.marta" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Rol en Campaña</label>
                <div className="grid grid-cols-2 gap-2">
                    <button type="button" onClick={() => setNewUser({...newUser, role:'MEMBER'})} className={`py-2 px-3 rounded-xl text-xs font-black uppercase transition-all border-2 ${newUser.role === 'MEMBER' ? 'border-blue-600 bg-blue-50 text-blue-700 dark:bg-blue-900/20' : 'border-slate-100 dark:border-slate-800 text-slate-400'}`}>Integrante</button>
                    <button type="button" onClick={() => setNewUser({...newUser, role:'COORDINATOR'})} className={`py-2 px-3 rounded-xl text-xs font-black uppercase transition-all border-2 ${newUser.role === 'COORDINATOR' ? 'border-indigo-600 bg-indigo-50 text-indigo-700 dark:bg-indigo-900/20' : 'border-slate-100 dark:border-slate-800 text-slate-400'}`}>Coordinador</button>
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Password Temporal</label>
                <input required type="password" value={newUser.password} onChange={e => {setNewUser({...newUser, password: e.target.value}); setWarning('');}} className="w-full px-4 py-3 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none text-slate-900 dark:text-slate-100 font-bold" placeholder="••••••••" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Caducidad de Acceso <span className="text-slate-400 italic font-medium">(Opcional)</span></label>
                <input type="datetime-local" value={newUser.access_expires_at} onChange={e => setNewUser({...newUser, access_expires_at: e.target.value})} className="w-full px-4 py-3 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none text-slate-900 dark:text-slate-100 font-bold" />
              </div>
              <div className="pt-4 flex justify-end gap-3 border-t border-slate-100 dark:border-slate-800/80">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 font-bold text-slate-500">Volver</button>
                <button type="submit" className="px-6 py-2 font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-lg transition-all active:scale-95">Registrar</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {isEditModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl w-full max-w-sm shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden animate-in zoom-in-95">
            <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50 dark:bg-slate-900/50">
              <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 uppercase tracking-tight">Gestionar a: <span className="text-blue-600">{editingMember?.username}</span></h2>
              <button onClick={() => setIsEditModalOpen(false)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>
            <form onSubmit={handleUpdateMember} className="p-6 space-y-4">
              {warning && <div className="bg-rose-50 text-rose-800 p-3 rounded-xl border border-rose-200 text-xs font-bold">{warning}</div>}
              {success && <div className="bg-emerald-50 text-emerald-800 p-3 rounded-xl border border-emerald-200 text-xs font-bold">{success}</div>}
              
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Reestablecer Password</label>
                <input 
                    type="password" 
                    value={editPassword} 
                    onChange={e => setEditPassword(e.target.value)} 
                    className="w-full px-4 py-3 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none text-slate-900 dark:text-slate-100 font-bold" 
                    placeholder="Escribir nuevo password..."
                />
                <p className="text-[10px] text-slate-400 mt-2 italic font-medium">Deja vacío si no deseas cambiar la clave.</p>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Estado del Rol</label>
                <div className="grid grid-cols-2 gap-2">
                    <button type="button" onClick={() => setEditRole('MEMBER')} className={`py-2 px-3 rounded-xl text-xs font-black uppercase transition-all border-2 ${editRole === 'MEMBER' ? 'border-blue-600 bg-blue-50 text-blue-700 dark:bg-blue-900/20' : 'border-slate-100 dark:border-slate-800 text-slate-400'}`}>Integrante</button>
                    <button type="button" onClick={() => setEditRole('COORDINATOR')} className={`py-2 px-3 rounded-xl text-xs font-black uppercase transition-all border-2 ${editRole === 'COORDINATOR' ? 'border-indigo-600 bg-indigo-50 text-indigo-700 dark:bg-indigo-900/20' : 'border-slate-100 dark:border-slate-800 text-slate-400'}`}>Coordinador</button>
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Editar Caducidad</label>
                <input type="datetime-local" value={editExpiresAt} onChange={e => setEditExpiresAt(e.target.value)} className="w-full px-4 py-3 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none text-slate-900 dark:text-slate-100 font-bold" />
                <p className="text-[10px] text-slate-400 mt-2 italic font-medium">Limpia el campo para acceso vitalicio.</p>
              </div>
              <div className="pt-4 flex justify-end gap-3 border-t border-slate-100 dark:border-slate-800/80">
                <button type="button" onClick={() => setIsEditModalOpen(false)} className="px-4 py-2 font-bold text-slate-500">Volver</button>
                <button type="submit" className="px-6 py-2 font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-lg transition-all active:scale-95">Guardar Cambios</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
