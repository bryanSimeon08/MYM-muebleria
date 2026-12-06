// PostgreSQL propio del proyecto, sin Docker y sin la contraseña del
// superusuario "postgres": usa los programas de PostgreSQL ya instalados para
// crear un clúster aparte, con el mismo usuario, clave y puerto que
// docker-compose.yml (así .env.local sirve igual para ambos casos).
//
//   npm run db:local:init    crea el clúster y la base (una sola vez)
//   npm run db:local:start   lo enciende (después de reiniciar la PC)
//   npm run db:local:stop    lo apaga
//
// Variables opcionales: PG_BIN (carpeta bin de PostgreSQL), MYM_PGDATA
// (carpeta de datos) y MYM_PG_PORT (puerto, 5433 por defecto).
import { spawnSync } from "node:child_process";
import { appendFileSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import os from "node:os";

const PORT = process.env.MYM_PG_PORT ?? "5433";
const USER = "mym";
const PASSWORD = "mym_dev_2026"; // solo desarrollo, igual que docker-compose.yml
const DB = "mym_muebleria";
const BASE = process.env.LOCALAPPDATA ?? join(os.homedir(), ".local", "share");
const DATA = process.env.MYM_PGDATA ?? join(BASE, "mym-muebleria", "pgdata");
const LOG = join(dirname(DATA), "postgres.log");
const EXE = process.platform === "win32" ? ".exe" : "";

function findBin() {
  if (process.env.PG_BIN) return process.env.PG_BIN;
  const root = "C:\\Program Files\\PostgreSQL";
  if (process.platform === "win32" && existsSync(root)) {
    const versiones = readdirSync(root)
      .filter((v) => existsSync(join(root, v, "bin", "pg_ctl.exe")))
      .sort((a, b) => Number(b) - Number(a));
    if (versiones.length) return join(root, versiones[0], "bin");
  }
  return ""; // se buscan en el PATH
}

const BIN = findBin();
const tool = (name) => (BIN ? join(BIN, name + EXE) : name);

/** stdio "ignore": el servidor que arranca pg_ctl no debe heredar nuestras tuberías. */
function run(name, args, { quiet = false, env } = {}) {
  const r = spawnSync(tool(name), args, {
    stdio: quiet ? "ignore" : ["ignore", "inherit", "inherit"],
    env: { ...process.env, ...env },
  });
  if (r.error) {
    console.error(`No se pudo ejecutar ${name}: ${r.error.message}`);
    console.error("Instala PostgreSQL o indica su carpeta bin en la variable PG_BIN.");
    process.exit(1);
  }
  return r.status ?? 1;
}

const inicializado = () => existsSync(join(DATA, "PG_VERSION"));
const encendido = () => inicializado() && run("pg_ctl", ["-D", DATA, "status"], { quiet: true }) === 0;

function start() {
  if (!inicializado()) {
    console.error("El clúster no existe todavía: ejecuta primero  npm run db:local:init");
    process.exit(1);
  }
  if (encendido()) {
    console.log(`PostgreSQL del proyecto ya está encendido en el puerto ${PORT}.`);
    return;
  }
  const code = spawnSync(tool("pg_ctl"), ["-D", DATA, "-l", LOG, "-w", "start"], { stdio: "ignore" }).status;
  if (code !== 0) {
    console.error(`No arrancó. Revisa el registro: ${LOG}`);
    process.exit(1);
  }
  console.log(`PostgreSQL del proyecto encendido en el puerto ${PORT}.`);
}

function init() {
  if (inicializado()) {
    console.log(`El clúster ya existe en ${DATA}`);
    start();
    return;
  }
  mkdirSync(dirname(DATA), { recursive: true });
  const pwfile = join(os.tmpdir(), `mym-pw-${process.pid}.txt`);
  writeFileSync(pwfile, PASSWORD + "\n");
  try {
    const code = run("initdb", ["-D", DATA, "-U", USER, `--pwfile=${pwfile}`, "--auth=scram-sha-256", "-E", "UTF8", "--locale=C"], { quiet: true });
    if (code !== 0) {
      console.error("initdb falló.");
      process.exit(1);
    }
  } finally {
    rmSync(pwfile, { force: true });
  }
  appendFileSync(join(DATA, "postgresql.conf"), `\n# M&M Mueblería\nport = ${PORT}\nlisten_addresses = 'localhost'\n`);
  start();
  const code = run("createdb", ["-h", "localhost", "-p", PORT, "-U", USER, DB], { env: { PGPASSWORD: PASSWORD } });
  if (code !== 0) process.exit(1);
  console.log(`\nListo. Base "${DB}" creada en ${DATA}`);
  console.log(`En .env.local usa:\nDATABASE_URL="postgresql://${USER}:${PASSWORD}@localhost:${PORT}/${DB}"`);
  console.log("Luego: npm run db:migrate  y  npm run db:seed");
}

function stop() {
  if (!encendido()) {
    console.log("PostgreSQL del proyecto ya está apagado.");
    return;
  }
  run("pg_ctl", ["-D", DATA, "-m", "fast", "-w", "stop"], { quiet: true });
  console.log("PostgreSQL del proyecto apagado.");
}

const acciones = { init, start, stop, status: () => console.log(encendido() ? `Encendido (puerto ${PORT})` : "Apagado") };
const accion = acciones[process.argv[2]];
if (!accion) {
  console.log("Uso: node scripts/db-local.mjs <init|start|stop|status>");
  process.exit(1);
}
accion();
