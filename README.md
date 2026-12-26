# Zychid

Des défis autour des jeux Riot, un site par défi et un socle commun.

- **Nuzlol** (`nuzlol.qwetle.fr`) : les règles d'un Nuzlocke sur League of Legends.
- **Elorace** (`elorace.qwetle.fr`) : un SoloQ Challenge entre amis, sur League of Legends.

| Dossier | Contenu |
| --- | --- |
| `back/` | API Fastify, Prisma et PostgreSQL. Comptes, sessions, règles de Nuzlol et d'Elorace |
| `riot/` | API Riot commune : comptes, rangs, parties, liste des champions |
| `ui/` | Couleurs, polices et composants communs à tous les sites |
| `nuzlol/` | Site Nuzlol, en React |
| `elorace/` | Site Elorace, en React |
| `e2e/` | Parcours des deux sites, dans un vrai navigateur |
| `deploy/` | Base de données locale |
| `docs/` | Conception, descriptif des pages, soucis et améliorations |

## Lancer en local

Il faut Node 24 ou plus et Docker.

```shell
docker compose -f deploy/compose.dev.yaml up -d --wait
cd back
cp .env.example .env
npm install
npm run db:generate
npm run db:deploy
npm run dev
```

L'API répond sur http://localhost:3020/health. Dans un second terminal, le site voulu, `nuzlol` ou `elorace` :

```shell
cd nuzlol
npm install
npm run dev
```

Nuzlol s'ouvre sur http://localhost:4390, Elorace sur http://localhost:4391.

Pour lier un compte et lire les parties, colle une clé du [portail Riot](https://developer.riotgames.com/) sur la ligne `RIOT_KEY_NUZLOL=` de `back/.env`, puis relance l'API. Elorace a sa propre ligne, `RIOT_KEY_ELORACE=` : Riot demande une clé par site en ligne. En local, une seule des deux suffit aux deux sites.

### Données de démonstration

Avec `DEV_LOGIN=true` dans `back/.env`, `npm run demo` crée des joueurs, un groupe, des runs et des défis. Le bouton « Compte de démonstration » de la page de connexion ouvre ensuite celui de Léo. Relancer la commande remet tout à zéro. Ces défis ne sont jamais relus chez Riot : leurs comptes n'existent pas.

Créer un code d'invitation pour 5 personnes, valable 30 jours :

```shell
npm run invite -- 5 30
```

## Connexion Discord et Google

Les identifiants se placent dans `back/.env`, jamais dans le dépôt. Un fournisseur sans identifiants est masqué.

Adresses de retour à déclarer chez chaque fournisseur, une par site :

| | Discord | Google |
| --- | --- | --- |
| Local | `http://localhost:4390/api/auth/discord/callback` | `http://localhost:4390/api/auth/google/callback` |
| Local, Elorace | `http://localhost:4391/api/auth/discord/callback` | `http://localhost:4391/api/auth/google/callback` |
| En ligne | `https://nuzlol.qwetle.fr/api/auth/discord/callback` | `https://nuzlol.qwetle.fr/api/auth/google/callback` |
| En ligne, Elorace | `https://elorace.qwetle.fr/api/auth/discord/callback` | `https://elorace.qwetle.fr/api/auth/google/callback` |

## Vérifier

```shell
cd back
npm run lint
npm run check
npm test

cd ../nuzlol
npm run lint
npm run check
npm test
npm run build
```

Mêmes commandes dans `elorace/`. Les tests vident la base `zychid_test`, jamais celle de développement.

### Les parcours

```shell
cd e2e
npm install
npx playwright install chromium   # la première fois
npm test
```

Playwright construit les deux sites, lance l'API et joue les parcours sur ordinateur et sur téléphone : connexion, compte Riot, run, roulette, groupe, défi, invitation, classement. Il faut PostgreSQL et les dépendances de `back/`, `nuzlol/` et `elorace/`, rien d'autre : ni clé, ni Internet.

- Riot, Discord et Google sont simulés par `back/src/test/browser/server.ts`. Les vrais ne sont jamais appelés.
- La base `zychid_e2e_test` est créée au premier lancement et vidée à chaque fois.
- Un seul site : `npm test -- --project=nuzlol`. Un seul parcours : `npm test -- -g "roulette"`.
- `npm run ui` montre chaque étape. Après un échec, `npx playwright show-report report` ouvre les captures.
