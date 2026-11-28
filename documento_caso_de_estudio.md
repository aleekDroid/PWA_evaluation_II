# DOCUMENTO DEL CASO DE ESTUDIO
## Sistema Integrado de Gestión de Tickets de Soporte Técnico (HelpDesk PWA)

---

### DATOS GENERALES
- **Proyecto**: Aplicación Web Progresiva para la Gestión de Incidencias y Tickets
- **Entorno de Ejecución**: Node.js (Vite + React)
- **Base de Datos & Auth**: Supabase (PostgreSQL + pgcrypto)
- **Plataforma de Despliegue**: Vercel
- **Tecnología PWA**: Service Worker + Web App Manifest + IndexedDB (`idb`)

---

## 1. JUSTIFICACIÓN DE LAS PLATAFORMAS Y HERRAMIENTAS UTILIZADAS

### 1.1 Entorno de Ejecución y Frontend: Node.js, Vite y React
- **Node.js (v20+)**: Proporciona un entorno robusto, estandarizado y ágil para el manejo de dependencias mediante `npm` y la ejecución de scripts de automatización y construcción.
- **Vite**: Seleccionado sobre herramientas tradicionales por su velocidad extrema de bundling, soporte nativo para ES Modules y hot-module replacement (HMR) instantáneo, generando un paquete de distribución (`dist`) ligero optimizado para aplicaciones PWA.
- **React (v18)**: Ofrece una arquitectura basada en componentes declarativos y reutilizables. Facilita la gestión del estado reactivo de las solicitudes de tickets, el filtrado dinámico en tiempo real y la sincronización transparente entre la interfaz de usuario y el almacenamiento local.

### 1.2 Estilos e Interfaz Visual: Tailwind CSS & Lucide Icons
- **Tailwind CSS**: Permite construir una interfaz totalmente responsiva (mobile-first, tablet y desktop), profesional y personalizada. Evita el diseño genérico común de plantillas por IA. Se implementó una paleta de colores sobria y moderna (`slate`, `indigo`, `emerald`, `amber`, `blue`).
- **Badges Semáforo**: Representación de estados del ticket con código de color de semáforo sin necesidad de emojis:
  - **Pendiente**: Badge Ámbar/Amarillo (`bg-amber-100 text-amber-800 border-amber-300`).
  - **En proceso**: Badge Azul (`bg-blue-100 text-blue-800 border-blue-300`).
  - **Completado**: Badge Verde (`bg-emerald-100 text-emerald-800 border-emerald-300`).
- **Lucide Icons**: Conjunto de íconos vectoriales SVG minimalistas que enriquecen la legibilidad de la aplicación.

### 1.3 Almacenamiento Remoto y Autenticación: Supabase (PostgreSQL)
- **Supabase**: Solución Serverless Backend que integra una base de datos relacional PostgreSQL con capacidades de autenticación y Row Level Security (RLS).
- **pgcrypto & bcrypt**: Garantiza la encriptación segura de contraseñas de usuarios.
- **Triggers en PostgreSQL**: Automatiza el registro exacto de la fecha y hora de resolución (`resolved_at`) cuando el estado de un ticket pasa a `'Completado'`.

### 1.4 Almacenamiento Local y Capacidades Offline (PWA): Service Worker e IndexedDB
- **IndexedDB (`idb`)**: Proporciona almacenamiento estructurado del lado del cliente. Garantiza la lectura de tickets guardados localmente cuando el dispositivo no cuenta con conexión a Internet y gestiona una cola de sincronización (`sync_tickets`) para los tickets creados sin conexión.
- **Service Worker (`sw.js`)**: Cachea los recursos estáticos (HTML, JS, CSS, iconos) y gestiona la estrategia de fallback offline para que la app sea instalable y funcional sin red.

### 1.5 Plataforma de Despliegue: Vercel
- **Vercel**: Elección óptima para el hospedaje de aplicaciones frontend PWA generadas con Vite. Ofrece integración continua con GitHub, certificado SSL/HTTPS gratuito (requisito indispensable para que los Service Workers y la PWA funcionen en navegadores) y CDN global.

---

## 2. PARÁMETROS DE CONFIGURACIÓN DE LAS PLATAFORMAS Y HERRAMIENTAS

### 2.1 Configuración de Vite y PWA
- **`vite.config.js`**:
  ```js
  import { defineConfig } from 'vite';
  import react from '@vitejs/plugin-react';

  export default defineConfig({
    plugins: [react()],
    server: { port: 3000 }
  });
  ```
- **Manifest PWA (`public/manifest.json`)**:
  - `name`: "Sistema de Gestión de Tickets"
  - `short_name`: "TicketsPWA"
  - `start_url`: "/"
  - `display`: "standalone"
  - `theme_color`: "#0f172a"
  - `background_color`: "#0f172a"
  - `icons`: Iconos de 192x192 y 512x512 en formato PNG.

### 2.2 Variables de Entorno (`.env`)
```env
VITE_SUPABASE_URL=https://oqcqwwbjjwtlnmyutgzo.supabase.co
VITE_SUPABASE_ANON_KEY=sb_publishable_Jj6mXio_95u4CFYla9XG9w_c3ssL_1K
```

