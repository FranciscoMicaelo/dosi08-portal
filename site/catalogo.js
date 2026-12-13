
export const projetos = [
  { titulo: 'Portefólio digital', categoria: 'Web', estado: 'Concluído' },
  { titulo: 'Agenda da turma', categoria: 'JavaScript', estado: 'Em curso' },
  { titulo: 'Portal de eventos', categoria: 'Web', estado: 'Em curso' }
];

export function filtrarProjetos(lista, termo = '') {
  const pesquisa = termo.trim().toLocaleLowerCase('pt-PT');

  return lista.filter(projeto =>
    (projeto.titulo + ' ' + projeto.categoria)
      .toLocaleLowerCase('pt-PT').includes(pesquisa)
  );
}

export function contarProjetos(lista) {
  return lista.length + 1;
}

export function adicionarProjeto(lista, titulo, categoria, estado) {
  const nome = titulo.trim();

  if (nome.length < 3 || nome.length > 80) {
    throw new Error('O título deve ter entre 3 e 80 caracteres.');
  }

  const categorias = ['Web', 'JavaScript', 'Redes', 'Bases de dados', 'DevOps'];
  const estados = ['Planeado', 'Em curso', 'Concluído'];

  if (!categorias.includes(categoria)) {
    throw new Error('Categoria inválida.');
  }

  if (!estados.includes(estado)) {
    throw new Error('Estado inválido.');
  }

  const projeto = { titulo: nome, categoria, estado };

  lista.push(projeto);

  return projeto;
}

export function filtrarPorEstado(lista, estado = 'Todos') {
  if (estado === 'Todos') {
    return [...lista];
  }

  return lista.filter(projeto => projeto.estado === estado);
}

export function obterEstatisticas(lista) {
  return {
    total: lista.length,
    concluidos: lista.filter(p => p.estado === 'Concluído').length,
    emCurso: lista.filter(p => p.estado === 'Em curso').length,
    planeados: lista.filter(p => p.estado === 'Planeado').length
  };
}
