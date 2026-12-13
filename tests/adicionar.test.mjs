
import test from 'node:test';
import assert from 'node:assert/strict';
import { adicionarProjeto } from '../site/catalogo.js';

test('adiciona um projeto válido', () => {
  const lista = [];

  adicionarProjeto(lista, 'Sistema de reservas', 'Web', 'Em curso');

  assert.equal(lista.length, 1);
  assert.equal(lista[0].titulo, 'Sistema de reservas');
});

test('rejeita um título demasiado curto', () => {
  const lista = [];

  assert.throws(() => {
    adicionarProjeto(lista, 'AB', 'Web', 'Em curso');
  });

  assert.equal(lista.length, 0);
});

test('aceita um título com exatamente 3 caracteres', () => {
  const lista = [];

  adicionarProjeto(lista, 'API', 'Web', 'Planeado');

  assert.equal(lista.length, 1);
});

test('valida o limite máximo do título', () => {
  const lista = [];

  adicionarProjeto(lista, 'A'.repeat(80), 'Web', 'Planeado');
  assert.equal(lista.length, 1);

  assert.throws(() => {
    adicionarProjeto(lista, 'A'.repeat(81), 'Web', 'Planeado');
  });

  assert.equal(lista.length, 1);
});

test('rejeita uma categoria inválida', () => {
  const lista = [];

  assert.throws(() => {
    adicionarProjeto(lista, 'Novo projeto', 'Inexistente', 'Em curso');
  });

  assert.equal(lista.length, 0);
});

test('rejeita um estado inválido', () => {
  const lista = [];

  assert.throws(() => {
    adicionarProjeto(lista, 'Novo projeto', 'Web', 'Inexistente');
  });

  assert.equal(lista.length, 0);
});
