#!/bin/sh
set -eu

if [ "$(id -u)" -ne 0 ]; then
  echo "Execute este comando como root na VM Alpine." >&2
  exit 1
fi

imagem=${1:-}
porta=${2:-8088}
destino=${3:-/opt/dosi08}
instancia=${4:-dosi08}
intervalo=${5:-1}

if ! printf '%s\n' "$imagem" | grep -Eq '^ghcr\.io/[a-z0-9_.-]+/[a-z0-9_.-]+$'; then
  echo "Indique uma imagem GHCR valida." >&2
  exit 1
fi

if ! printf '%s\n' "$porta" | grep -Eq '^[1-9][0-9]{0,4}$' || [ "$porta" -gt 65535 ]; then
  echo "Porta invalida." >&2
  exit 1
fi

if ! printf '%s\n' "$destino" | grep -Eq '^/opt/[a-zA-Z0-9_-]+$'; then
  echo "Pasta invalida." >&2
  exit 1
fi

if ! printf '%s\n' "$instancia" | grep -Eq '^[a-z0-9][a-z0-9_-]*$'; then
  echo "Nome de instancia invalido." >&2
  exit 1
fi

if ! printf '%s\n' "$intervalo" | grep -Eq '^[1-9][0-9]?$' || [ "$intervalo" -gt 59 ]; then
  echo "Intervalo invalido." >&2
  exit 1
fi

origem=$(CDPATH= cd -- "$(dirname "$0")/.." && pwd)

mkdir -p "$destino"
chmod 700 "$destino"

exec 9>"$destino/.atualizar.lock"
flock 9

if [ -f "$destino/instancia" ] && [ "$(cat "$destino/instancia")" != "$instancia" ]; then
  echo "Utilize outra pasta para uma nova instancia." >&2
  exit 1
fi

cp "$origem/compose.vm.yaml" "$destino/compose.vm.yaml"
cp "$origem/vm/atualizar.sh" "$destino/atualizar.sh"

printf '%s\n' "$imagem" > "$destino/imagem"
printf '%s\n' "$porta" > "$destino/porta"
printf '%s\n' "$instancia" > "$destino/instancia"

if [ ! -f "$destino/referencia" ]; then
  printf '%s\n' main > "$destino/referencia"
fi

chmod 700 "$destino/atualizar.sh"
chmod 600 "$destino/imagem" "$destino/porta" "$destino/instancia" "$destino/referencia"

temporario=$(mktemp)
trap 'rm -f "$temporario"' EXIT HUP INT TERM

{ crontab -l 2>/dev/null || true; } | grep -v -F "$destino/atualizar.sh" > "$temporario" || true

printf '*/%s * * * * /bin/sh %s/atualizar.sh %s >> /var/log/%s.log 2>&1\n' "$intervalo" "$destino" "$destino" "$instancia" >> "$temporario"

crontab "$temporario"

flock -u 9

rc-update add crond default
rc-service crond status || rc-service crond start

echo "CD configurado."
echo "Porta: $porta"
echo "Pasta: $destino"
echo "Instancia: $instancia"
echo "Intervalo: $intervalo minuto(s)."
echo "Execute sh $destino/atualizar.sh $destino para fazer a primeira publicacao."