# Guía de Integración - Conectar Web App con Backend

## 🔗 Pasos para Conectar tu CRM Web con el Backend en la Nube

### Paso 1: Desplegar Backend en Railway (10 minutos)

1. **Sube el código a GitHub**:
   ```bash
   git init
   git add .
   git commit -m "Initial backend"
   git remote add origin https://github.com/TU_USUARIO/crm-backend.git
   git push -u origin main
   ```

2. **Crea proyecto en Railway**:
   - Ve a https://railway.app
   - Conecta con GitHub
   - Selecciona "crm-backend"
   - Haz clic en "Deploy"

3. **Configura variables de entorno**:
   - En Railway, ve a "Variables"
   - Agrega:
     ```
     DB_HOST=62.72.50.56
     DB_USER=u117499652_funnels
     DB_PASSWORD=Superman1010@@
     DB_NAME=u117499652_funnels
     JWT_SECRET=tu-clave-secreta-aqui
     ```

4. **Obtén la URL**:
   - Cuando termine, copia la URL pública (ej: `https://crm-backend-production.railway.app`)

### Paso 2: Actualizar Web App

1. **Abre tu proyecto web**:
   ```bash
   cd crm-web-app
   ```

2. **Edita `src/App.jsx`**:
   - Busca la línea: `const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000'`
   - Reemplaza con tu URL de Railway:
   ```javascript
   const API_URL = 'https://tu-url-railway.app'
   ```

3. **Compila**:
   ```bash
   npm run build
   ```

4. **Sube a tu hosting**:
   - Usa Filezilla para subir la carpeta `dist/` a `public_html/`

### Paso 3: Verificar Conexión

1. Abre tu CRM en `https://funnelsfaciles.com`

2. Inicia sesión con:
   - Email: `test@example.com`
   - Contraseña: `password123`

3. Verifica que:
   - ✅ Puedas crear un nuevo lead
   - ✅ El lead aparezca en la lista
   - ✅ Puedas editar el lead
   - ✅ Puedas eliminar el lead

4. **Abre otra pestaña** y ve a tu CRM nuevamente:
   - Los cambios deberían estar sincronizados
   - Esto confirma que el backend está guardando datos

---

## 📋 Checklist de Integración

- [ ] Backend desplegado en Railway
- [ ] Variables de entorno configuradas
- [ ] URL del backend copiada
- [ ] Web app actualizada con URL del backend
- [ ] Web app compilada
- [ ] Archivos subidos a hosting
- [ ] Puedo iniciar sesión
- [ ] Puedo crear leads
- [ ] Los leads se guardan en la base de datos
- [ ] Puedo editar leads
- [ ] Puedo eliminar leads
- [ ] Los cambios se sincronizan entre dispositivos

---

## 🔧 Troubleshooting

### "Cannot connect to API"

1. Verifica que la URL del backend sea correcta
2. Abre la consola del navegador (F12)
3. Ve a "Network" y busca requests fallidos
4. Verifica que Railway esté desplegado

### "Login no funciona"

1. Verifica que el backend esté corriendo
2. Abre `https://tu-url-railway.app/health`
3. Deberías ver: `{"status":"OK","message":"CRM Backend is running"}`

### "Los datos no se guardan"

1. Verifica que la base de datos esté configurada correctamente
2. Ve a los logs de Railway para ver errores
3. Comprueba que las credenciales de MySQL sean correctas

---

## 🎉 ¡Listo!

Tu CRM está completamente funcional con:
- ✅ Web app en `funnelsfaciles.com`
- ✅ Backend en Railway
- ✅ Base de datos MySQL en Hostinger
- ✅ Sincronización en la nube
- ✅ Acceso desde cualquier dispositivo

---

## 📚 Documentación Adicional

- **RAILWAY_DEPLOYMENT.md** - Guía detallada de Railway
- **README.md** - Documentación técnica del backend
- **../crm-web-app/HOSTINGER_DEPLOYMENT.md** - Guía de web app

---

**¡Tu CRM profesional está listo para usar! 🚀**
