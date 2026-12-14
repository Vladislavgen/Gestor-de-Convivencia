# Gestor de Convivencia

Aplicación web para personas que viven juntas (pareja, amigos, compañeros de depto). Permite cargar los gastos compartidos, ver cuánto le corresponde a cada uno y quién le debe a quién, registrar los pagos entre miembros y organizar las tareas de la casa.

Trabajo práctico para la materia **Plataformas de Desarrollo** (Parcial 2 y Examen Final).

Aplicación en producción: [gestor-de-convivencia.vercel.app](https://gestor-de-convivencia.vercel.app)

## Funcionalidades

- Registro e inicio de sesión con correo/contraseña o con Google (Firebase Authentication).
- Creación de un hogar con código de invitación para que se unan los demás.
- Inicio con el resumen del mes: total gastado, tu saldo, tareas pendientes, últimos gastos y próximas tareas.
- Carga, edición y eliminación de gastos compartidos, con búsqueda y filtros por categoría y por quién pagó.
- Carga de gastos con inteligencia artificial: se escribe una frase ("Pagué 12000 de supermercado") y Gemini completa el formulario.
- Resumen del mes generado con Gemini: en qué se fue la plata y un consejo para el mes siguiente.
- Balance del hogar: cuánto pagó cada uno, cuánto le corresponde, gastos por categoría y las transferencias para saldar las cuentas, por mes o en total.
- Pagos entre miembros: cuando alguien transfiere plata a otro, se registra y el balance se actualiza.
- Historial mes a mes: total del hogar, por persona y variación respecto del mes anterior.
- Tareas de la casa con responsable, fecha límite y estado (pendiente, hecha, vencida).
- Datos de ejemplo: con un clic se carga un hogar de cinco personas con tres meses de gastos, pagos y tareas.
- Diseño responsive para usar desde el celular.
- PWA: se puede instalar en el celular, abre sin conexión y tiene su versión Android (APK).

## Probar la aplicación

En la pantalla de inicio de sesión, el botón **Probar con la cuenta demo** entra a un hogar ya cargado (cinco personas, tres meses de movimientos). También se puede crear una cuenta propia y, desde el inicio, cargar los datos de ejemplo en un hogar nuevo.

## Tecnologías

- [React](https://react.dev/) + [Vite](https://vite.dev/)
- [React Router](https://reactrouter.com/) para la navegación
- [Firebase](https://firebase.google.com/): Authentication y Cloud Firestore
- [Gemini API](https://ai.google.dev/) (Google AI Studio) a través de `@google/genai`
- CSS puro
- PWA: Web App Manifest y Service Worker escritos a mano, sin plugins

## Cómo correr el proyecto

1. Clonar el repositorio e instalar las dependencias:

   ```bash
   npm install
   ```

2. Crear un archivo `.env` a partir de `.env.example` y completar las claves de Firebase y de Gemini.

3. Levantar el servidor de desarrollo:

   ```bash
   npm run dev
   ```

   La aplicación queda en [http://localhost:5173](http://localhost:5173).

También se puede levantar con Docker, sin instalar Node en la máquina:

```bash
docker compose up --build
```

## Configuración de Firebase

1. Crear un proyecto en la [consola de Firebase](https://console.firebase.google.com/).
2. En **Authentication** habilitar los proveedores *Correo electrónico/contraseña* y *Google*.
3. En **Firestore Database** crear la base de datos y pegar las reglas del archivo `firestore.rules`.
4. Registrar una app web y copiar la configuración al archivo `.env`.

Para el despliegue, agregar el dominio del hosting en **Authentication > Settings > Authorized domains**.

## PWA y app Android

La aplicación es una Progressive Web App:

- `public/manifest.json`: nombre, colores, modo `standalone` e íconos de 192 y 512 px (normales y *maskable*).
- `public/sw.js`: Service Worker. Al instalarse guarda el *app shell* (el `index.html`, el JS y el CSS); después responde con *cache first* para el JS y el CSS (llevan un hash en el nombre) y con *network first* para el `index.html`, el manifest y los íconos. Las llamadas a Firebase y a Gemini van siempre a la red.
- `src/main.jsx`: registra el Service Worker (solo en producción).
- `src/services/firebase.js`: Firestore usa caché local persistente, así los datos ya cargados se pueden ver sin conexión. Cuando no hay red aparece un aviso arriba de la pantalla.

Para probarla en local hay que usar la versión compilada, porque en `npm run dev` el Service Worker no se registra:

```bash
npm run build
npm run preview
```

El APK de Android se genera con [PWABuilder](https://www.pwabuilder.com/) a partir de la URL de producción. La app se empaqueta como Trusted Web Activity (TWA).

## Estructura del proyecto

```
src/
  components/   Componentes reutilizables (Navbar, AuthLayout, GastoForm, AsistenteIA, ...)
  context/      AuthContext: usuario logueado, perfil y hogar
  hooks/        useGastos, usePagos, useTareas: lectura en tiempo real desde Firestore
  pages/        Pantallas: Login, Registro, Inicio, Hogar, Gastos, Balance, Tareas
  services/     Configuración de Firebase y llamadas a Gemini
  utils/        Funciones auxiliares (balance, formato, categorías, errores)
```

## Integrantes

- Nombre Apellido
- Nombre Apellido
