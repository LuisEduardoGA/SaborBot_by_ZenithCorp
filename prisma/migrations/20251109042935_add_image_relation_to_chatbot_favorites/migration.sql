-- AlterTable
ALTER TABLE `recetas_chatbot_favoritas` ADD COLUMN `id_imagen` INTEGER NULL;

-- AddForeignKey
ALTER TABLE `recetas_chatbot_favoritas` ADD CONSTRAINT `recetas_chatbot_favoritas_id_imagen_fkey` FOREIGN KEY (`id_imagen`) REFERENCES `imagenes`(`id_imagen`) ON DELETE SET NULL ON UPDATE CASCADE;
