# Cómo trabajamos en este repositorio

Este flujo es el mismo para el proyecto de referencia y para los proyectos del alumnado.
El profesorado revisa los repositorios con scripts, así que seguirlo importa tanto como el código.

## Ramas

| Rama | Para qué | Quién escribe |
|---|---|---|
| `main` | Versiones estables: lo que se despliega y se defiende | Solo llega código desde `dev` mediante pull request |
| `dev` | Rama principal del repositorio: aquí se integra el trabajo | Solo llega código mediante pull request |
| `feature/cu-04-reserva` | Una funcionalidad o un caso de uso | Quien tiene asignada la issue |
| `fix/inc-003-solape` | La solución de una incidencia | Quien tiene asignada la issue |
| `docs/...` | Cambios solo de documentación | Cualquiera |

Nunca se hace commit directamente en `main` ni en `dev`: las dos ramas se protegen en
*Settings → Branches* con la regla «Require a pull request before merging».

## El ciclo de trabajo

1. **Issue.** Todo trabajo empieza con una issue, creada con su plantilla
   (*Caso de uso o funcionalidad* o *Incidencia*), con responsable, etiquetas y milestone.
2. **Rama.** Desde `dev` actualizada:
   ```bash
   git switch dev
   git pull
   git switch -c feature/cu-04-reserva
   ```
3. **Commits.** Pequeños y con un mensaje que diga qué cambia, en imperativo:
   `Añadir el paso 2 del asistente de reserva`, no `cambios` ni `arreglos`.
4. **Subir la rama:** `git push -u origin feature/cu-04-reserva`
5. **Pull request contra `dev`.** Rellena la plantilla y escribe `Closes #12` (el número de la issue).
   En un equipo de varias personas, la revisa y la aprueba alguien distinto de quien la abre.
6. **Fusionar y limpiar.** Tras fusionar, borra la rama en GitHub (botón *Delete branch*) y en local:
   ```bash
   git switch dev
   git pull
   git branch -d feature/cu-04-reserva
   ```

Cuando `dev` tiene una versión que funciona (fin de iteración o antes de la defensa),
se abre una pull request de `dev` a `main`.

## Etiquetas

Se crean todas de una vez con `bash scripts/crear-etiquetas.sh` (necesita `gh auth login`).
En Windows, ejecútalo desde **Git Bash**, no desde PowerShell: en PowerShell, `bash` intenta abrir WSL.

- **Tipo:** `caso de uso`, `incidencia`, `mejora`, `documentación`, `pruebas`
- **Alcance:** `MVP`, `ampliación`
- **Gravedad** (solo incidencias): `crítica`, `alta`, `media`, `baja`. Las críticas van antes que cualquier otra tarea.
- **Estado:** `bloqueada`, con un comentario que explique qué la bloquea

## Milestones

Un milestone por iteración, con fecha de fin, como en la planificación de la memoria (apartado 11):
`Iteración 1`, `Iteración 2`, `Iteración 3`, `Ampliaciones`, `Defensa`.
Cada issue pertenece a uno. El porcentaje del milestone muestra cómo va la iteración.

## Cuándo está terminada una tarea

- Cumple lo que pide la issue y sus pruebas de aceptación.
- Los tests pasan (`npm test`).
- Está fusionada en `dev` mediante pull request y la issue se ha cerrado.
- Si cambia algo visible o la forma de usar la app, la memoria o el README están al día.

## Incidencias

Procedimiento del apartado 15.2 de la memoria: reproducir → clasificar la gravedad →
rama `fix/inc-xxx` → añadir una prueba que falle → corregir → pasar todas las pruebas →
pull request con `Closes #` → desplegar.
