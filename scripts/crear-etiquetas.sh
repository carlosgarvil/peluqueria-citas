#!/usr/bin/env bash
# Crea (o actualiza) las etiquetas del proyecto en un repositorio de GitHub.
#
# Requisitos: GitHub CLI (https://cli.github.com) con la sesión iniciada:
#   gh auth login
#
# Uso, desde la carpeta del repositorio:
#   bash scripts/crear-etiquetas.sh                 # repositorio actual
#   bash scripts/crear-etiquetas.sh usuario/repo    # otro repositorio
#
# En Windows hay que ejecutarlo desde Git Bash, no desde PowerShell (en VS Code:
# Terminal > flecha junto al + > Git Bash). Se puede ejecutar varias veces:
# si una etiqueta ya existe, se actualizan su color y su descripción.

set -euo pipefail

REPO_ARG=()
if [ $# -ge 1 ]; then
  REPO_ARG=(--repo "$1")
fi

etiqueta() {
  gh label create "$1" --color "$2" --description "$3" --force ${REPO_ARG[@]+"${REPO_ARG[@]}"}
}

# Tipo de trabajo
etiqueta "caso de uso"     "1d76db" "Implementar un caso de uso o parte de él"
etiqueta "incidencia"      "d73a4a" "Algo no funciona como debería"
etiqueta "mejora"          "a2eeef" "Cambio sobre algo que ya funciona"
etiqueta "documentación"   "0075ca" "Memoria, README o manuales"
etiqueta "pruebas"         "bfd4f2" "Tests o pruebas de aceptación"

# Alcance
etiqueta "MVP"             "0e8a16" "Imprescindible para el producto mínimo viable"
etiqueta "ampliación"      "c5def5" "Fuera del MVP; solo si hay tiempo"

# Gravedad de las incidencias (apartado 15.2 de la memoria)
etiqueta "crítica"         "b60205" "Impide un caso de uso del MVP: va antes que cualquier otra tarea"
etiqueta "alta"            "e99695" "Gravedad alta"
etiqueta "media"           "fbca04" "Gravedad media"
etiqueta "baja"            "fef2c0" "Gravedad baja"

# Estado
etiqueta "bloqueada"       "000000" "No puede avanzar hasta que se resuelva otra cosa (explícalo en un comentario)"

echo "Etiquetas listas."
