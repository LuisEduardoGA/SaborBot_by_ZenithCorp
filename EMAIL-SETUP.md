# 📧 Configuración de Gmail para Correos de Bienvenida

## 🚀 Funcionalidad Implementada

Se ha agregado la funcionalidad de envío automático de correos de bienvenida cuando un usuario se registra en SaborBot.

### 📁 Archivos Creados/Modificados:

- ✅ **`lib/email/emailService.ts`** - Servicio de correo con plantilla HTML
- ✅ **`app/api/usuarios/route.ts`** - Modificado para enviar correo al registrar
- ✅ **`app/api/test-email/route.ts`** - Endpoint para probar configuración
- ✅ **`app/test-email/page.tsx`** - Página para probar envío de correos
- ✅ **`.env`** - Variables de entorno agregadas

---

## 🔧 Configuración de Gmail (PASO A PASO)

### **Paso 1: Habilitar Verificación en 2 Pasos**

1. Ir a **Google Account Settings**: https://myaccount.google.com/
2. En el menú izquierdo → **Seguridad**
3. En "Iniciar sesión en Google" → **Verificación en 2 pasos**
4. **Activar** si no está activa
5. Completar el proceso con tu teléfono

### **Paso 2: Generar Contraseña de Aplicación**

1. En **Seguridad** → **Verificación en 2 pasos**
2. Al final de la página → **Contraseñas de aplicaciones**
3. Seleccionar **App**: "Correo"
4. Seleccionar **Dispositivo**: "Otro (nombre personalizado)"
5. Escribir: **"SaborBot"**
6. Click en **Generar**
7. **Copiar la contraseña** (16 caracteres sin espacios)

### **Paso 3: Configurar Variables de Entorno**

Edita tu archivo `.env` con tu información:

```env
# Gmail Configuration
GMAIL_EMAIL=tu_correo@gmail.com
GMAIL_APP_PASSWORD=abcd efgh ijkl mnop  # La contraseña de 16 caracteres
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
```

**⚠️ IMPORTANTE:** 
- Usa la **contraseña de aplicación**, NO tu contraseña normal de Gmail
- Los espacios en la contraseña de aplicación pueden omitirse

---

## 🧪 Probar la Configuración

### **Opción 1: Página de Prueba**
1. Ir a: http://localhost:3000/test-email
2. Verificar configuración
3. Enviar correo de prueba

### **Opción 2: API Directamente**

```bash
# Verificar configuración
curl http://localhost:3000/api/test-email

# Enviar correo de prueba
curl -X POST http://localhost:3000/api/test-email \
  -H "Content-Type: application/json" \
  -d '{"nombre":"Test User","email":"test@gmail.com"}'
```

---

## 📨 ¿Cómo Funciona?

### **Flujo Automático:**
1. **Usuario se registra** en `/UI-Components/Pages/account`
2. **API guarda usuario** en base de datos
3. **Servicio de email** envía correo automáticamente (asíncrono)
4. **Usuario recibe** correo de bienvenida con plantilla HTML

### **Características del Correo:**
- 🎨 **Plantilla HTML responsive** con diseño profesional
- 📱 **Compatible con móviles** y todos los clientes de correo
- 🎯 **Personalizado** con nombre del usuario
- 🔗 **Botón CTA** para volver a la aplicación
- 📋 **Lista de características** de SaborBot

---

## 🐛 Solución de Problemas

### **Error: "Invalid login"**
```bash
# Verifica que tengas habilitada la verificación en 2 pasos
# Y que uses contraseña de aplicación, no contraseña normal
```

### **Error: "Connection timeout"**
```bash
# Verifica el puerto y host SMTP
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587  # Para TLS (recomendado)
# O usa puerto 465 para SSL
```

### **Error: "Authentication failed"**
```bash
# 1. Regenera la contraseña de aplicación
# 2. Verifica que no tenga espacios extra
# 3. Asegúrate que el email sea correcto
```

### **Verificar configuración:**
```bash
# Endpoint de diagnóstico
GET /api/test-email
```

---

## 🔒 Seguridad

### **Buenas Prácticas Implementadas:**
- ✅ **Contraseñas de aplicación** (no contraseña principal)
- ✅ **Variables de entorno** (no hardcodeadas)
- ✅ **Envío asíncrono** (no bloquea registro)
- ✅ **Manejo de errores** sin exponer información sensible
- ✅ **Logs de auditoría** para debugging

### **Para Producción:**
```env
# Usar variables más seguras
GMAIL_EMAIL=${PROD_GMAIL_EMAIL}
GMAIL_APP_PASSWORD=${PROD_GMAIL_APP_PASSWORD}
```

---

## 📊 Estadísticas y Monitoreo

### **Logs Disponibles:**
```bash
# En consola del servidor verás:
✅ Correo de bienvenida enviado: message-id
❌ Error enviando correo de bienvenida: error-details
```

### **Futuras Mejoras Sugeridas:**
- 📊 Dashboard de estadísticas de correos
- 🔄 Cola de correos con reintentos
- 📧 Más plantillas (recuperación, notificaciones)
- 📈 Analytics de apertura de correos

---

## 🎉 ¡Listo para Usar!

Tu funcionalidad de correos de bienvenida está completamente configurada. Los usuarios ahora recibirán automáticamente un hermoso correo de bienvenida al registrarse en SaborBot.