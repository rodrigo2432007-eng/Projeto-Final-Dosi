#!/bin/sh
set -eu

base=${1:-${DOSI08_DIR:-/opt/dosi08}}

exec 9>"$base/.atualizar.lock"
flock -n 9 || exit 0

registar() {
  printf '%s %s\n' "$(date -u '+%Y-%m-%dT%H:%M:%SZ')" "$*"
}

porta=$(cat "$base/porta")
instancia=$(cat "$base/instancia")
imagem=$(cat "$base/imagem")
selecao=$(cat "$base/referencia")

implantar() {
  IMAGEM_PORTAL="$1" PORTA_PORTAL="$porta" docker compose -p "$instancia" \
    -f "$base/compose.vm.yaml" up -d --wait --wait-timeout 60
}

verificar() {
  servida=$(curl -fsS --max-time 10 "http://127.0.0.1:$porta/versao.json") &&
    printf '%s\n' "$servida" | grep -Fq "$1" &&
    curl -fsS --max-time 10 "http://127.0.0.1:$porta/" > /dev/null
}

if ! printf '%s\n' "$imagem" | grep -Eq '^ghcr\.io/[a-z0-9_.-]+/[a-z0-9_.-]+$'; then
  registar "ERRO: nome da imagem invalido."
  exit 1
fi

if printf '%s\n' "$selecao" | grep -Eq '^sha256:[a-f0-9]{64}$'; then
  alvo="$imagem@$selecao"
elif printf '%s\n' "$selecao" | grep -Eq '^(main|sha-[a-f0-9]{40})$'; then
  alvo="$imagem:$selecao"
else
  registar "ERRO: referencia invalida."
  exit 1
fi

if ! docker pull "$alvo"; then
  registar "ERRO: nao foi possivel descarregar $alvo."
  exit 1
fi

nova=$(docker image inspect --format '{{.Id}}' "$alvo")

esperada=$(docker image inspect --format '{{index .Config.Labels "org.opencontainers.image.revision"}}' "$nova")

if ! printf '%s\n' "$esperada" | grep -Eq '^[a-f0-9]{40}$'; then
  registar "ERRO: a imagem nao identifica um commit valido."
  exit 1
fi

contentor=$(docker ps -q \
  --filter "label=com.docker.compose.project=$instancia" \
  --filter label=com.docker.compose.service=portal)

anterior=
commit_anterior=

if [ -n "$contentor" ]; then
  anterior=$(docker inspect --format '{{.Image}}' "$contentor")
  commit_anterior=$(docker image inspect --format '{{index .Config.Labels "org.opencontainers.image.revision"}}' "$anterior")
fi

if [ "$nova" = "$anterior" ] && verificar "$esperada"; then
  registar "SEM ALTERAÇÕES: a VM já executa o commit $esperada."
  exit 0
fi

registar "INÍCIO DO DEPLOY: commit $esperada."

if implantar "$nova" && verificar "$esperada"; then
  registar "DEPLOY CONCLUÍDO: HTTP confirmado para o commit $esperada."
  exit 0
fi

registar "FALHA NO DEPLOY: a versão nova falhou na verificação."

if [ -n "$anterior" ]; then
  if implantar "$anterior" && verificar "$commit_anterior"; then
    registar "RECUPERAÇÃO CONCLUÍDA: imagem anterior $anterior, commit $commit_anterior."
  else
    registar "ERRO NA RECUPERAÇÃO: consulte Docker Compose e os logs do portal."
  fi
else
  registar "Primeira publicação: ainda não existe uma versão anterior."
fi

exit 1