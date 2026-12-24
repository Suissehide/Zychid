# Moteur de règles de Nuzlol

**But :** appliquer une partie à un run et obtenir le nouvel état et ce qui s'est passé.
**Conception :** `docs/superpowers/specs/2026-12-24-socle-et-nuzlol-design.md`
**Architecture :** fonctions pures, sans base ni réseau, hasard fourni par l'appelant. Outils et versions d'Etepea (Jest, SWC, Biome, TypeScript).

## Constantes

Départ 5 champions, loyauté 10, énergie 5, verrou 2 parties.

## Interface

`back/src/main/domain/nuzlol/engine.ts`

- `startRun(championIds: number[], rng: Rng): RunState`
- `applyGame(state: RunState, game: Game, captureOn: 'kills' | 'assists', rng: Rng): { state: RunState; events: RunEvent[] }`
- `RunEvent` : `captured`, `died`, `left`, `locked`, `over`
- `Rng = () => number`, dans [0, 1[

L'appelant garantit qu'une partie n'est appliquée qu'une fois et dans l'ordre de fin.

## Cas à couvrir

- [x] Tirage de 5 champions différents ; refus s'il y en a moins de 5
- [x] Victoire : capture sur les kills ou sur les assistances selon l'option
- [x] Tirage vide, champions vivants, morts et partis exclus
- [x] Défaite, remake, fin du run, partie après la fin
- [x] Loyauté : baisse, retour à 10, départ à 0
- [x] Énergie : baisse, retour à 5, verrou de 2 parties
- [x] Dernier vivant : énergie suspendue, verrou levé
- [x] Champion hors équipe ou verrouillé
- [x] L'état reçu n'est jamais modifié

## Plans suivants

1. Socle : back, base, connexion Discord et Google, invitation.
2. `riot/`, liaison par icône, lecture des parties (demande la clé personnelle).
3. Écrans, d'après les maquettes.
