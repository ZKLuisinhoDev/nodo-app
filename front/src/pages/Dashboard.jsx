import { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CheckCircle2, Clock, PlayCircle, Loader2 } from 'lucide-react';
import apiClient from '../api/client';

export default function Dashboard() {
  const { campaignId } = useParams();
  const [commissions, setCommissions] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, [campaignId]);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      // 1. Fetch Commissions for this campaign
      const commResponse = await apiClient.get(`/commissions/?campaign=${campaignId}`);
      const comms = commResponse.data.results || [];
      setCommissions(comms);

      // 2. Fetch Tasks for this campaign
      // For simplicity, we can fetch all tasks the user has access to 
      // or filter them by the commissions we just got.
      const taskResponse = await apiClient.get(`/tasks/`);
      // Filter tasks that belong to our campaign's commissions
      const filteredTasks = (taskResponse.data.results || []).filter(t => 
        comms.some(c => c.id === t.commission)
      );
      setTasks(filteredTasks);
    } catch (err) {
      console.error("Error fetching dashboard data:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const totalTasks = tasks.length;
  const inProgressTasks = tasks.filter(t => t.status === 'IN_PROGRESS').length;
  const completedTasks = tasks.filter(t => t.status === 'DONE').length;

  const getStatusColor = (status) => {
    switch (status) {
      case 'Activo': 
        return 'bg-emerald-100 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 ring-emerald-600/20 dark:ring-emerald-500/20';
      default: 
        return 'bg-slate-100 dark:bg-slate-800/50 text-slate-700 dark:text-slate-400 ring-slate-600/20 dark:ring-slate-700/50';
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 space-y-4">
        <Loader2 className="h-12 w-12 text-blue-500 animate-spin" />
        <p className="text-slate-500 font-medium">Cargando métricas de campaña...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-black tracking-tight text-slate-900 dark:text-slate-100 transition-colors">Tablero</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-slate-900/80 backdrop-blur-md rounded-2xl p-6 border border-slate-100 dark:border-slate-800 shadow-sm dark:shadow-xl shadow-slate-200/50 dark:shadow-black/20 flex items-center justify-between transition-all hover:-translate-y-1 hover:border-slate-300 dark:hover:border-slate-700 group">
          <div>
            <p className="text-sm font-semibold text-slate-500 dark:text-slate-400 mb-1 group-hover:text-slate-700 dark:group-hover:text-slate-300 transition-colors">Tareas Totales</p>
            <h3 className="text-3xl font-bold tracking-tight text-slate-800 dark:text-slate-200">{totalTasks}</h3>
          </div>
          <div className="w-12 h-12 bg-slate-50 dark:bg-slate-800 text-slate-400 rounded-2xl flex items-center justify-center border border-slate-100 dark:border-slate-700/50 shadow-inner group-hover:text-slate-600 dark:group-hover:text-slate-300 transition-colors">
            <Clock size={24} />
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900/80 backdrop-blur-md rounded-2xl p-6 border border-slate-100 dark:border-slate-800 shadow-sm dark:shadow-xl shadow-slate-200/50 dark:shadow-black/20 flex items-center justify-between transition-all hover:-translate-y-1 hover:border-blue-200 dark:hover:border-blue-900/50 group">
          <div>
            <p className="text-sm font-semibold text-slate-500 dark:text-slate-400 mb-1 group-hover:text-blue-600 dark:group-hover:text-blue-300 transition-colors">En Progreso</p>
            <h3 className="text-3xl font-bold tracking-tight text-blue-600 dark:text-blue-400">{inProgressTasks}</h3>
          </div>
          <div className="w-12 h-12 bg-blue-50 dark:bg-blue-500/10 text-blue-500 dark:text-blue-400 rounded-2xl flex items-center justify-center border border-blue-100 dark:border-blue-500/20 shadow-inner group-hover:bg-blue-100 dark:group-hover:bg-blue-500/20 transition-colors">
            <PlayCircle size={24} />
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900/80 backdrop-blur-md rounded-2xl p-6 border border-slate-100 dark:border-slate-800 shadow-sm dark:shadow-xl shadow-slate-200/50 dark:shadow-black/20 flex items-center justify-between transition-all hover:-translate-y-1 hover:border-emerald-200 dark:hover:border-emerald-900/50 group">
          <div>
            <p className="text-sm font-semibold text-slate-500 dark:text-slate-400 mb-1 group-hover:text-emerald-600 dark:group-hover:text-emerald-300 transition-colors">Completadas</p>
            <h3 className="text-3xl font-bold tracking-tight text-emerald-600 dark:text-emerald-400">{completedTasks}</h3>
          </div>
          <div className="w-12 h-12 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-500 dark:text-emerald-400 rounded-2xl flex items-center justify-center border border-emerald-100 dark:border-emerald-500/20 shadow-inner group-hover:bg-emerald-100 dark:group-hover:bg-emerald-500/20 transition-colors">
            <CheckCircle2 size={24} />
          </div>
        </div>
      </div>

      <div>
        <h2 className="text-xl font-bold tracking-wide text-slate-900 dark:text-slate-200 mb-6 transition-colors">Comisiones Activas</h2>
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {commissions.map((comm) => {
            // Simple progress calculation based on tasks
            const commTasks = tasks.filter(t => t.commission === comm.id);
            const progress = commTasks.length > 0 
              ? Math.floor((commTasks.filter(t => t.status === 'DONE').length / commTasks.length) * 100) 
              : 0;

            return (
              <Link 
                key={comm.id} 
                to={`/${campaignId}/commissions/${comm.id}`}
                className="group block bg-white dark:bg-slate-900/60 backdrop-blur-sm rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm dark:shadow-lg shadow-slate-200/50 dark:shadow-black/10 hover:shadow-lg dark:hover:shadow-2xl hover:shadow-blue-900/5 dark:hover:shadow-blue-900/10 hover:border-blue-200 dark:hover:border-blue-500/30 hover:bg-slate-50 dark:hover:bg-slate-900/80 transition-all duration-300 relative overflow-hidden"
              >
                <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-slate-200/50 dark:via-slate-700/50 to-transparent group-hover:via-blue-300/50 dark:group-hover:via-blue-500/30 transition-all"></div>
                
                <div className="flex justify-between items-start mb-4">
                  <h3 className="text-lg font-bold text-slate-800 dark:text-slate-300 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">{comm.name}</h3>
                  <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${getStatusColor('Activo')}`}>
                    Activo
                  </span>
                </div>
                
                <div className="mt-8">
                  <div className="flex justify-between text-xs font-semibold text-slate-500 mb-2">
                    <span className="group-hover:text-slate-600 dark:group-hover:text-slate-400 transition-colors">Progreso Real</span>
                    <span className="text-slate-700 dark:text-slate-300">{progress}%</span>
                  </div>
                  <div className="w-full bg-slate-100 dark:bg-slate-800/80 rounded-full h-2 shadow-inner overflow-hidden flex ring-1 ring-slate-200 dark:ring-slate-700/50">
                    <div 
                      className="bg-blue-500 h-2 rounded-full transition-all duration-1000 ease-out flex-none" 
                      style={{ width: `${progress}%` }}
                    >
                      <div className="w-full h-full bg-[linear-gradient(45deg,transparent_25%,rgba(255,255,255,0.2)_50%,transparent_75%)] bg-[length:1rem_1rem] animate-[shimmer_1s_linear_infinite]"></div>
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
