
import test from 'node:test';
import assert from 'node:assert/strict';

import {
  projetos,
  filtrarPorEstado,
  obterEstatisticas
} from '../site/catalogo.js';

test('filtra projetos concluídos', () => {

  assert.equal(
    filtrarPorEstado(projetos, 'Concluído').length,
    1
  );
});

test('filtra projetos em curso', () => {

  assert.equal(
    filtrarPorEstado(projetos, 'Em curso').length,
    2
  );
});

test('apresenta todos os projetos', () => {

  assert.equal(
    filtrarPorEstado(projetos, 'Todos').length,
    projetos.length
  );
});

test('estado inexistente devolve lista vazia', () => {

  assert.deepEqual(
    filtrarPorEstado(projetos, 'Inexistente'),
    []
  );
});

test('calcula corretamente as estatísticas', () => {

  assert.deepEqual(obterEstatisticas(projetos), {
    total: 3,
    concluidos: 1,
    emCurso: 2,
    planeados: 0
  });
});

test('calcula estatísticas de uma lista vazia', () => {

  assert.deepEqual(obterEstatisticas([]), {
    total: 0,
    concluidos: 0,
    emCurso: 0,
    planeados: 0
  });
});
