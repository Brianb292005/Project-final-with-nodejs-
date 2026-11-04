# Inventario de artículos — Node.js + React

Mi primer proyecto full stack con Node.js: una app para administrar el inventario de una tienda (crear, buscar, editar y eliminar artículos, con foto).

## Stack

- **Backend:** Node.js · Express 5 · MySQL (`mysql2`) · CORS
- **Frontend:** React 19 (Create React App)

## Funciones

- CRUD de artículos: código, nombre, descripción, cantidad y precio
- Búsqueda por nombre o código
- Valida que no se repita el código del artículo
- Vista previa de la foto (se guarda en el navegador)

## API

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/api/articulos` | Lista los artículos |
| POST | `/api/articulos` | Crea un artículo |
| PUT | `/api/articulos/:id` | Actualiza un artículo |
| DELETE | `/api/articulos/:id` | Elimina un artículo |

## Cómo ejecutarlo

Requisitos: Node.js 20.6+ y MySQL con una base `inventario_db` y la tabla `articulos`.

```bash
git clone https://github.com/Printbriandev/Project-final-with-nodejs-.git
cd "Project-final-with-nodejs-/Proyecto con nodejs"

# Backend (puerto 3001)
cd backend
npm install
cp .env.example .env   # y pon tus datos de MySQL en .env
npm start

# Frontend (puerto 3000), en otra terminal
cd ..
npm install
npm start
```

---
Autor: **Brian Guzmán Mañón** · [LinkedIn](https://www.linkedin.com/in/brian-guzman-manon) · [GitHub](https://github.com/Printbriandev)
