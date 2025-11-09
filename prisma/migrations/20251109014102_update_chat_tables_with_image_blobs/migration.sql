-- AlterTable
ALTER TABLE `imagenes` ADD COLUMN `formato` VARCHAR(191) NOT NULL DEFAULT 'png',
    ADD COLUMN `imagen_blob` LONGBLOB NULL,
    ADD COLUMN `prompt_mejorado` VARCHAR(191) NULL,
    ADD COLUMN `tamano` INTEGER NULL,
    MODIFY `url_imagen` VARCHAR(191) NULL;

-- AlterTable
ALTER TABLE `mensajes` ADD COLUMN `tipo_mensaje` VARCHAR(191) NOT NULL DEFAULT 'text',
    MODIFY `mensaje` TEXT NOT NULL;
