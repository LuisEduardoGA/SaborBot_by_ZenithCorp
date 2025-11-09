# Configuración de AWS Bedrock para SaborBot

## Resumen
SaborBot ahora incluye funcionalidad de chatbot con IA utilizando AWS Bedrock con los modelos:
- **Amazon Nova Lite**: Para responder preguntas sobre cocina
- **Amazon Titan Image Generator**: Para generar imágenes de comida

## Configuración de AWS

### 1. Credenciales de AWS
Necesitas configurar las siguientes variables en tu archivo `.env`:

```env
AWS_ACCESS_KEY_ID=tu-access-key-aqui
AWS_SECRET_ACCESS_KEY=tu-secret-key-aqui
AWS_REGION=us-east-1
```

### 2. Obtener credenciales de AWS
1. Ve a la [Consola de AWS IAM](https://console.aws.amazon.com/iam/)
2. Crea un nuevo usuario programático
3. Asigna los permisos necesarios para Bedrock:
   - `AmazonBedrockFullAccess` (o un policy más específico)
4. Guarda el Access Key ID y Secret Access Key

### 3. Habilitar modelos en AWS Bedrock
1. Ve a la [Consola de AWS Bedrock](https://console.aws.amazon.com/bedrock/)
2. En "Model access", solicita acceso a:
   - **Amazon Nova Lite** (`us.amazon.nova-lite-v1:0`)
   - **Amazon Titan Image Generator** (`amazon.titan-image-generator-v1`)

## API Endpoints

### `/api/chatbot/message`
- **Método**: POST
- **Autenticación**: Bearer Token (JWT)
- **Body**:
  ```json
  {
    "message": "¿Cómo preparo tacos al pastor?"
  }
  ```
- **Respuesta**:
  ```json
  {
    "message": "Para preparar tacos al pastor necesitas..."
  }
  ```

### `/api/chatbot/generate-image`
- **Método**: POST
- **Autenticación**: Bearer Token (JWT)
- **Body**:
  ```json
  {
    "prompt": "tacos al pastor con piña y salsa verde",
    "width": 1024,
    "height": 1024,
    "quality": "standard"
  }
  ```
- **Respuesta**:
  ```json
  {
    "image": "base64-encoded-image-data",
    "success": true
  }
  ```

## Funcionalidades del ChatBot

### 1. Mensajes de Texto
- Responde preguntas sobre cocina mexicana
- Proporciona recetas y consejos culinarios
- Contexto especializado en gastronomía

### 2. Generación de Imágenes
- Genera imágenes de platillos basadas en descripciones
- Optimizado para comida mexicana
- Calidad profesional gastronómica

### 3. Historial de Conversaciones
- Guarda conversaciones localmente
- Permite reanudar chats previos
- Funcionalidad de "Nuevo Chat"

## Manejo de Errores

El sistema maneja varios tipos de errores:
- **401 Unauthorized**: Sesión expirada
- **429 Too Many Requests**: Servicio ocupado
- **500 Internal Server Error**: Problemas de configuración AWS
- **400 Bad Request**: Contenido no permitido (imágenes)

## Costos de AWS Bedrock

**Modelos utilizados:**
- Nova Lite: ~$0.0006 por 1K tokens de input, ~$0.0024 por 1K tokens de output
- Titan Image Generator: ~$0.008 por imagen generada

**Estimación mensual** (uso moderado):
- 1000 mensajes de texto: ~$5-10 USD
- 200 imágenes generadas: ~$1.60 USD

## Seguridad

- ✅ Autenticación JWT requerida
- ✅ Validación de entrada
- ✅ Manejo seguro de credenciales AWS
- ✅ Rate limiting implícito de AWS
- ✅ Filtros de contenido automáticos

## Troubleshooting

### Error de credenciales AWS
```
Error de configuración de AWS. Verifica las credenciales.
```
**Solución**: Verifica que `AWS_ACCESS_KEY_ID` y `AWS_SECRET_ACCESS_KEY` estén correctos en `.env`

### Modelos no disponibles
```
Error al invocar el modelo de Bedrock
```
**Solución**: Asegúrate de haber solicitado acceso a los modelos en la consola de Bedrock

### Sesión expirada
```
Tu sesión ha expirado. Por favor, inicia sesión de nuevo.
```
**Solución**: El usuario necesita hacer login nuevamente

## Próximas Mejoras

- [ ] Streaming de respuestas en tiempo real
- [ ] Múltiples idiomas
- [ ] Integración con base de datos de recetas
- [ ] Análisis de sentimientos
- [ ] Recomendaciones personalizadas