# Alianza Francesa - Sistema de Gestión Educativa - Frontend

## 📋 Descripción del Proyecto

Sistema web integral de gestión educativa para Alianza Francesa, desarrollado en **React** con **Vite**. La aplicación proporciona módulos completos para:

- 👥 Gestión de usuarios y roles
- 📚 Administración académica (aulas, cursos, comisiones)
- 💰 Control financiero (tesorería, recibos, caja)
- 👨‍🏫 Gestión de nómina y payroll
- 📊 Reportes y estadísticas
- 👨‍🎓 Portal para estudiantes
- 🏫 Gestión de aulas y horarios

---

## 🛠️ Tecnologías Utilizadas

### Core
- **React** `^18.2.0` - Librería UI principal
- **React Router DOM** `^7.18.2` - Enrutamiento de aplicación SPA
- **Vite** `^5.1.6` - Build tool y dev server
- **Axios** `^1.6.8` - Cliente HTTP con interceptores

### State Management & Data Fetching
- **TanStack React Query** `^5.101.4` - Gestión de estado del servidor y caché
- **use-debounce** `^10.1.1` - Debouncing para búsquedas y filtros

### Estilos
- **Tailwind CSS** `^3.4.1` - Framework CSS utility-first
- **PostCSS** `^8.4.35` - Procesador CSS
- **Autoprefixer** `^10.4.18` - Prefijos CSS automáticos

### Herramientas de Desarrollo
- **@vitejs/plugin-react** `^4.2.1` - Plugin de React para Vite

---

## 📁 Estructura del Proyecto

```
alianza-francesa-frontend/
├── index.html                 # HTML principal
├── package.json              # Dependencias y scripts
├── vite.config.js            # Configuración de Vite
├── postcss.config.js         # Configuración de PostCSS
├── tailwind.config.js        # Configuración de Tailwind CSS
│
└── src/
    ├── main.jsx              # Punto de entrada React con QueryClient
    ├── App.jsx               # Componente raíz con rutas protegidas
    │
    ├── api/                  # Clientes API por módulo
    │   ├── client.js         # Cliente Axios configurado
    │   ├── authApi.js        # Endpoints de autenticación
    │   ├── userApi.js        # CRUD de usuarios
    │   ├── academicApi.js    # Gestión de aulas, cursos, comisiones
    │   ├── studentApi.js     # Portal y datos de estudiantes
    │   ├── teacherApi.js     # Datos de docentes y asistencia
    │   ├── financeApi.js     # Tesorería, recibos, caja
    │   ├── payrollApi.js     # Nómina y payroll
    │   ├── accountApi.js     # Gestión de cuentas corrientes
    │   └── reportApi.js      # Descarga de reportes y PDFs
    │
    ├── hooks/                # Hooks personalizados
    │   └── useAuth.jsx       # Context de autenticación global
    │
    ├── components/           # Componentes reutilizables
    │   └── MainLayout.jsx    # Layout principal con navbar
    │
    ├── ui/                   # Componentes primitivos UI
    │   ├── Button.jsx        # Botones reutilizables
    │   ├── Input.jsx         # Inputs reutilizables
    │   ├── Modal.jsx         # Modales genéricos
    │   ├── Table.jsx         # Tablas reutilizables
    │   └── Badge.jsx         # Badges para estados
    │
    ├── pages/                # Páginas principales (rutas)
    │   ├── LoginPage.jsx     # Login
    │   ├── DashboardPage.jsx # Panel principal
    │   ├── UsersPage.jsx     # Gestión de usuarios
    │   ├── AcademicPage.jsx  # Aulas, cursos, comisiones
    │   ├── RoomsPage.jsx     # Gestión de aulas
    │   ├── TeacherDashboardPage.jsx  # Dashboard de docentes
    │   ├── StudentPortalPage.jsx     # Portal de estudiantes
    │   ├── PayrollPage.jsx   # Gestión de nómina
    │   └── FinancePage.jsx   # Gestión financiera
    │
    ├── blocks/               # Bloques de funcionalidad complejos
    │   ├── UserFormModal.jsx          # Formulario de usuarios
    │   ├── CourseFormModal.jsx        # Formulario de cursos
    │   ├── RoomFormModal.jsx          # Formulario de aulas
    │   ├── CommissionFormModal.jsx    # Formulario de comisiones
    │   ├── EnrollmentBlock.jsx        # Inscripciones
    │   ├── AttendanceModal.jsx        # Control de asistencia
    │   ├── ReceiptFormBlock.jsx       # Emisión de recibos
    │   ├── ReceiptDetailModal.jsx     # Detalle de recibos
    │   ├── CashMovementModal.jsx      # Movimientos de caja
    │   ├── ArqueoBlock.jsx            # Arqueo de caja
    │   ├── PayrollPreviewBlock.jsx    # Vista previa de nómina
    │   ├── PayrollDetailModal.jsx     # Detalle de nómina
    │   ├── StudentCtaCteBlock.jsx     # Cuenta corriente de estudiantes
    │   ├── AccountStatementBlock.jsx  # Estado de cuenta
    │   ├── SubstitutionModal.jsx      # Sustituciones de docentes
    │   ├── PriceListBlock.jsx         # Gestión de precios
    │   ├── PriceItemModal.jsx         # Formulario de precios
    │   ├── DetailViewModal.jsx        # Visor genérico de detalles
    │   ├── ReportExportBlock.jsx      # Exportación de reportes
    │   ├── FeeGeneratorBlock.jsx      # Generador de aranceles
    │   ├── ParamsBlock.jsx            # Parámetros del sistema
    │   ├── WeeklyScheduleBlock.jsx    # Horarios semanales
    │   ├── WeeklyRoomAgendaBlock.jsx  # Agenda de aulas
    │   ├── RoomScheduleBlock.jsx      # Horarios de aulas
    │   ├── CommissionDetailModal.jsx  # Detalle de comisiones
    │   └── WorkHoursSummaryModal.jsx  # Resumen de horas trabajadas
    │
    ├── styles/               # Estilos globales
    │   ├── index.css         # Variables CSS y reset
    │   ├── global.css        # Estilos globales
    │   ├── AcademicPage.css
    │   ├── FinancePage.css
    │   ├── PayrollPage.css
    │   ├── StudentPortal.css
    │   └── TeacherDashboard.css
    │
    └── utils/                # Utilidades
        ├── exporter.js       # Funciones para exportación de datos
        └── formatters.js     # Funciones de formato (fechas, moneda, etc.)
```

