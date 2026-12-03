import test from 'node:test';
import assert from 'node:assert/strict';
import { isValidIdentificacionFormat, matchesReferenceDocument } from '../src/lib/securityValidation.ts';

test('isValidIdentificacionFormat exige 10 o 13 dígitos numéricos exactos', () => {
  assert.equal(isValidIdentificacionFormat('1710034065'), true);
  assert.equal(isValidIdentificacionFormat('1793210890001'), true);
  assert.equal(isValidIdentificacionFormat('17'), false);
  assert.equal(isValidIdentificacionFormat('S.A.'), false);
  assert.equal(isValidIdentificacionFormat('17100340651'), false);
  assert.equal(isValidIdentificacionFormat(''), false);
});

test('matchesReferenceDocument valida formato completo, secuencial y sin ceros', () => {
  const candidates = ['001-901-000000259', '1234567890'];

  assert.equal(matchesReferenceDocument('001-901-000000259', candidates), true);
  assert.equal(matchesReferenceDocument('000000259', candidates), true);
  assert.equal(matchesReferenceDocument('259', candidates), true);
  assert.equal(matchesReferenceDocument('1234567890', candidates), true);

  assert.equal(matchesReferenceDocument('25', candidates), false); // < 3 chars
  assert.equal(matchesReferenceDocument('260', candidates), false);
  assert.equal(matchesReferenceDocument('', candidates), false);
});
