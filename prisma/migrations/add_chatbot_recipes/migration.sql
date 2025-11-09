-- CreateTable
CREATE TABLE `recetas_chatbot` (
    `id_receta_chatbot` INTEGER NOT NULL AUTO_INCREMENT,
    `nombre` TEXT NOT NULL,
    `ingredientes` LONGTEXT NOT NULL,
    `instrucciones` LONGTEXT NOT NULL,
    `descripcion_visual` TEXT NULL,
    `categoria` TEXT NULL,
    `tiempo_preparacion` VARCHAR(191) NULL,
    `porciones` VARCHAR(191) NULL,
    `fecha_creacion` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id_receta_chatbot`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `recetas_chatbot_favoritas` (
    `id_favorito` INTEGER NOT NULL AUTO_INCREMENT,
    `id_usuario` INTEGER NOT NULL,
    `id_receta_chatbot` INTEGER NOT NULL,
    `fecha_guardado` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `recetas_chatbot_favoritas_id_usuario_id_receta_chatbot_key`(`id_usuario`, `id_receta_chatbot`),
    PRIMARY KEY (`id_favorito`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `recetas_chatbot_favoritas` ADD CONSTRAINT `recetas_chatbot_favoritas_id_usuario_fkey` FOREIGN KEY (`id_usuario`) REFERENCES `usuarios`(`id_usuario`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `recetas_chatbot_favoritas` ADD CONSTRAINT `recetas_chatbot_favoritas_id_receta_chatbot_fkey` FOREIGN KEY (`id_receta_chatbot`) REFERENCES `recetas_chatbot`(`id_receta_chatbot`) ON DELETE RESTRICT ON UPDATE CASCADE;
