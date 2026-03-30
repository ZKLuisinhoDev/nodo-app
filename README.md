# 🛡️ NODO - HunterApp
### *SaaS Estratégico para Gestión de Campañas y Equipos de Alto Rendimiento*

**NODO** es una plataforma SaaS diseñada para la organización milimétrica de campañas políticas y proyectos complejos. Permite la gestión jerárquica de unidades estratégicas (comisiones), el pool de integrantes con roles dinámicos y el seguimiento de tareas en tiempo real bajo un entorno seguro y encriptado.

![NODO Preview](front/src/assets/hero.png)

## 🚀 Características Principales

- **👑 Workflow "Coordinador-First"**: Sistema de roles donde la autoridad se hereda automáticamente del pool de la campaña a las comisiones internas.
- **🏛️ Gestión de Comisiones**: Estructura jerárquica que permite dividir una gran campaña en unidades de trabajo independientes.
- **📋 Kanban de Tareas**: Seguimiento visual de hitos y progresos con asignaciones específicas y estados dinámicos.
- **🔐 Seguridad de Datos**: Implementación de campos encriptados en base de datos para nombres y descripciones sensibles (AES-256).
- **⏳ Control de Acceso**: Sistema de expiración automática de credenciales para integrantes temporales.
- **🌗 Interfaz Premium**: Diseño moderno con modo oscuro nativo, micro-animaciones y estética de alta gama.

## 🛠️ Stack Tecnológico

### **Backend (El Cerebro)**
- **Framework**: Django 5.1.1 + Django REST Framework (DRF).
- **Seguridad**: Encriptación Simétrica (Fernet/Cryptography) y Autenticación JWT.
- **Base de Datos**: SQLite (Desarrollo) / PostgreSQL Ready.
- **Lógica**: Sistema de permisos personalizado por jerarquía de campaña.

### **Frontend (La Experiencia)**
- **Framework**: React 18 + Vite.
- **Estilos**: Tailwind CSS (Estructura) + Vanilla CSS (Aesthetics).
- **Iconografía**: Lucide React.
- **Navegación**: React Router Dom v6.

## ⚙️ Instalación y Configuración

### 1. Clonar el repositorio
```bash
git clone https://github.com/ZKLuisinhoDev/nodo-app.git
cd nodo-app
```

### 2. Backend Setup
```bash
cd backend
python -m venv venv
source venv/bin/activate  # En Windows: .\venv\Scripts\activate
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```

### 3. Frontend Setup
```bash
cd ../front
npm install
npm run dev
```

## 📐 Arquitectura de Datos

NODO utiliza un modelo de **Membresía Intermedia** para gestionar el Pool de Equipo. Esto permite que un usuario sea miembro de múltiples campañas con roles distintos (Coordinador o Integrante), manteniendo la integridad referencial y permitiendo la auditoría de accesos.

---

Desarrollado con ❤️ para la gestión estratégica moderna. 🛡️🗳️🚀💎