### 2.3 Script de Base de Datos y Semilla (`supabase_schema.sql`)
Extensión, tablas y triggers ejecutados en Supabase:
- Extensión: `CREATE EXTENSION IF NOT EXISTS pgcrypto;`
- Tabla `public.profiles`: `(id UUID, name TEXT, email TEXT UNIQUE, role TEXT)`
- Tabla `public.tickets`: `(id UUID, user_id UUID, user_name TEXT, subject TEXT, description TEXT, status TEXT, created_at TIMESTAMPTZ, resolved_at TIMESTAMPTZ)`
- Trigger `trg_ticket_resolved_at`: Asigna `resolved_at = NOW()` en status `'Completado'`.
- **Credenciales Semilla Precargadas**:
  - **Administrador**: `admin@gmail.com` | Contraseña: `Admin123`
  - **Usuario cliente 1**: `juan.perez@gmail.com` | Contraseña: `Admin123`
  - **Usuario cliente 2**: `maria.lopez@gmail.com` | Contraseña: `Admin123`

---

## 3. REPORTE DE PRUEBAS EVIENCIADAS

| ID | Caso de Prueba | Descripción del Test | Resultado Esperado | Estado |
|---|---|---|---|---|
| **CP-01** | Validaciones de Registro | Registrar usuario con contraseña corta (<8 caracteres) o sin mayúscula | Muestra error descriptivo y bloquea el envío | **PASÓ** |
| **CP-02** | Confirmación de Contraseña | Registrar usuario con contraseñas no coincidentes | Muestra "Las contraseñas no coinciden" | **PASÓ** |
| **CP-03** | Autenticación Admin | Iniciar sesión con `admin@gmail.com` / `Admin123` | Redirecciona a `/admin` con panel completo | **PASÓ** |
| **CP-04** | Autenticación Usuario | Iniciar sesión con `juan.perez@gmail.com` / `Admin123` | Redirecciona a `/dashboard` con sus tickets | **PASÓ** |
| **CP-05** | Creación de Ticket | Usuario crea ticket de soporte | Auto-registra nombre del usuario y fecha/hora exacta | **PASÓ** |
| **CP-06** | Badges Semáforo | Visualización de cards de tickets | Muestra badge Ámbar (Pendiente), Azul (En proceso) o Verde (Completado) | **PASÓ** |
| **CP-07** | Recuadros KPI Admin | Header de Dashboard Administrador | Muestra 3 recuadros con totales de tickets Pendientes, En Proceso y Resueltos | **PASÓ** |
| **CP-08** | Auto `resolved_at` | Admin cambia estado a `Completado` | Asigna fecha/hora de resolución y calcula tiempo de respuesta | **PASÓ** |
| **CP-09** | Protección de Rutas | Usuario normal ingresa por URL a `/admin` | Bloquea acceso y redirige de inmediato a `/dashboard` | **PASÓ** |
| **CP-10** | Modo Offline (IndexedDB) | Crear ticket sin conexión a Internet (Modo Avión) | Guarda ticket en IndexedDB con badge `Offline` | **PASÓ** |
| **CP-11** | Sincronización Offline | Reconectar a Internet | Sincroniza tickets locales a Supabase y notifica al usuario | **PASÓ** |
| **CP-12** | Instalabilidad PWA | Abrir aplicación en navegador compatible | Permite instalar la PWA en el dispositivo | **PASÓ** |

---

## 4. VÍNCULO (URL) DE LA APLICACIÓN PUBLICADA Y GUÍA DE DESPLIEGUE

### 4.1 URL de la Aplicación Publicada y Repositorio
- **Enlace de Producción (Vercel)**: [https://pwa-evaluation-ii-l46k.vercel.app/](https://pwa-evaluation-ii-l46k.vercel.app/)
- **Repositorio de Código Fuente (GitHub)**: [https://github.com/aleekDroid/PWA_evaluation_II.git](https://github.com/aleekDroid/PWA_evaluation_II.git)

### 4.2 Guía Paso a Paso para Despliegue Completo

#### Paso 1: Configurar la Base de Datos en Supabase
1. Ingresa a tu panel de [Supabase](https://supabase.com/).
2. Crea un nuevo proyecto o utiliza el existente.
3. Dirígete a la sección **SQL Editor**.
4. Copia el contenido del archivo [`supabase_schema.sql`](file:///C:/Users/sxrgi/Documents/IDGS16/PWA/Evaluation_II/supabase_schema.sql) e impleméntalo haciendo clic en **Run**. Esto creará la extensión `pgcrypto`, las tablas, los triggers y los usuarios/tickets de prueba.

#### Paso 2: Crear el Repositorio en GitHub y Subir el Código Fuente
1. Abre tu terminal en la carpeta del proyecto (`C:\Users\sxrgi\Documents\IDGS16\PWA\Evaluation_II`).
2. Ejecuta los siguientes comandos en PowerShell/Cmd:
   ```bash
   git init
   git add .
   git commit -m "Initial commit - PWA Gestión de Tickets"
   git branch -M main
   git remote add origin https://github.com/aleekDroid/PWA_evaluation_II.git
   git push -u origin main
   ```

#### Paso 3: Desplegar en Vercel
1. Ingresa a tu cuenta de [Vercel](https://vercel.com/).
2. Haz clic en **Add New Project** e importa tu repositorio de GitHub `ticket-pwa`.
3. En **Environment Variables**, agrega:
   - `VITE_SUPABASE_URL`: Tu URL de Supabase.
   - `VITE_SUPABASE_ANON_KEY`: Tu clave anónima pública de Supabase.
4. Haz clic en **Deploy**.
5. ¡Listo! Obtendrás tu enlace publicado con HTTPS y PWA 100% activa.
