# Sistema de Gestión de Chats - SaborBot

## Resumen
Sistema completo de persistencia de conversaciones del chatbot en base de datos MySQL con soporte para imágenes almacenadas como blobs.

## Estructura de Base de Datos

### Tabla `historial`
Almacena las conversaciones/chats de cada usuario:
```sql
- id_historial (INT, PK, AUTO_INCREMENT)
- id_usuario (INT, FK -> usuarios.id_usuario)
- nombre_conversacion (VARCHAR, nullable)
- fecha_creacion (DATETIME, default NOW())
```

### Tabla `mensajes`
Almacena cada mensaje individual de las conversaciones:
```sql
- id_mensaje (INT, PK, AUTO_INCREMENT)
- id_historial (INT, FK -> historial.id_historial)
- id_usuario (INT, FK -> usuarios.id_usuario, nullable para mensajes del bot)
- emisor (VARCHAR) // 'user' o 'bot'
- mensaje (TEXT) // Contenido del mensaje
- tipo_mensaje (VARCHAR, default 'text') // 'text' o 'image'
- fecha_hora (DATETIME, default NOW())
```

### Tabla `imagenes`
Almacena las imágenes generadas como blobs:
```sql
- id_imagen (INT, PK, AUTO_INCREMENT)
- id_mensaje (INT, FK -> mensajes.id_mensaje)
- imagen_blob (BYTES, nullable) // Imagen almacenada como BLOB
- url_imagen (VARCHAR, nullable) // URL alternativa (opcional)
- prompt (VARCHAR, nullable) // Prompt original del usuario
- prompt_mejorado (VARCHAR, nullable) // Prompt mejorado usado por IA
- formato (VARCHAR, default 'png') // Formato de la imagen
- tamano (INT, nullable) // Tamaño en bytes
- fecha_generacion (DATETIME, default NOW())
```

## APIs Implementadas

### 1. `/api/chatbot/chats` (GET)
**Obtiene todos los chats de un usuario**
- **Autenticación**: Bearer Token (JWT)
- **Respuesta**:
  ```json
  {
    "chats": [
      {
        "id": 1,
        "title": "Conversación 1",
        "created_at": "2025-11-08T...",
        "message_count": 10,
        "last_message": {
          "mensaje": "Último mensaje...",
          "fecha_hora": "2025-11-08T...",
          "emisor": "bot"
        }
      }
    ]
  }
  ```

### 2. `/api/chatbot/chats` (POST)
**Crea un nuevo chat**
- **Autenticación**: Bearer Token (JWT)
- **Body**:
  ```json
  {
    "nombre_conversacion": "Mi nuevo chat de cocina"
  }
  ```
- **Respuesta**:
  ```json
  {
    "chat": {
      "id": 5,
      "title": "Mi nuevo chat de cocina",
      "created_at": "2025-11-08T...",
      "message_count": 0
    }
  }
  ```

### 3. `/api/chatbot/chats/[chatId]` (GET)
**Obtiene mensajes específicos de un chat**
- **Autenticación**: Bearer Token (JWT)
- **Parámetros**: `chatId` en la URL
- **Respuesta**:
  ```json
  {
    "chat": {
      "id": 1,
      "title": "Conversación 1",
      "created_at": "2025-11-08T..."
    },
    "messages": [
      {
        "id": 1,
        "from": "user",
        "text": "¿Cómo hacer tacos?",
        "type": "text",
        "timestamp": "2025-11-08T...",
        "images": []
      },
      {
        "id": 2,
        "from": "bot",
        "text": "¡Imagen generada con éxito! 🍽️",
        "type": "image",
        "timestamp": "2025-11-08T...",
        "images": [
          {
            "id": 1,
            "prompt": "tacos al pastor",
            "enhanced_prompt": "tacos al pastor, comida mexicana...",
            "format": "png",
            "size": 1024000,
            "generated_at": "2025-11-08T..."
          }
        ]
      }
    ]
  }
  ```

