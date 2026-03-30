import { useState, useRef, useEffect } from 'react';
import { Outlet, NavLink, useNavigate, useParams, Link } from 'react-router-dom';
import { LayoutDashboard, Briefcase, Bell, Menu, Sun, Moon, LogOut, Settings, CheckCircle2, ArrowLeft, Loader2, Users } from 'lucide-react';
import { useTheme } from '../hooks/useTheme';
import { useAuth } from '../context/AuthContext';
import apiClient from '../api/client';

export default function MainLayout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [activeCampaign, setActiveCampaign] = useState(null);
  const [isCampaignLoading, setIsCampaignLoading] = useState(false);
  
  const { theme, toggleTheme } = useTheme();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { campaignId } = useParams();
  
  const profileRef = useRef(null);
  const notifRef = useRef(null);

  useEffect(() => {
    if (campaignId) {
      fetchCampaign();
    }
  }, [campaignId]);

  const fetchCampaign = async () => {
    setIsCampaignLoading(true);
    try {
      const response = await apiClient.get(`/campaigns/${campaignId}/`);
      setActiveCampaign(response.data);
    } catch (err) {
      console.error("Error fetching campaign details:", err);
    } finally {
      setIsCampaignLoading(false);
    }
  };

  useEffect(() => {
    function handleClickOutside(event) {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setIsProfileOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setIsNotificationsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = () => {
    logout();
  };

  const userInitials = user?.username?.substring(0, 2).toUpperCase() || 'U';

  return (
    <div className="flex h-screen bg-slate-50 dark:bg-slate-950 w-full text-slate-900 dark:text-slate-200 selection:bg-blue-500/30 transition-colors duration-300">
      <aside 
        className={`${isSidebarOpen ? 'w-64' : 'w-20'} transition-all duration-300 ease-in-out bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex flex-col h-full z-10 hidden md:flex shadow-sm dark:shadow-2xl overflow-hidden shrink-0`}
      >
        <div className="h-16 flex items-center justify-center px-4 border-b border-slate-200 dark:border-slate-800/60 shrink-0">
          <Link 
            to="/campaigns" 
            className="text-2xl font-black tracking-tight bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-400 dark:to-indigo-400 bg-clip-text text-transparent flex justify-center items-center w-full transition-all hover:scale-110 active:scale-95 duration-200 cursor-pointer"
          >
            {isSidebarOpen ? 'NODO' : 'N'}
          </Link>
        </div>
        <nav className="flex-1 px-3 py-6 space-y-2 text-slate-600 dark:text-slate-400 font-medium overflow-y-auto custom-scrollbar">
          <NavLink
            to={`/${campaignId}/dashboard`}
            className={({ isActive }) =>
              `flex items-center ${isSidebarOpen ? 'gap-3 px-3' : 'justify-center'} py-2.5 rounded-xl transition-all ${
                isActive 
                  ? 'bg-blue-50 dark:bg-blue-500/10 text-blue-700 dark:text-blue-400 shadow-sm shadow-blue-500/5 font-semibold' 
                  : 'hover:bg-slate-100 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-slate-200'
              }`
            }
            title="Tablero"
          >
            <LayoutDashboard size={20} className="shrink-0" />
            <span className={`transition-all duration-300 whitespace-nowrap overflow-hidden ${isSidebarOpen ? 'opacity-100 max-w-xs' : 'opacity-0 max-w-0 hidden'}`}>Tablero</span>
          </NavLink>
          <NavLink
            to={`/${campaignId}/commissions`}
            className={({ isActive }) =>
              `flex items-center ${isSidebarOpen ? 'gap-3 px-3' : 'justify-center'} py-2.5 rounded-xl transition-all ${
                isActive 
                  ? 'bg-blue-50 dark:bg-blue-500/10 text-blue-700 dark:text-blue-400 shadow-sm shadow-blue-500/5 font-semibold' 
                  : 'hover:bg-slate-100 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-slate-200'
              }`
            }
            title="Comisiones"
          >
            <Briefcase size={20} className="shrink-0" />
            <span className={`transition-all duration-300 whitespace-nowrap overflow-hidden ${isSidebarOpen ? 'opacity-100 max-w-xs' : 'opacity-0 max-w-0 hidden'}`}>Comisiones</span>
          </NavLink>
          <NavLink
            to={`/${campaignId}/team`}
            className={({ isActive }) =>
              `flex items-center ${isSidebarOpen ? 'gap-3 px-3' : 'justify-center'} py-2.5 rounded-xl transition-all ${
                isActive 
                  ? 'bg-blue-50 dark:bg-blue-500/10 text-blue-700 dark:text-blue-400 shadow-sm shadow-blue-500/5 font-semibold' 
                  : 'hover:bg-slate-100 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-slate-200'
              }`
            }
            title="Equipo"
          >
            <Users size={20} className="shrink-0" />
            <span className={`transition-all duration-300 whitespace-nowrap overflow-hidden ${isSidebarOpen ? 'opacity-100 max-w-xs' : 'opacity-0 max-w-0 hidden'}`}>Equipo Estratégico</span>
          </NavLink>
        </nav>
        <div className="p-3 border-t border-slate-200 dark:border-slate-800/60 transition-colors">
          <Link 
            to="/campaigns"
            className={`flex items-center ${isSidebarOpen ? 'gap-3 px-3' : 'justify-center'} py-2.5 rounded-xl transition-all font-bold text-slate-500 hover:text-white hover:bg-rose-500 dark:hover:bg-rose-600 shadow-sm hover:shadow-rose-500/30 active:scale-95 duration-200`}
            title="Volver a Campañas"
          >
            <ArrowLeft size={20} className="shrink-0" />
            <span className={`transition-all duration-300 whitespace-nowrap overflow-hidden ${isSidebarOpen ? 'opacity-100 max-w-xs ml-3' : 'opacity-0 max-w-0 hidden'}`}>Cambiar Campaña</span>
          </Link>
        </div>
      </aside>

      <div className="flex-1 flex flex-col h-full overflow-hidden bg-slate-50 dark:bg-slate-950 transition-colors duration-300 min-w-0">
        <header className="h-16 bg-white/80 dark:bg-slate-900/50 backdrop-blur-md border-b border-slate-200 dark:border-slate-800/60 flex items-center justify-between px-4 sm:px-8 z-20 transition-colors duration-300 shrink-0 relative">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="p-2 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors hidden md:block"
            >
              <Menu size={20} />
            </button>
            <Link to="/campaigns" className="md:hidden text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200">
              <ArrowLeft size={20} />
            </Link>
          </div>
          
          <div className="absolute left-1/2 -translate-x-1/2 hidden md:flex items-center gap-3">
            {isCampaignLoading ? (
              <Loader2 size={16} className="text-blue-500 animate-spin" />
            ) : (
              <>
                <h2 className="text-lg font-black tracking-tight text-slate-800 dark:text-slate-100 whitespace-nowrap">
                  {activeCampaign?.name || 'Campaña Desconocida'}
                </h2>
                {activeCampaign && (
                  <span className={`text-[10px] px-2 py-0.5 rounded-full uppercase tracking-wider font-bold ${activeCampaign.status === 'En pausa' ? 'bg-slate-100 dark:bg-slate-500/10 text-slate-700 dark:text-slate-400' : 'bg-emerald-100 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'}`}>
                    {activeCampaign.status || 'Activo'}
                  </span>
                )}
              </>
            )}
          </div>
          
          <div className="flex items-center gap-2 sm:gap-5">
            <button 
              onClick={toggleTheme}
              className="p-2 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-amber-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors group"
              title="Alternar tema"
            >
              {theme === 'dark' ? <Sun size={20} className="group-hover:rotate-90 transition-transform duration-500" /> : <Moon size={20} className="group-hover:-rotate-12 transition-transform duration-500" />}
            </button>

            {/* Notifications Dropdown */}
            <div className="relative" ref={notifRef}>
              <button 
                onClick={() => {
                  setIsNotificationsOpen(!isNotificationsOpen);
                  setIsProfileOpen(false);
                }}
                className={`relative p-2 rounded-full transition-colors group ${isNotificationsOpen ? 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200' : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 hover:bg-slate-100 dark:hover:text-slate-200 dark:hover:bg-slate-800'}`}
              >
                <Bell size={20} className="group-hover:rotate-12 transition-transform"/>
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-rose-500 rounded-full shadow-[0_0_8px_rgba(244,63,94,0.4)] dark:shadow-[0_0_8px_rgba(244,63,94,0.8)] border border-white dark:border-slate-900"></span>
              </button>

              {isNotificationsOpen && (
                <div className="absolute right-0 mt-3 w-80 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 shadow-2xl dark:shadow-black/50 rounded-2xl overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200 z-50">
                  <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800/80 flex items-center justify-between bg-slate-50/50 dark:bg-slate-900/50">
                    <h3 className="font-bold text-slate-800 dark:text-slate-200">Notificaciones</h3>
                    <span className="text-xs bg-blue-100 dark:bg-blue-500/20 text-blue-700 dark:text-blue-400 px-2 py-0.5 rounded-full font-bold">1 Nueva</span>
                  </div>
                  <div className="max-h-80 overflow-y-auto w-full custom-scrollbar flex flex-col items-center">
                    <div className="p-4 border-b border-slate-50 dark:border-slate-800/50 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer flex gap-3 w-full">
                      <div className="w-8 h-8 rounded-full bg-emerald-100 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                        <CheckCircle2 size={16} />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-slate-800 dark:text-slate-200 leading-snug">Se completó el registro del proyecto inicial exitosamente.</p>
                        <span className="text-xs text-slate-400 dark:text-slate-500 mt-1 block">Hace 2 horas</span>
                      </div>
                    </div>
                  </div>
                  <div className="p-2 border-t border-slate-100 dark:border-slate-800/80 bg-slate-50/30 dark:bg-slate-900/30 text-center">
                    <button className="text-sm font-semibold text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 w-full py-1.5 transition-colors">Marcar todas como leídas</button>
                  </div>
                </div>
              )}
            </div>

            {/* Profile Dropdown */}
            <div className="relative" ref={profileRef}>
              <div 
                onClick={() => {
                  setIsProfileOpen(!isProfileOpen);
                  setIsNotificationsOpen(false);
                }}
                className={`flex items-center gap-3 cursor-pointer group p-1.5 pr-3 rounded-full border transition-all ${isProfileOpen ? 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700' : 'border-transparent hover:bg-slate-100 dark:hover:bg-slate-800 hover:border-slate-200 dark:hover:border-slate-700'}`}
              >
                <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-slate-800 flex items-center justify-center font-bold text-blue-700 dark:text-slate-300 shadow-sm transition-colors border border-blue-200 dark:border-slate-600/50">
                  {userInitials}
                </div>
                <span className="text-sm font-semibold text-slate-700 dark:text-slate-300 group-hover:text-blue-600 dark:group-hover:text-slate-100 transition-colors hidden sm:block capitalize">
                  {user?.username}
                </span>
              </div>

              {isProfileOpen && (
                <div className="absolute right-0 mt-3 w-56 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 shadow-2xl dark:shadow-black/50 rounded-2xl overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200 z-50">
                  <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-900/50">
                    <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Conectado como</p>
                    <p className="text-sm font-bold text-slate-900 dark:text-slate-100 mt-0.5 truncate uppercase">{user?.username || 'Hunter User'}</p>
                  </div>
                  <div className="p-2 flex flex-col gap-1">
                    <button className="flex items-center gap-2.5 px-3 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors w-full text-left">
                      <Settings size={16} className="text-slate-400 dark:text-slate-500" />
                      Configuración
                    </button>
                    <div className="h-px bg-slate-100 dark:bg-slate-800/80 my-1 mx-2"></div>
                    <button 
                      onClick={handleLogout}
                      className="flex items-center gap-2.5 px-3 py-2.5 text-sm font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 rounded-xl transition-colors w-full text-left"
                    >
                      <LogOut size={16} />
                      Cerrar Sesión
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-auto p-4 sm:p-8 md:p-10 custom-scrollbar">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
