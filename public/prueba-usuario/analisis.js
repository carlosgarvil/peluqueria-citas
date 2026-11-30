/*
 * Análisis de una grabación de prueba de usuario (formato rrweb).
 * Lo usan el reproductor (navegador) y scripts/analizar-grabacion.mjs (Node).
 *
 * Entrada: el objeto del fichero JSON que descarga el grabador
 *   { formato, participante, inicio, fin, eventos: [...] }
 * o directamente un array de eventos rrweb.
 */
(function (raiz) {
  // Tipos de evento de rrweb
  const EV = { FULL: 2, INCREMENTAL: 3, META: 4, CUSTOM: 5 };
  // Fuentes de los eventos incrementales
  const SRC = { MOUSEMOVE: 1, MOUSE: 2, SCROLL: 3, INPUT: 5, TOUCHMOVE: 6 };
  const CLIC = 2; // MouseInteraction.Click
  const TOQUE = 9; // MouseInteraction.TouchEnd

  const PAUSA_MS = 10000; // sin interacción durante 10 s = posible atasco
  const RABIA_MS = 1000; // 3 clics en menos de 1 s...
  const RABIA_PX = 30; // ...a menos de 30 px = «clic de rabia»

  function ruta(url) {
    try {
      const u = new URL(url);
      u.searchParams.delete("grabar");
      return u.pathname + u.search;
    } catch {
      return url || "?";
    }
  }

  function fmt(ms) {
    const s = Math.round(ms / 1000);
    return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
  }

  function analizarGrabacion(datos) {
    const eventos = Array.isArray(datos) ? datos : datos.eventos || [];
    if (!eventos.length) throw new Error("La grabación no tiene eventos");

    const t0 = eventos[0].timestamp;
    const tFin = eventos[eventos.length - 1].timestamp;

    const paginas = []; // { ruta, desde, hasta, clics }
    const clics = []; // { t, x, y, ruta }
    const errores = [];
    let entradas = 0;
    let ultimaInteraccion = t0;
    let rutaUltima = "?"; // página donde fue la última interacción
    const pausas = []; // { desde, duracion, ruta }

    function paginaActual() {
      return paginas[paginas.length - 1];
    }
    function entrarEn(url, t) {
      const r = ruta(url);
      const actual = paginaActual();
      if (actual && actual.ruta === r) return;
      if (actual) actual.hasta = t;
      paginas.push({ ruta: r, desde: t, hasta: tFin, clics: 0 });
      if (rutaUltima === "?") rutaUltima = r;
    }
    function interaccion(t) {
      const hueco = t - ultimaInteraccion;
      if (hueco >= PAUSA_MS) {
        pausas.push({ desde: ultimaInteraccion - t0, duracion: hueco, ruta: rutaUltima });
      }
      ultimaInteraccion = t;
      rutaUltima = paginaActual() ? paginaActual().ruta : "?";
    }

    for (const e of eventos) {
      if (e.type === EV.META && e.data && e.data.href) entrarEn(e.data.href, e.timestamp);
      if (e.type === EV.CUSTOM && e.data) {
        if (e.data.tag === "pagina") entrarEn(e.data.payload.url, e.timestamp);
        if (e.data.tag === "error") errores.push({ t: e.timestamp - t0, ...e.data.payload });
      }
      if (e.type !== EV.INCREMENTAL || !e.data) continue;
      const d = e.data;
      if (d.source === SRC.MOUSE && (d.type === CLIC || d.type === TOQUE)) {
        interaccion(e.timestamp);
        clics.push({ t: e.timestamp, x: d.x, y: d.y, ruta: paginaActual() ? paginaActual().ruta : "?" });
        if (paginaActual()) paginaActual().clics++;
      } else if (d.source === SRC.INPUT) {
        entradas++;
        interaccion(e.timestamp);
      } else if (d.source === SRC.SCROLL || d.source === SRC.MOUSEMOVE || d.source === SRC.TOUCHMOVE) {
        interaccion(e.timestamp);
      }
    }
    // pausa final (se queda quieto antes de terminar)
    if (tFin - ultimaInteraccion >= PAUSA_MS) {
      pausas.push({ desde: ultimaInteraccion - t0, duracion: tFin - ultimaInteraccion, ruta: paginaActual() ? paginaActual().ruta : "?" });
    }

    // Clics de rabia: 3 o más clics seguidos, rápidos y en el mismo sitio
    const rabia = [];
    for (let i = 0; i + 2 < clics.length; i++) {
      const a = clics[i], b = clics[i + 1], c = clics[i + 2];
      const cerca = (p, q) => Math.abs(p.x - q.x) <= RABIA_PX && Math.abs(p.y - q.y) <= RABIA_PX;
      if (c.t - a.t <= RABIA_MS && cerca(a, b) && cerca(a, c)) {
        rabia.push({ t: a.t - t0, ruta: a.ruta });
        i += 2;
      }
    }

    return {
      participante: (!Array.isArray(datos) && datos.participante) || "",
      duracionMs: tFin - t0,
      duracion: fmt(tFin - t0),
      paginas: paginas.map((p) => ({ ruta: p.ruta, tiempo: fmt(p.hasta - p.desde), clics: p.clics, desde: fmt(p.desde - t0) })),
      clics: clics.length,
      entradasTexto: entradas,
      pausas: pausas.map((p) => ({ en: fmt(p.desde), duracion: fmt(p.duracion), ruta: p.ruta })),
      clicsRabia: rabia.map((r) => ({ en: fmt(r.t), ruta: r.ruta })),
      errores: errores.map((x) => ({ en: fmt(x.t), mensaje: x.mensaje })),
      eventos: eventos.length,
    };
  }

  analizarGrabacion.formatear = fmt;
  if (typeof module === "object" && module.exports) module.exports = analizarGrabacion;
  else raiz.analizarGrabacion = analizarGrabacion;
})(typeof window !== "undefined" ? window : globalThis);
