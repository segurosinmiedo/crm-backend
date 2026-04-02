# Despliegue en Railway - Guía Paso a Paso

## 🚀 Instalar Backend en Railway (10 minutos)

### Paso 1: Subir código a GitHub

1. Abre Terminal/Command Prompt en la carpeta `crm-backend`

2. Inicializa Git:
```bash
git init
git add .
git commit -m "Initial backend commit"
```

3. Crea un repositorio en GitHub:
   - Ve a https://github.com/new
   - Nombre: `crm-backend`
   - Haz clic en "Create repository"

4. Conecta con GitHub:
```bash
git remote add origin https://github.com/TU_USUARIO/crm-backend.git
git branch -M main
git push -u origin main
```

### Paso 2: Crear proyecto en Railway

1. Ve a https://railway.app
2. Inicia sesión con GitHub
3. Haz clic en **"New Project"**
4. Selecciona **"Deploy from GitHub"**
5. Busca y selecciona **"crm-backend"**
6. Haz clic en **"Deploy"**

Railway comenzará a construir automáticamente (3-5 minutos).

### Paso 3: Configurar Variables de Entorno

1. En el panel de Railway, ve a la pestaña **"Variables"**

2. Agrega estas variables:

```
PORT=3000
DB_HOST=62.72.50.56
DB_USER=u117499652_funnels
DB_PASSWORD=Superman1010@@
DB_NAME=u117499652_funnels
JWT_SECRET=tu-clave-super-secreta-aqui-cambiar-en-produccion
NODE_ENV=production
```

3. Haz clic en **"Deploy"** para aplicar los cambios

### Paso 4: Obtener URL del Servidor

1. Una vez que Railway termine el despliegue, ve a **"Deployments"**

2. Busca la URL pública (algo como: `https://crm-backend-production.railway.app`)

3. **Copia y guarda esta URL** - la necesitarás en el siguiente paso

---

## ✅ Verificar que funciona

1. Abre tu navegador

2. Ve a: `https://tu-url-railway.app/health`

3. Deberías ver:
```json
{
  "status": "OK",
  "message": "CRM Backend is running"
}
```

¡Tu backend está funcionando! 🎉

---

## 🔗 Conectar con tu Web App

Ahora necesitas actualizar tu web app para usar este backend:

1. Abre el archivo `src/App.jsx` en tu proyecto web

2. Busca la línea:
```javascript
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000'
```

3. Reemplaza con tu URL de Railway:
```javascript
const API_URL = 'https://tu-url-railway.app'
```

4. Compila nuevamente:
```bash
npm run build
```

5. Sube los nuevos archivos a tu hosting

---

## 🐛 Troubleshooting

### Problema: "Build failed"

**Solución:**
1. Verifica que `package.json` esté correcto
2. Verifica que no haya errores de sintaxis en `server.js`
3. Ve a "Logs" en Railway para ver el error exacto

### Problema: "Cannot connect to database"

**Solución:**
1. Verifica que las credenciales de MySQL sean correctas
2. Verifica que el host `62.72.50.56` sea accesible
3. Comprueba que la base de datos existe en Hostinger

### Problema: "JWT_SECRET not set"

**Solución:**
1. Ve a "Variables" en Railway
2. Asegúrate de que `JWT_SECRET` esté configurado
3. Haz clic en "Deploy" para aplicar cambios

---

## 📊 Monitorear

Para ver si tu backend está funcionando:

1. Ve a https://railway.app
2. Selecciona tu proyecto
3. Ve a la pestaña "Logs"
4. Verás los logs en tiempo real

---

## 🔄 Actualizar Backend

Cuando hagas cambios:

1. Haz commit y push a GitHub:
```bash
git add .
git commit -m "Update backend"
git push
```

2. Railway desplegará automáticamente

---

**¡Tu backend está en la nube! 🌐**
