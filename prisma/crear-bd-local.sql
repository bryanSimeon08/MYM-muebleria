-- Crea el usuario y la base de datos de la tienda en un PostgreSQL instalado
-- en Windows (sin Docker). Ejecutar UNA vez como superusuario "postgres":
--   psql -U postgres -h localhost -f prisma/crear-bd-local.sql
-- Las credenciales son solo de desarrollo y coinciden con .env.example.
-- CREATEDB permite a Prisma crear la "shadow database" de las migraciones.

CREATE ROLE mym LOGIN PASSWORD 'mym_dev_2026' CREATEDB;
CREATE DATABASE mym_muebleria OWNER mym;
