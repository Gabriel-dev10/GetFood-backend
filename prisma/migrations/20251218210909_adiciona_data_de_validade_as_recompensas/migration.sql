ALTER TABLE `recompensas_disponiveis` ADD COLUMN `validade_ate` DATE NULL;

ALTER TABLE `resgates` ADD COLUMN `data_validade` TIMESTAMP(0) NULL;
