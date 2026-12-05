
CREATE USER IF NOT EXISTS 'relatorios'@'localhost' IDENTIFIED BY 'relatorios123';
GRANT SELECT ON comercio_agil.* TO 'relatorios'@'localhost';

CREATE USER IF NOT EXISTS 'app_comercio'@'localhost' IDENTIFIED BY 'app123';
GRANT SELECT, INSERT, UPDATE, DELETE ON comercio_agil.* TO 'app_comercio'@'localhost';
FLUSH PRIVILEGES;

