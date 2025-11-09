#!/bin/bash

# SaborBot Database Management Script

case "$1" in
  "up")
    echo "🚀 Iniciando contenedores de base de datos..."
    docker-compose up -d mysql
    echo "✅ MySQL iniciado. Esperando que esté listo..."
    sleep 10
    echo "🔗 Conexión disponible en: localhost:3306"
    echo "📊 phpMyAdmin disponible en: http://localhost:8080"
    ;;
  "down")
    echo "🛑 Deteniendo contenedores..."
    docker-compose down
    echo "✅ Contenedores detenidos"
    ;;
  "restart")
    echo "🔄 Reiniciando contenedores..."
    docker-compose restart
    echo "✅ Contenedores reiniciados"
    ;;
  "logs")
    echo "📋 Mostrando logs de MySQL..."
    docker-compose logs -f mysql
    ;;
  "clean")
    echo "🧹 Limpiando volúmenes y contenedores..."
    docker-compose down -v
    docker volume prune -f
    echo "✅ Limpieza completada"
    ;;
  "backup")
    echo "💾 Creando backup de la base de datos..."
    docker-compose exec mysql mysqldump -u root -p${MYSQL_ROOT_PASSWORD} ${MYSQL_DATABASE} > backup_$(date +%Y%m%d_%H%M%S).sql
    echo "✅ Backup creado"
    ;;
  "status")
    echo "📊 Estado de los contenedores:"
    docker-compose ps
    ;;
  *)
    echo "🤖 SaborBot Database Management"
    echo "Uso: $0 {up|down|restart|logs|clean|backup|status}"
    echo ""
    echo "Comandos disponibles:"
    echo "  up       - Inicia la base de datos MySQL"
    echo "  down     - Detiene todos los contenedores"
    echo "  restart  - Reinicia los contenedores"
    echo "  logs     - Muestra los logs de MySQL"
    echo "  clean    - Limpia volúmenes y contenedores"
    echo "  backup   - Crea un backup de la base de datos"
    echo "  status   - Muestra el estado de los contenedores"
    ;;
esac