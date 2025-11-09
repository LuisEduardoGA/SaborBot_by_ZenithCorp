# 🗄️ Configuración de Base de Datos - SaborBot

## 📋 Requisitos Previos

- Docker y Docker Compose instalados
- Node.js y npm/yarn instalados

## 🚀 Inicio Rápido

### 1. Configurar Variables de Entorno

Copia el archivo de ejemplo y personaliza las variables:

```bash
cp .env.example .env
```

Edita el archivo `.env` con tus credenciales preferidas.

### 2. Iniciar Base de Datos

Usa el script de manejo incluido:

```bash
# Iniciar MySQL con Docker
./db-manager.sh up

# O usar Docker Compose directamente
docker-compose up -d mysql
```

### 3. Configurar Prisma

```bash
# Instalar dependencias
npm install

# Generar cliente de Prisma
npx prisma generate

# Ejecutar migraciones
npx prisma migrate dev

# (Opcional) Poblar con datos iniciales
npm run seed
```

## 🛠️ Comandos Útiles

### Script de Manejo de DB (`./db-manager.sh`)

```bash
./db-manager.sh up       # Inicia la base de datos
./db-manager.sh down     # Detiene contenedores
./db-manager.sh restart  # Reinicia contenedores
./db-manager.sh logs     # Ver logs de MySQL
./db-manager.sh clean    # Limpiar volúmenes
./db-manager.sh backup   # Crear backup
./db-manager.sh status   # Ver estado
```

### Comandos de Prisma

```bash
npx prisma studio        # Interfaz visual de la DB
npx prisma db push       # Sincronizar schema sin migraciones
npx prisma migrate dev   # Crear y aplicar migraciones
npx prisma migrate reset # Resetear DB (¡cuidado!)
```

## 🔗 Accesos

- **MySQL**: `localhost:3306`
- **phpMyAdmin**: http://localhost:8080
- **Prisma Studio**: http://localhost:5555 (cuando esté ejecutándose)

## 📊 Credenciales por Defecto

- **Usuario MySQL**: `saborbot_user`
- **Contraseña MySQL**: `saborbot_password`
- **Base de Datos**: `saborbot_db`
- **Root Password**: `root_password_123`

## 🔒 Seguridad

⚠️ **IMPORTANTE**: Cambia las contraseñas por defecto en producción.

Para producción, usa variables de entorno más seguras:

```env
MYSQL_ROOT_PASSWORD=tu_password_super_seguro
MYSQL_PASSWORD=otro_password_muy_seguro
```

## 🐛 Solución de Problemas

### Error de Conexión

1. Verifica que Docker esté ejecutándose
2. Comprueba que el puerto 3306 no esté ocupado
3. Revisa los logs: `./db-manager.sh logs`

### Reset Completo

```bash
./db-manager.sh clean
./db-manager.sh up
npx prisma migrate dev
```

### Backup y Restauración

```bash
# Crear backup
./db-manager.sh backup

# Restaurar desde backup
docker-compose exec mysql mysql -u root -p saborbot_db < backup_file.sql
```