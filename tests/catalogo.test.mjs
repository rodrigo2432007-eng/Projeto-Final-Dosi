import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import {
  contarProjetos,
  filtrarProjetos,
  projetos,
  filtrarEstado,
  adicionarProjeto
} from '../site/catalogo.js';
test('a contagem corresponde ao número de projetos recebidos', () => {
  assert.equal(contarProjetos(projetos), 3);
  assert.equal(contarProjetos([]), 0);
});

test('a pesquisa encontra um título sem distinguir maiúsculas', () => {
  assert.equal(filtrarProjetos(projetos, 'AGENDA')[0].titulo, 'Agenda da turma');
});

test('a pesquisa ignora espaços antes e depois do termo', () => {
  assert.equal(filtrarProjetos(projetos, ' agenda ').length, 1);
});

test('a pesquisa sem resultados devolve uma lista vazia', () => {
  assert.deepEqual(filtrarProjetos(projetos, 'inexistente'), []);
});

test('a pesquisa vazia apresenta todos os projetos', () => {
  assert.equal(filtrarProjetos(projetos).length, 3);
});

test('a pesquisa mantém a lista original', () => {
  filtrarProjetos(projetos, 'agenda');
  assert.equal(projetos.length, 3);
});

test('o HTML contém os elementos usados pela aplicação', async () => {
  const html = await readFile(new URL('../site/index.html', import.meta.url), 'utf8');
for (const id of [
  'pesquisa',
  'projetos',
  'total',
  'vazio',
  'versao',
  'estado',
  'formulario',
  'novoTitulo',
  'novaCategoria',
  'novoEstado',
  'mensagem'
]) {
  assert.ok(html.includes('id="' + id + '"'),
    'Elemento em falta: ' + id);
}
  
});

test('a pesquisa encontra a categoria', () => {
  assert.equal(filtrarProjetos(projetos, 'WEB').length, 2);
});

test('filtra projetos em curso', () => {
  assert.equal(filtrarEstado(projetos, 'Em curso').length, 2);
});

test('todos os estados apresentam a lista completa', () => {
  assert.equal(filtrarEstado(projetos, 'Todos').length, 3);
});

test('um estado inexistente devolve uma lista vazia', () => {
  assert.deepEqual(filtrarEstado(projetos, 'Inexistente'), []);
});

test('adiciona um projeto válido', () => {
  const lista = [];

  assert.equal(
    adicionarProjeto(lista, ' Blog ', ' Web ', 'Em curso'),
    true
  );

  assert.deepEqual(lista, [
    {
      titulo: 'Blog',
      categoria: 'Web',
      estado: 'Em curso'
    }
  ]);

  assert.equal(filtrarEstado(lista, 'Em curso').length, 1);
});

test('rejeita título curto e categoria vazia', () => {
  const lista = [];

  assert.equal(
    adicionarProjeto(lista, 'AB', 'Web', 'Em curso'),
    false
  );

  assert.equal(
    adicionarProjeto(lista, 'Blog', '  ', 'Em curso'),
    false
  );
  assert.equal(lista.length, 0);
});
test('aceita os limites de 3 e 60 caracteres', () => {
  const lista = [];
  assert.equal(
    adicionarProjeto(lista, 'ABC', 'Web', 'Concluído'),
    true
  );
  assert.equal(
    adicionarProjeto(lista, 'A'.repeat(60), 'Web', 'Em curso'),
    true
  );
  assert.equal(lista.length, 2);
});

test('rejeita título de 61 caracteres e estado inválido', () => {
  const lista = [];
  assert.equal(
    adicionarProjeto(lista, 'A'.repeat(61), 'Web', 'Em curso'),
    false
  );
  assert.equal(
    adicionarProjeto(lista, 'Blog', 'Web', 'Inválido'),
    false
  );
  assert.equal(lista.length, 0);
});