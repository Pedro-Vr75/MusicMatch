# 11. Inicio práctico en VS Code

## 11.1 Requisitos

Instalar:
- Node.js LTS.
- Git.
- VS Code.
- PostgreSQL local cuando se llegue a la fase de base de datos.
- Cuenta de GitHub.

Comprobar en PowerShell:

```powershell
node --version
npm --version
git --version
```

## 11.2 Crear estructura inicial

Desde PowerShell:

```powershell
mkdir musicmatch
cd musicmatch

npm create vite@latest frontend -- --template react-ts
cd frontend
npm install
cd ..

mkdir backend
cd backend
npm init -y
npm install express cors dotenv zod
npm install -D typescript tsx @types/node @types/express @types/cors
cd ..
```

Después de crear el backend, configurar TypeScript y scripts en `backend/package.json`. No asumir que `npm init -y` configura todo automáticamente.

## 11.3 Primer servidor Express

Crear `backend/src/server.ts`:

```typescript
import express from "express";
import cors from "cors";

const app = express();
const port = Number(process.env.PORT ?? 3000);

app.use(cors({ origin: "http://localhost:5173" }));
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", app: "MusicMatch API" });
});

app.listen(port, () => {
  console.log(`MusicMatch API escuchando en http://localhost:${port}`);
});
```

Para que funcione, configurar el proyecto TypeScript y un script de desarrollo, por ejemplo con `tsx watch src/server.ts`.

## 11.4 Probar el backend

Iniciar el backend desde `backend` y abrir:

`http://localhost:3000/api/health`

Debe devolver JSON con `status: "ok"`.

## 11.5 Ejecutar el frontend

En otra terminal:

```powershell
cd frontend
npm run dev
```

Abrir la URL que Vite muestre en la terminal, normalmente `http://localhost:5173`.

## 11.6 Primer objetivo de aprendizaje

Hacer una petición desde React a `/api/health` y mostrar:
- «Backend conectado» cuando responde.
- «Backend no disponible» si falla.

En esta primera tarea no añadir todavía base de datos, autenticación ni Spotify. Aprender primero cómo se comunican frontend y backend.

## 11.7 Primer commit

Crear `.gitignore` en la raíz antes de hacer `git add .`:

```gitignore
node_modules/
dist/
.env
.env.*
!.env.example
coverage/
.DS_Store
```

Revisar `git status`, confirmar que no aparecen secretos ni dependencias instaladas, y después hacer el commit inicial.
