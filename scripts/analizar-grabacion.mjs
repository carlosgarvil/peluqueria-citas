#!/usr/bin/env node
/*
 * Resume una o varias grabaciones de prueba de usuario (prueba-usuario-*.json).
 *
 *   node scripts/analizar-grabacion.mjs grabacion.json
 *   node scripts/analizar-grabacion.mjs carpeta/            (todas las .json)
 *   node scripts/analizar-grabacion.mjs carpeta/ --csv > resumen.csv
 *
 * El CSV usa «;» como separador para abrirlo directamente en Sheets o Excel en español.
 * Usa el mismo análisis que public/prueba-usuario/reproductor.html.
 */
import { createRequire } from "node:module";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, basename } from "node:path";

const require = createRequire(import.meta.url);
const analizarGrabacion = require("../public/prueba-usuario/analisis.js");

const args = process.argv.slice(2);
const csv = args.includes("--csv");
const rutas = args.filter((a) => a !== "--csv");

if (!rutas.length) {
  console.error("Uso: node scripts/analizar-grabacion.mjs <fichero.json|carpeta> [...] [--csv]");
  process.exit(1);
}

const ficheros = rutas.flatMap((r) =>
  statSync(r).isDirectory()
    ? readdirSync(r).filter((f) => f.endsWith(".json")).sort().map((f) => join(r, f))
    : [r]
);

const filas = [];
for (const f of ficheros) {
  try {
    const r = analizarGrabacion(JSON.parse(readFileSync(f, "utf8")));
    filas.push({ fichero: basename(f), ...r });
  } catch (e) {
    console.error(`${basename(f)}: no se pudo analizar (${e.message})`);
  }
}

if (csv) {
  const cab = ["Fichero", "Participante", "Duración", "Páginas visitadas", "Clics", "Escrituras", "Pausas ≥10 s", "Clics de rabia", "Errores JS", "Recorrido"];
  const celda = (v) => `"${String(v).replace(/"/g, '""')}"`;
  console.log(cab.map(celda).join(";"));
  for (const r of filas) {
    console.log(
      [r.fichero, r.participante, r.duracion, r.paginas.length, r.clics, r.entradasTexto, r.pausas.length, r.clicsRabia.length, r.errores.length, r.paginas.map((p) => p.ruta).join(" > ")]
        .map(celda)
        .join(";")
    );
  }
} else {
  for (const r of filas) {
    console.log(`\n== ${r.fichero} · ${r.participante || "sin alias"} ==`);
    console.log(`Duración ${r.duracion} · ${r.clics} clics · ${r.entradasTexto} escrituras · ${r.pausas.length} pausas · ${r.clicsRabia.length} clics de rabia · ${r.errores.length} errores JS`);
    console.log("Recorrido:");
    for (const p of r.paginas) console.log(`  ${p.desde.padStart(5)}  ${p.ruta.padEnd(30)} ${p.tiempo.padStart(5)}  ${p.clics} clics`);
    if (r.pausas.length) {
      console.log("Pausas (posibles atascos):");
      for (const p of r.pausas) console.log(`  en ${p.en}  ${p.duracion} parado en ${p.ruta}`);
    }
    for (const c of r.clicsRabia) console.log(`  Clic de rabia en ${c.en} (${c.ruta})`);
    for (const e of r.errores) console.log(`  Error JS en ${e.en}: ${e.mensaje}`);
  }
}
