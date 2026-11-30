/*
 * Modo «prueba de usuario»: graba lo que hace una persona en la aplicación
 * y lo descarga como un fichero JSON para reproducirlo después.
 *
 * Uso: abre cualquier página de la app añadiendo ?grabar=1 a la URL.
 *   - Aparece un aviso de consentimiento. Si se acepta, empieza la grabación.
 *   - La grabación sigue aunque cambies de página (se guarda en sessionStorage).
 *   - Al pulsar «Terminar y descargar» se descarga prueba-usuario-<alias>-<fecha>.json.
 *   - ?grabar=0 cancela una grabación en curso sin descargar nada.
 *
 * Nada se envía a ningún servidor: la grabación se queda en este navegador
 * hasta que se descarga. Los campos de texto se graban ocultos (****)
 * y las contraseñas no se graban.
 *
 * Basado en rrweb (MIT): https://github.com/rrweb-io/rrweb
 */
(function () {
  "use strict";

  var CLAVE_ESTADO = "pu-estado";
  var CLAVE_EVENTOS = "pu-eventos";
  var base = (document.currentScript && document.currentScript.src.replace(/[^/]*$/, "")) || "/prueba-usuario/";

  var params = new URLSearchParams(location.search);
  var estado = leer(CLAVE_ESTADO);

  if (params.get("grabar") === "0") {
    sessionStorage.removeItem(CLAVE_ESTADO);
    sessionStorage.removeItem(CLAVE_EVENTOS);
    return;
  }
  if (estado && estado.grabando) {
    cargarRrweb(empezar);
  } else if (params.get("grabar") === "1") {
    mostrarConsentimiento();
  }

  // ---------- utilidades ----------
  function leer(clave) {
    try {
      return JSON.parse(sessionStorage.getItem(clave) || "null");
    } catch (e) {
      return null;
    }
  }

  function cargarRrweb(siguiente) {
    if (window.rrwebRecord) return siguiente();
    var s = document.createElement("script");
    s.src = base + "rrweb-record.min.js";
    s.onload = siguiente;
    s.onerror = function () {
      alert("No se pudo cargar el grabador (rrweb-record.min.js).");
    };
    document.head.appendChild(s);
  }

  // Los avisos van dentro de un Shadow DOM cerrado: rrweb no puede verlo,
  // así que no aparecen en la grabación.
  function caja(html, estilo) {
    var host = document.createElement("div");
    var raiz = host.attachShadow({ mode: "closed" });
    raiz.innerHTML =
      '<div id="caja" style="position:fixed;z-index:2147483647;font:14px/1.4 system-ui,sans-serif;color:#111;background:#fff;border:2px solid #111;border-radius:8px;box-shadow:0 4px 16px rgba(0,0,0,.25);' +
      estilo + '">' + html + "</div>";
    document.body.appendChild(host);
    return {
      $: function (sel) { return raiz.querySelector(sel); },
      quitar: function () { host.remove(); },
      contenido: function (h) { raiz.getElementById("caja").innerHTML = h; },
    };
  }

  // ---------- consentimiento ----------
  function mostrarConsentimiento() {
    var panel = caja(
      '<div style="padding:16px;max-width:420px">' +
        '<strong style="font-size:16px">Prueba de usuario</strong>' +
        '<p style="margin:8px 0">Vamos a grabar lo que haces en esta aplicación (clics, desplazamientos y pantallas que visitas) para mejorarla. ' +
        "Lo que escribas se guarda oculto con asteriscos y las contraseñas no se graban.</p>" +
        '<p style="margin:8px 0">La grabación no se envía a ningún sitio: se descarga en este equipo y el equipo de desarrollo la entrega a su profesor. ' +
        "Puedes pararla cuando quieras. Si eres menor de edad, pide permiso a tu madre, padre o tutor.</p>" +
        '<label style="display:block;margin:8px 0">Alias (no pongas tu nombre): ' +
        '<input id="pu-alias" value="P1" maxlength="20" style="border:1px solid #111;padding:2px 6px;width:90px"></label>' +
        '<label style="display:block;margin:8px 0"><input type="checkbox" id="pu-ok"> Acepto que se grabe esta sesión</label>' +
        '<div style="display:flex;gap:8px;justify-content:flex-end">' +
        '<button id="pu-no" style="padding:6px 12px;border:1px solid #111;background:#fff;border-radius:6px">No, gracias</button>' +
        '<button id="pu-si" disabled style="padding:6px 12px;border:1px solid #111;background:#111;color:#fff;border-radius:6px;opacity:.4">Empezar</button>' +
        "</div></div>",
      "left:50%;top:50%;transform:translate(-50%,-50%)"
    );
    var ok = panel.$("#pu-ok");
    var si = panel.$("#pu-si");
    ok.onchange = function () {
      si.disabled = !ok.checked;
      si.style.opacity = ok.checked ? "1" : ".4";
    };
    panel.$("#pu-no").onclick = function () {
      panel.quitar();
    };
    si.onclick = function () {
      var alias = (panel.$("#pu-alias").value || "P1").replace(/[^\w-]/g, "").slice(0, 20) || "P1";
      sessionStorage.setItem(CLAVE_ESTADO, JSON.stringify({ grabando: true, alias: alias, inicio: new Date().toISOString() }));
      sessionStorage.setItem(CLAVE_EVENTOS, "[]");
      panel.quitar();
      cargarRrweb(empezar);
    };
  }

  // ---------- grabación ----------
  function empezar() {
    var st = leer(CLAVE_ESTADO);
    var eventos = leer(CLAVE_EVENTOS) || [];
    var guardarPendiente = null;
    var llena = false;

    function guardar() {
      guardarPendiente = null;
      try {
        sessionStorage.setItem(CLAVE_EVENTOS, JSON.stringify(eventos));
      } catch (e) {
        if (!llena) {
          llena = true;
          barraTexto.textContent = "⚠ Grabación muy larga: termínala ya";
        }
      }
    }
    function programarGuardado() {
      if (!guardarPendiente) guardarPendiente = setTimeout(guardar, 1000);
    }

    var parar = window.rrwebRecord.record({
      emit: function (ev) {
        eventos.push(ev);
        programarGuardado();
      },
      maskAllInputs: true,
    });
    var marcar = window.rrwebRecord.record.addCustomEvent;

    // Cambios de página sin recarga (Next.js, React Router...)
    var ultimaUrl = location.href;
    marcar("pagina", { url: ultimaUrl });
    function comprobarUrl() {
      if (location.href !== ultimaUrl) {
        ultimaUrl = location.href;
        marcar("pagina", { url: ultimaUrl });
      }
    }
    ["pushState", "replaceState"].forEach(function (m) {
      var original = history[m];
      history[m] = function () {
        var r = original.apply(this, arguments);
        setTimeout(comprobarUrl, 0);
        return r;
      };
    });
    window.addEventListener("popstate", comprobarUrl);

    // Errores de JavaScript: útiles para detectar fallos durante la prueba
    window.addEventListener("error", function (e) {
      marcar("error", { mensaje: String(e.message || "Error") });
    });
    window.addEventListener("unhandledrejection", function (e) {
      marcar("error", { mensaje: "Promesa rechazada: " + String((e.reason && e.reason.message) || e.reason) });
    });

    // Barra flotante
    var barra = caja(
      '<div style="display:flex;align-items:center;gap:10px;padding:6px 10px">' +
        '<span style="color:#c00">●</span><span id="pu-texto">Grabando</span>' +
        '<button id="pu-fin" style="padding:4px 10px;border:1px solid #111;background:#111;color:#fff;border-radius:6px">Terminar y descargar</button>' +
        "</div>",
      "right:12px;bottom:12px"
    );
    var barraTexto = barra.$("#pu-texto");
    var inicio = new Date(st.inicio).getTime();
    setInterval(function () {
      if (llena) return;
      var s = Math.round((Date.now() - inicio) / 1000);
      barraTexto.textContent = "Grabando " + Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
    }, 1000);

    barra.$("#pu-fin").onclick = function () {
      marcar("fin", {});
      parar();
      var fin = new Date();
      var datos = {
        formato: "prueba-usuario/1",
        participante: st.alias,
        inicio: st.inicio,
        fin: fin.toISOString(),
        app: location.origin,
        eventos: eventos,
      };
      var blob = new Blob([JSON.stringify(datos)], { type: "application/json" });
      var a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "prueba-usuario-" + st.alias + "-" + fin.toISOString().slice(0, 16).replace(/[:T]/g, "-") + ".json";
      document.body.appendChild(a);
      a.click();
      a.remove();
      sessionStorage.removeItem(CLAVE_ESTADO);
      sessionStorage.removeItem(CLAVE_EVENTOS);
      barra.contenido('<div style="padding:8px 12px">Grabación descargada. ¡Gracias!</div>');
      setTimeout(function () {
        barra.quitar();
      }, 4000);
    };
  }
})();