### 4. `/api/chatbot/images/[imageId]` (GET)
**Obtiene imagen específica como archivo binario**
- **Autenticación**: Bearer Token (JWT)
- **Parámetros**: `imageId` en la URL
- **Respuesta**: Imagen binaria (PNG/JPEG)
- **Headers**:
  ```
  Content-Type: image/png
  Content-Length: 1024000
  Cache-Control: public, max-age=31536000
  X-Image-Prompt: "tacos al pastor"
  X-Generated-At: "2025-11-08T..."
  ```

### 5. `/api/chatbot/message` (POST) - **ACTUALIZADA**
**Envía mensaje de texto y lo guarda en DB**
- **Autenticación**: Bearer Token (JWT)
- **Body**:
  ```json
  {
    "message": "¿Cómo hacer mole?",
    "chatId": 1
  }
  ```
- **Respuesta**:
  ```json
  {
    "message": "Para hacer mole necesitas...",
    "chatId": 1
  }
  ```

### 6. `/api/chatbot/generate-image` (POST) - **ACTUALIZADA**
**Genera imagen y la guarda como blob en DB**
- **Autenticación**: Bearer Token (JWT)
- **Body**:
  ```json
  {
    "prompt": "tacos al pastor con piña",
    "chatId": 1,
    "width": 1024,
    "height": 1024
  }
  ```
- **Respuesta**:
  ```json
  {
    "image": "base64-data-for-immediate-display",
    "imageId": 15,
    "chatId": 1,
    "prompt": "tacos al pastor con piña, comida mexicana...",
    "success": true
  }
  ```

## Funcionalidades del Frontend

### 1. **Persistencia Automática**
- Los chats se guardan automáticamente en la DB
- Los mensajes se persisten al enviarlos
- Las imágenes se almacenan como blobs

### 2. **Carga Inteligente**
- Al cargar la app, obtiene chats desde la DB
- Fallback a localStorage si no hay conexión
- Los mensajes se cargan bajo demanda al seleccionar chat

### 3. **Manejo de Imágenes**
- Las imágenes se muestran inmediatamente (base64)
- Se almacenan permanentemente como blobs en DB
- Se sirven desde `/api/chatbot/images/[id]` en recargas

### 4. **Compatibilidad Híbrida**
- Funciona con chats antiguos de localStorage
- Migra gradualmente a sistema de DB
- Mantiene funcionalidad sin conexión

## Beneficios del Sistema

### ✅ **Persistencia Real**
- Los chats no se pierden al limpiar navegador
- Acceso desde cualquier dispositivo con login
- Historial completo preservado

### ✅ **Optimización de Almacenamiento**
- Imágenes como blobs (más eficiente que base64 en texto)
- Compresión automática de MySQL
- Cache inteligente con headers HTTP

### ✅ **Seguridad**
- Cada usuario solo ve sus propios chats
- Verificación JWT en cada request
- Validación de pertenencia de chats/imágenes

### ✅ **Escalabilidad**
- Base de datos relacional optimizada
- Índices en campos clave (usuario, fecha)
- Paginación preparada para futuras implementaciones

## Uso en Producción

### 1. **Configurar Variables de Entorno**
```env
DATABASE_URL="mysql://user:pass@host:port/database"
AWS_ACCESS_KEY_ID="your-key"
AWS_SECRET_ACCESS_KEY="your-secret"
JWT_SECRET="your-jwt-secret"
```

### 2. **Ejecutar Migraciones**
```bash
npx prisma migrate deploy
```

### 3. **Consideraciones de Almacenamiento**
- **Tamaño promedio por imagen**: ~1MB
- **Estimación 1000 imágenes/mes**: ~1GB storage
- **Recomendación**: Configurar cleanup automático de imágenes antiguas

### 4. **Monitoreo**
- Verificar tamaño de tabla `imagenes`
- Monitorear uso de AWS Bedrock
- Logs de errores en APIs de chat

## Próximas Mejoras

- [ ] **Paginación** de mensajes para chats largos
- [ ] **Búsqueda** en historial de conversaciones
- [ ] **Exportar** conversaciones como PDF
- [ ] **Compartir** chats entre usuarios
- [ ] **Cleanup automático** de imágenes antiguas
- [ ] **Compresión** adicional de imágenes
- [ ] **Métricas** de uso por usuario