export const users = [
  { id: 1, name: "Ana Torres", avatar: "A" },
  { id: 2, name: "Roberto Gómez", avatar: "R" },
  { id: 3, name: "Carlos Díaz", avatar: "C" },
];

export const campaigns = [
  { id: 1, title: 'Operación Beta', status: 'Activo' },
  { id: 2, title: 'Lanzamiento Q4', status: 'En pausa' }
];

export const commissions = [
  { id: 1, campaignId: 1, title: "Rediseño de Sitio Web", status: "Activo", progress: 65 },
  { id: 2, campaignId: 1, title: "Campaña de Marketing Q3", status: "En riesgo", progress: 30 },
  { id: 3, campaignId: 2, title: "Lanzamiento de App Móvil", status: "Atrasado", progress: 80 },
];

export const tasks = [
  { id: 1, commissionId: 1, title: "Diseñar mockup de inicio", assignee: 1, status: "completado", dueDate: "2026-03-30", tags: ["Diseño", "UI"] },
  { id: 2, commissionId: 1, title: "Implementar sección principal", assignee: 2, status: "en-progreso", dueDate: "2026-04-02", tags: ["Frontend"] },
  { id: 3, commissionId: 1, title: "Configurar analíticas", assignee: 3, status: "pendiente", dueDate: "2026-04-10", tags: ["Datos"] },
  { id: 4, commissionId: 2, title: "Redactar textos de anuncios", assignee: 1, status: "en-progreso", dueDate: "2026-03-28", tags: ["Copywriting"] },
  { id: 5, commissionId: 2, title: "Crear recursos gráficos", assignee: 2, status: "pendiente", dueDate: "2026-04-05", tags: ["Diseño"] },
];