---

## 🚀 Instalación y Setup

### Requisitos Previos
- **Node.js** `>= 16.x`
- **npm** `>= 8.x` o **yarn**

### Pasos de Instalación

```bash
# 1. Clonar el repositorio
git clone https://github.com/airegla/alianza-frontend.git
cd alianza-frontend

# 2. Instalar dependencias
npm install
# o si usas yarn
yarn install

# 3. Crear archivo .env.local (ver sección de Variables de Entorno)
cp .env.example .env.local

# 4. Iniciar servidor de desarrollo
npm run dev
```

La aplicación estará disponible en `http://localhost:5173`

---

## 📦 Scripts Disponibles

```bash
# Inicia el servidor de desarrollo
npm run dev

# Compila para producción
npm run build

# Visualiza la compilación de producción localmente
npm run preview
```

---

## 🔧 Configuración

### Variables de Entorno

Crea un archivo `.env.local` en la raíz del proyecto:

```env
# URL de la API backend
VITE_API_URL=http://localhost:4000/api

# Ambiente
VITE_ENV=development
```

### Configuración de Vite

```javascript
// vite.config.js
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
  },
});
```

### Configuración de Tailwind CSS

El proyecto utiliza Tailwind CSS para estilos. El archivo de configuración está en `tailwind.config.js`.

---

## 🔐 Autenticación y Seguridad

### Flujo de Autenticación

1. **Login**: Usuario ingresa credenciales en `/login`
2. **Token JWT**: Backend retorna token que se almacena en `localStorage`
3. **Interceptores**: Axios adjunta token automáticamente en headers
4. **Validación**: Cada ruta protegida valida el token
5. **Refresh**: Al expirar (401), se redirige a login

### Context de Autenticación

El hook `useAuth` proporciona:

```javascript
const { user, token, loading, login, logout, hasRole } = useAuth();

// Verificar roles
if (useAuth().hasRole('ADMIN', 'PROFESOR')) {
  // Usuario es admin o profesor
}
```

### Tipos de Roles

