ALTER TABLE `resgates` ADD COLUMN `codigo_offline` VARCHAR(20) NULL;

CREATE UNIQUE INDEX `resgates_codigo_offline_key` ON `resgates`(`codigo_offline`);
