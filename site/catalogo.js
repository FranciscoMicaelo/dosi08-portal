export const projetos = [
  { titulo: 'Portefólio digital', categoria: 'Web', estado: 'Concluído' },
  { titulo: 'Agenda da turma', categoria: 'JavaScript', estado: 'Em curso' },
  { titulo: 'Portal de eventos', categoria: 'Web', estado: 'Em curso' }
];

export function filtrarProjetos(lista, termo = '') {
  const pesquisa = termo.trim().toLocaleLowerCase('pt-PT');
  return lista.filter((projeto) => {
    const texto = projeto.titulo + ' ' + projeto.categoria;
    return texto.toLocaleLowerCase('pt-PT').includes(pesquisa);
  });
}

export function contarProjetos(lista) {
  return lista.length;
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

  const projeto = {
    titulo: nome,
    categoria: categoria,
    estado: estado
  };

  lista.push(projeto);

  return projeto;
}