```
- ADMIN       : Acceso total al sistema
- PROFESOR    : Gestión académica y docentes
- ESTUDIANTE  : Acceso al portal
- SOCIO       : Acceso limitado al portal
- TESORERO    : Gestión financiera
```

### Rutas Protegidas

```javascript
<Route
  path="/users"
  element={
    <ProtectedRoute allowedRoles={['ADMIN']}>
      <UsersPage />
    </ProtectedRoute>
  }
/>
```

---

## 📡 Endpoints API

### Autenticación

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| `POST` | `/auth/login` | Login con email y password |
| `GET` | `/auth/me` | Obtener perfil del usuario actual |
| `PUT` | `/auth/change-password` | Cambiar contraseña |

**Ejemplo Request:**
```javascript
const res = await authApi.login('user@alianza.com', 'password123');
// Retorna: { token: 'jwt_token', user: { id, email, roles, ... } }
```

---

### Usuarios

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| `GET` | `/users?page=1&limit=10` | Listar usuarios con paginación |
| `GET` | `/users/:id` | Obtener usuario por ID |
| `POST` | `/users` | Crear nuevo usuario |
| `PUT` | `/users/:id` | Actualizar usuario |
| `PATCH` | `/users/:id/status` | Cambiar estado de usuario |

**Ejemplo:**
```javascript
const users = await getUsers({ page: 1, limit: 20 });
const user = await createUser({ email: 'new@user.com', name: 'Juan', roles: ['PROFESOR'] });
```

---

### Académico

#### Aulas
| Método | Endpoint | Descripción |
|--------|----------|-------------|
| `GET` | `/academic/rooms` | Listar todas las aulas |
| `POST` | `/academic/rooms` | Crear nueva aula |
| `PUT` | `/academic/rooms/:id` | Actualizar aula |
| `DELETE` | `/academic/rooms/:id` | Eliminar aula |
| `GET` | `/rooms/calendar` | Obtener calendario de aulas |

#### Cursos
| Método | Endpoint | Descripción |
|--------|----------|-------------|
| `GET` | `/academic/courses?search=texto` | Listar cursos con búsqueda |
| `POST` | `/academic/courses` | Crear nuevo curso |
| `PUT` | `/academic/courses/:id` | Actualizar curso |
| `DELETE` | `/academic/courses/:id` | Eliminar curso |

#### Comisiones
| Método | Endpoint | Descripción |
|--------|----------|-------------|
| `GET` | `/academic/commissions` | Listar comisiones |
| `POST` | `/academic/commissions` | Crear comisión |
| `PUT` | `/academic/commissions/:id` | Actualizar comisión |
| `DELETE` | `/academic/commissions/:id` | Eliminar comisión |

---

### Finanzas

#### Tesorería - Precios
| Método | Endpoint | Descripción |
|--------|----------|-------------|
| `GET` | `/finance/prices` | Listar precios |
| `POST` | `/finance/prices` | Crear precio |
| `PUT` | `/finance/prices/:id` | Actualizar precio |
| `DELETE` | `/finance/prices/:id` | Eliminar precio |
| `POST` | `/finance/prices/bulk` | Actualizar múltiples precios |

#### Tesorería - Cuentas Corrientes
| Método | Endpoint | Descripción |
|--------|----------|-------------|
| `GET` | `/finance/account-statement/:userId` | Estado de cuenta de usuario |
| `POST` | `/finance/debit` | Crear débito en cuenta |
| `PATCH` | `/finance/account-movement/:id/cancel` | Cancelar movimiento |

#### Tesorería - Recibos
| Método | Endpoint | Descripción |
|--------|----------|-------------|
| `POST` | `/finance/receipts` | Emitir recibo |
| `GET` | `/finance/receipts?filters=...` | Listar recibos |
| `PATCH` | `/finance/receipts/:id/payment-method` | Cambiar método de pago |
| `DELETE` | `/finance/receipts/:id` | Eliminar recibo |
| `GET` | `/finance/receipts/:id/pdf` | Descargar PDF de recibo |

#### Tesorería - Caja y Arqueo
| Método | Endpoint | Descripción |
|--------|----------|-------------|
| `GET` | `/finance/cash/current` | Estado actual de caja |
| `POST` | `/finance/cash/movements` | Registrar movimiento de caja |
| `POST` | `/finance/cash/close` | Cierre de caja |
| `GET` | `/finance/cash/history` | Historial de cierres |

