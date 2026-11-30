# 8. Git, GitHub y colaboración entre dos personas

## 8.1 Reglas del repositorio

- `main` siempre debe mantenerse funcional.
- Cada tarea se trabaja en una rama `feature/...`, `fix/...` o `docs/...`.
- No hacer push directo a `main`.
- Cada cambio entra mediante Pull Request (PR).
- La otra persona revisa el PR.
- Ejecutar pruebas antes de fusionar.
- Nunca subir `.env`, contraseñas, Client Secret, access tokens o refresh tokens.

## 8.2 Crear el proyecto y el repositorio

1. Crear una carpeta `musicmatch`.
2. Ejecutar `git init`.
3. Crear un repositorio en GitHub.
4. Conectar el remoto con `git remote add origin URL_DEL_REPOSITORIO`.
5. Crear `.gitignore` antes de agregar archivos sensibles.
6. Hacer el primer commit y push.

## 8.3 Flujo diario

```bash
git checkout main
git pull origin main
git checkout -b feature/nombre-corto

# editar y probar
git status
git add archivo1 archivo2
git commit -m "feat: describir cambio"
git push -u origin feature/nombre-corto
```

Abrir un PR en GitHub, pedir revisión y resolver comentarios. Después de fusionarlo:

```bash
git checkout main
git pull origin main
git branch -d feature/nombre-corto
```

## 8.4 Convención de commits

- `feat:` nueva función
- `fix:` corrección
- `docs:` documentación
- `test:` pruebas
- `refactor:` reestructuración sin cambiar comportamiento
- `chore:` configuración y mantenimiento

Ejemplos:
- `feat: crear sala por código`
- `fix: impedir voto duplicado`
- `docs: documentar requisitos de Jam`

## 8.5 Reparto inicial

**Desarrollador A**
- Componentes React y navegación.
- Formularios de perfil y preferencias.
- Pantalla de Match y resultados.

**Desarrollador B**
- API Express y validaciones.
- Prisma/PostgreSQL.
- Autenticación y permisos.

Ambos:
- Revisar PR del compañero.
- Intercambiar tareas cada semana.
- Probar la aplicación con dos cuentas.
- Explicar al otro el código que se fusiona.

## 8.6 Cómo evitar conflictos

- Coordinar archivos antes de trabajar.
- Mantener PR pequeños.
- Actualizar la rama con `main` antes de fusionar.
- No usar `git push --force` en ramas compartidas sin coordinación.
- Si hay conflicto, abrir los archivos, decidir qué cambio conservar, probar y luego hacer commit.
