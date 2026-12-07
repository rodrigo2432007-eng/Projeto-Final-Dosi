import {
  projetos,
  filtrarProjetos,
  contarProjetos,
  filtrarEstado,
  adicionarProjeto
} from './catalogo.js';


const pesquisa = document.querySelector('#pesquisa');
const estado = document.querySelector('#estado');
const lista = document.querySelector('#projetos');
const total = document.querySelector('#total');
const vazio = document.querySelector('#vazio');

function apresentar() {
  const pesquisados = filtrarProjetos(projetos, pesquisa.value);
  const encontrados = filtrarEstado(pesquisados, estado.value);
  lista.replaceChildren();

  for (const projeto of encontrados) {
    const artigo = document.createElement('article');
    const titulo = document.createElement('h2');
    const detalhe = document.createElement('p');
    titulo.textContent = projeto.titulo;
    detalhe.textContent = projeto.categoria + ' · ' + projeto.estado;
    artigo.append(titulo, detalhe);
    lista.append(artigo);
  }

  total.textContent = contarProjetos(encontrados) + ' projeto(s)';
  vazio.hidden = encontrados.length > 0;
}

pesquisa.addEventListener('input', apresentar);
estado.addEventListener('change', apresentar);
apresentar();

fetch('./versao.json', { cache: 'no-store' })
  .then((resposta) => {
    if (!resposta.ok) throw new Error('Versão indisponível');
    return resposta.json();
  })
  .then((versao) => {
    document.querySelector('#versao').textContent =
      'Versão ' + versao.commit.slice(0, 12);
  })
  .catch(() => {
    document.querySelector('#versao').textContent = 'Versão de desenvolvimento';
  });

  const formulario = document.querySelector('#formulario');
const novoTitulo = document.querySelector('#novoTitulo');
const novaCategoria = document.querySelector('#novaCategoria');
const novoEstado = document.querySelector('#novoEstado');
const mensagem = document.querySelector('#mensagem');

formulario.addEventListener('submit', (evento) => {
  evento.preventDefault();

  const resultado = adicionarProjeto(
    projetos,
    novoTitulo.value,
    novaCategoria.value,
    novoEstado.value
  );

  if (resultado) {
    mensagem.textContent = 'Projeto adicionado com sucesso!';
    formulario.reset();
    pesquisa.value = '';
    estado.value = 'Todos';
    apresentar();
  } else {
    mensagem.textContent =
      'Dados inválidos. Verifique o título e a categoria.';
  }
});