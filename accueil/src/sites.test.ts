import assert from 'node:assert/strict'
import { test } from 'node:test'

import { siteUrl } from './sites.ts'

test('un site se trouve à côté de l’accueil', () => {
  for (const [from, nuzlol, elorace] of [
    [
      'https://zychid.qwetle.fr/mentions?a=1',
      'https://nuzlol.qwetle.fr/',
      'https://elorace.qwetle.fr/',
    ],
    [
      'https://exemple.fr/',
      'https://nuzlol.exemple.fr/',
      'https://elorace.exemple.fr/',
    ],
    [
      'https://zychid.localhost/',
      'https://nuzlol.localhost/',
      'https://elorace.localhost/',
    ],
    [
      'http://localhost:4389/',
      'http://localhost:4390/',
      'http://localhost:4391/',
    ],
  ] as const) {
    assert.equal(siteUrl('nuzlol', from), nuzlol)
    assert.equal(siteUrl('elorace', from), elorace)
  }
})