#### Tesorería - Parámetros
| Método | Endpoint | Descripción |
|--------|----------|-------------|
| `GET` | `/finance/parameters` | Obtener parámetros del sistema |
| `PUT` | `/finance/parameters` | Actualizar parámetros |

#### Reportes
| Método | Endpoint | Descripción |
|--------|----------|-------------|
| `GET` | `/finance/reports/debtors` | Reporte de deudores |
| `GET` | `/finance/reports/export?params=...` | Exportar reporte CSV |

---

### Estudiantes

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| `GET` | `/student/cta-cte` | Cuenta corriente del estudiante |
| `GET` | `/student/receipts` | Recibos emitidos |
| `GET` | `/student/schedule` | Horarios de cursos |
| `GET` | `/student/attendance` | Asistencias |
| `GET` | `/student/courses` | Cursos inscritos |
| `GET` | `/student/profile` | Perfil del estudiante |
| `PUT` | `/student/profile` | Actualizar perfil |

---

### Docentes

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| `GET` | `/teacher/profile` | Perfil del docente |
| `PUT` | `/teacher/profile` | Actualizar perfil del docente |
| `GET` | `/teacher/attendance?commissionId=X&date=YYYY-MM-DD` | Hoja de asistencia |
| `POST` | `/teacher/attendance` | Guardar asistencias |
| `GET` | `/teacher/attendance/history/:commissionId` | Historial de asistencias |
| `POST` | `/teacher/substitutions` | Crear sustitución |
| `GET` | `/teacher/substitutions?filters=...` | Listar sustituciones |
| `GET` | `/teacher/worked-hours?month=X&year=Y&teacherId=Z` | Horas trabajadas |
| `GET` | `/payroll` | Nóminas del docente |

---

### Nómina

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| `GET` | `/payroll/preview?params=...` | Vista previa de nómina |
| `POST` | `/payroll` | Crear nómina |
| `GET` | `/payroll?filters=...` | Listar nóminas |
| `GET` | `/payroll/:id` | Obtener nómina por ID |
| `PATCH` | `/payroll/:id/status` | Cambiar estado de nómina |
| `DELETE` | `/payroll/:id` | Eliminar nómina |

---

## 🎯 Patrones y Convenciones

