
import {
  projetos,
  filtrarProjetos,
  contarProjetos,
  adicionarProjeto,
  filtrarPorEstado,
  obterEstatisticas
} from './catalogo.js';

const pesquisa = document.querySelector('#pesquisa');
const lista = document.querySelector('#projetos');
const total = document.querySelector('#total');
const vazio = document.querySelector('#vazio');
const filtroEstado = document.querySelector('#filtro-estado');
const formulario = document.querySelector('#form-projeto');
const mensagem = document.querySelector('#mensagem-projeto');

function apresentar() {

  const resultados = filtrarProjetos(projetos, pesquisa.value);

  const encontrados = filtrarPorEstado(
    resultados,
    filtroEstado.value
  );

  lista.replaceChildren();

  for (const projeto of encontrados) {

    const artigo = document.createElement('article');
    const titulo = document.createElement('h2');
    const detalhe = document.createElement('p');

    titulo.textContent = projeto.titulo;

    detalhe.textContent =
      projeto.categoria + ' · ' + projeto.estado;

    artigo.append(titulo, detalhe);
    lista.append(artigo);
  }

  total.textContent =
    contarProjetos(encontrados) + ' projeto(s)';

  vazio.hidden = encontrados.length > 0;

  // Atualizar estatísticas

  const stats = obterEstatisticas(projetos);

  document.querySelector('#stat-total').textContent =
    stats.total;

  document.querySelector('#stat-concluidos').textContent =
    stats.concluidos;

  document.querySelector('#stat-curso').textContent =
    stats.emCurso;

  document.querySelector('#stat-planeados').textContent =
    stats.planeados;
}

// Pesquisa e filtros

pesquisa.addEventListener('input', apresentar);

filtroEstado.addEventListener('change', apresentar);

// Adicionar projetos

formulario.addEventListener('submit', evento => {

  evento.preventDefault();

  try {

    adicionarProjeto(
      projetos,
      document.querySelector('#titulo').value,
      document.querySelector('#categoria').value,
      document.querySelector('#estado').value
    );

    formulario.reset();

    pesquisa.value = '';

    filtroEstado.value = 'Todos';

    apresentar();

    mensagem.textContent =
      'Projeto adicionado com sucesso!';

    mensagem.style.color = 'green';

  } catch (erro) {

    mensagem.textContent = erro.message;

    mensagem.style.color = 'red';
  }
});

// Apresentar os projetos ao carregar a página

apresentar();

// Identificação da versão publicada

fetch('./versao.json', { cache: 'no-store' })

  .then(resposta => {

    if (!resposta.ok) {
      throw new Error('Versão indisponível');
    }

    return resposta.json();
  })

  .then(versao => {

    document.querySelector('#versao').textContent =
      'Versão ' + versao.commit.slice(0, 12);
  })

  .catch(() => {

    document.querySelector('#versao').textContent =
      'Versão de desenvolvimento';
  });
