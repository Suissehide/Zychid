# Zychid

Des défis autour des jeux Riot, un site par défi et un socle commun.

- **Nuzlol** (`nuzlol.qwetle.fr`) : les règles d'un Nuzlocke sur League of Legends.
- **Elorace** (`elorace.qwetle.fr`) : un SoloQ Challenge. À venir.

| Dossier | Contenu |
| --- | --- |
| `back/` | API Fastify, Prisma et PostgreSQL. Comptes, sessions, règles de Nuzlol |
| `deploy/` | Base de données locale |
| `docs/` | Conception, descriptif des pages, soucis et améliorations |

À venir : `riot/` (API Riot commune), `ui/` (composants communs), `nuzlol/` et `elorace/`.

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

L'API répond sur http://localhost:3020/health.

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
| En ligne | `https://nuzlol.qwetle.fr/api/auth/discord/callback` | `https://nuzlol.qwetle.fr/api/auth/google/callback` |

## Vérifier

```shell
cd back
npm run lint
npm run check
npm test
```

Les tests vident la base `zychid_test`, jamais celle de développement.
