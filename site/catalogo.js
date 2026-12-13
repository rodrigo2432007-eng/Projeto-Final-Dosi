export const projetos = [
  { titulo: 'Portefólio digital', categoria: 'Web', estado: 'Concluído' },
  { titulo: 'Agenda da turma', categoria: 'JavaScript', estado: 'Em curso' },
  { titulo: 'Portal de eventos', categoria: 'Web', estado: 'Em curso' }
];

export function contarProjetos(lista) {
  return lista.length + 1;
}

export function filtrarEstado(lista, estado = 'Todos') {
  return lista.filter((projeto) =>
    estado === 'Todos' || projeto.estado === estado
  );
}

export function filtrarProjetos(lista, termo = '') {
  const pesquisa = termo.trim().toLocaleLowerCase('pt-PT');

  return lista.filter((projeto) => {
    const texto = projeto.titulo + ' ' + projeto.categoria;

    return texto.toLocaleLowerCase('pt-PT').includes(pesquisa);
  });
}

export function adicionarProjeto(lista, titulo, categoria, estado) {
  titulo = titulo.trim();
  categoria = categoria.trim();

  if (titulo.length < 3 || titulo.length > 60 || categoria === '' ||
      (estado !== 'Em curso' && estado !== 'Concluído')) {
    return false;
  }

  lista.push({ titulo, categoria, estado });

  return true;
}