### Estructura de Carpetas
- **api/**: Servicios y clientes HTTP, uno por módulo
- **components/**: Componentes de layout y UI compartidos
- **pages/**: Componentes de página (coinciden con rutas)
- **blocks/**: Componentes complejos, generalmente modales o secciones grandes
- **ui/**: Primitivos reutilizables (Button, Input, Modal, etc.)
- **hooks/**: Custom hooks, principalmente context providers
- **utils/**: Funciones puras de utilidad
- **styles/**: CSS global y por página

### Nombrado de Archivos
- **Componentes React**: PascalCase (e.g., `UserFormModal.jsx`)
- **Módulos JS**: camelCase (e.g., `formatters.js`)
- **Imports**: Preferir nombrados para claridad
- **Exports**: Exportar por defecto + named exports cuando aplique

### Gestión de Estado
- **Autenticación**: useAuth Hook + Context API
- **Datos del servidor**: TanStack React Query con `useQuery` y `useMutation`
- **Estado local**: useState para datos transitorios

### Formularios
- Usar componentes UI primitivos (`Input`, `Button`, etc.)
- Validar en el cliente antes de enviar
- Mostrar errores de servidor al usuario
- Loading states durante envío

### Modales y Dialogs
- Usar componente `Modal` genérico
- Props para título, contenido, acciones
- Callback para confirmar/cancelar
- Animar con Tailwind (opacity, scale)

---

## 🔄 Cliente HTTP (Axios)

### Configuración

El cliente está configurado en `src/api/client.js`:

```javascript
const client = axios.create({
  baseURL: 'http://localhost:4000/api',
  headers: { 'Content-Type': 'application/json' },
});
```

### Interceptores

**Request**: Adjunta token JWT automáticamente
```javascript
client.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
```

**Response**: Maneja expiración de sesión (401)
```javascript
client.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);
```

### Uso

```javascript
// En un hook o componente
import { useQuery, useMutation } from '@tanstack/react-query';
import { getUsers } from '@/api/userApi';

function UsersComponent() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['users'],
    queryFn: getUsers,
  });

  return (
    <>
      {isLoading && <p>Cargando...</p>}
      {error && <p>Error: {error.message}</p>}
      {data?.map(user => <div key={user.id}>{user.name}</div>)}
    </>
  );
}
```

---

## 🧪 Testing

_Recomendación: Integrar Jest y React Testing Library_

```bash
npm install --save-dev jest @testing-library/react @testing-library/jest-dom
```

---

## 📚 Ejemplos Comunes

### Autenticación

```javascript
import { useAuth } from '@/hooks/useAuth';

function LoginComponent() {
  const { login } = useAuth();
  
  const handleLogin = async (email, password) => {
    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (error) {
      console.error('Error:', error);
    }
  };
}
```

### Llamadas API con React Query

```javascript
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getUsers, createUser } from '@/api/userApi';

function Users() {
  const queryClient = useQueryClient();
  
  const { data: users, isLoading } = useQuery({
    queryKey: ['users'],
    queryFn: getUsers,
  });

  const mutation = useMutation({
    mutationFn: createUser,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
    },
  });

  return (
    <button onClick={() => mutation.mutate({ name: 'Juan' })}>
      {mutation.isPending ? 'Creando...' : 'Crear Usuario'}
    </button>
  );
}
```

### Componente Modal

```javascript
import { Modal } from '@/ui/Modal';

function UserFormModal({ isOpen, onClose, onSubmit }) {
  const [form, setForm] = useState({ name: '', email: '' });

  return (
    <Modal
      isOpen={isOpen}
      title="Nuevo Usuario"
      onClose={onClose}
      actions={[
        { label: 'Cancelar', onClick: onClose },
        { label: 'Guardar', onClick: () => onSubmit(form) },
      ]}
    >
      <Input 
        label="Nombre"
        value={form.name}
        onChange={(e) => setForm({ ...form, name: e.target.value })}
      />
      <Input 
        label="Email"
        type="email"
        value={form.email}
        onChange={(e) => setForm({ ...form, email: e.target.value })}
      />
    </Modal>
  );
}
```

---

## 🚨 Solución de Problemas

### Problema: Token expirado
**Solución**: El interceptor automáticamente redirige a login. Limpiar localStorage si persiste.

### Problema: CORS error
**Solución**: Verificar que el backend esté en la URL correcta (VITE_API_URL en .env.local)

### Problema: Datos no se actualizan
**Solución**: Usar `useQueryClient().invalidateQueries()` después de mutaciones

### Problema: Módulos no encontrados
**Solución**: Verificar imports relativos vs absolutos. Vite soporta alias en vite.config.js

---

## 📝 Notas de Desarrollo

- **Bundle Size**: Monitorear con `npm run build`
- **Performance**: Usar React DevTools Profiler para optimizar re-renders
- **Accesibilidad**: Asegurar que modales, inputs y botones sean accesibles (aria-labels)
- **Responsividad**: Tailwind hace responsive por defecto, revisar con mobile emulation

---

## 🤝 Contribuyendo

1. Crear rama desde `main`: `git checkout -b feature/nombre-feature`
2. Hacer cambios y commit: `git commit -m "feat: descripción"`
3. Push a rama: `git push origin feature/nombre-feature`
4. Crear Pull Request en GitHub

**Normas de código:**
- Componentes en PascalCase
- Variables en camelCase
- Comentar lógica compleja
- Usar destructuring en props
- Mantener componentes pequeños (<300 líneas)

---

## 📄 Licencia

© 2024 Alianza Francesa. Todos los derechos reservados.

---

## 📞 Contacto y Soporte

Para dudas o reportar problemas:
- 📧 Email: dev@alianzafrancesa.com
- 🐛 Issues: [GitHub Issues](https://github.com/airegla/alianza-frontend/issues)

---

## 📈 Roadmap Futuro

- [ ] Testing unitario y E2E
- [ ] Dark mode
- [ ] Internacionalización (i18n)
- [ ] Mejora de performance (code splitting)
- [ ] PWA capabilities
- [ ] Notificaciones en tiempo real (WebSocket)
- [ ] Caché offline con Service Workers

---

**Última actualización**: 2024 | Versión: 1.0.0
