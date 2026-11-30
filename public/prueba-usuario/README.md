# Prueba de usuario (grabación con rrweb)

Graba lo que hace una persona real al usar la aplicación, para comprobar si
entiende los flujos sin ayuda. La grabación se descarga como un fichero JSON
que se reproduce como un vídeo y se puede resumir automáticamente.

- **Nada sale del equipo**: no hay servidor ni cuentas; el fichero se descarga en el navegador.
- **Funciona sin conexión**: todo está en esta carpeta.
- **Privacidad**: lo que se escribe se graba con asteriscos y las contraseñas no se graban.
  Aun así, la persona debe aceptar el aviso antes de empezar y usar un alias, no su nombre.

## Ficheros

| Fichero | Para qué sirve |
|---|---|
| `grabador.js` | Se carga en todas las páginas. Solo se activa con `?grabar=1` |
| `rrweb-record.min.js` | Librería de grabación (rrweb, MIT). La carga `grabador.js` solo si hace falta |
| `reproductor.html` | Abre una grabación, la reproduce y muestra el resumen |
| `rrweb-player.min.js`, `rrweb-player.min.css` | Reproductor de rrweb (MIT) |
| `analisis.js` | Calcula el resumen. Lo usan el reproductor y `scripts/analizar-grabacion.mjs` |

## Cómo hacer una prueba (alumnado)

1. Prepara 2 o 3 tareas sacadas de tus pruebas de aceptación. Ejemplo:
   «Reserva un corte y una coloración para el próximo miércoles por la mañana».
2. Abre la aplicación con `?grabar=1` al final de la URL. Ejemplo:
   `http://localhost:3000/?grabar=1`
3. Deja el equipo a la persona que prueba (un familiar, un amigo...). Lee el aviso con ella,
   que escriba un alias (P1, P2...) y marque la casilla.
4. Léele la tarea y **no la ayudes**. Si se atasca, apunta dónde y espera.
5. Al terminar, pulsa **Terminar y descargar**. Se descarga `prueba-usuario-P1-<fecha>.json`.
6. Rellena la hoja de pruebas con usuarios de la memoria (apartado 14.5) y adjunta los JSON.

Si algo sale mal, `?grabar=0` cancela la grabación en curso sin descargar nada.

## Cómo revisarla (profesorado y equipo)

**Ver la grabación**: abre `reproductor.html` con doble clic (no hace falta arrancar la app)
y arrastra el JSON. A la derecha aparece el resumen:

- duración, páginas visitadas, clics y escrituras;
- **pausas de 10 s o más** sin interacción: posibles atascos;
- **clics de rabia**: 3 clics en menos de 1 s en el mismo sitio (algo no responde como se espera);
- **errores de JavaScript** que ocurrieron durante la prueba.

El minuto de cada aviso coincide con la barra del reproductor, así que puedes saltar directamente a ese momento.

**Resumir muchas grabaciones de golpe** (desde la raíz del repositorio):

```bash
npm run prueba:analizar -- grabaciones/                       # resumen legible
npm run prueba:analizar -- grabaciones/ --csv > resumen.csv   # para pegar en una hoja de cálculo
```

El CSV usa `;` como separador para abrirlo directamente en Sheets o Excel en español.

## Usarlo en tu propio proyecto

Copia esta carpeta a la carpeta pública de tu proyecto (`public/` en Next.js, Vite o React;
`static/` u otra en otros frameworks) y añade una línea al final del `<body>` de tu plantilla principal:

```html
<script src="/prueba-usuario/grabador.js"></script>
```

En Next.js (App Router) se hace en `src/app/layout.tsx` con el componente `Script`:

```tsx
import Script from "next/script";
// ...
<Script src="/prueba-usuario/grabador.js" strategy="afterInteractive" />
```

Si tu app es Android nativa, esto no sirve: graba la pantalla del móvil mientras la persona prueba.

## Limitaciones

- La grabación se guarda en `sessionStorage` mientras dura. Una prueba de 10 a 15 minutos cabe sin problema.
  Si la barra avisa de que la grabación es muy larga, termínala y empieza otra.
- Una pestaña nueva no continúa la grabación: haz la prueba en una sola pestaña.
- El clic final en «Terminar y descargar» cuenta como un clic más.
