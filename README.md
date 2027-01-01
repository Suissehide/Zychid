# Zychid

Des défis entre amis autour des jeux Riot. Un site par défi, sur un socle commun : mêmes comptes, même design, même lecture des parties. Personne ne saisit de résultat, tout vient des parties lues chez Riot.

| Site | Le défi | Adresse prévue |
| --- | --- | --- |
| **Accueil** | Aucun : présente les sites et mène à chacun | `zychid.qwetle.fr` |
| **Nuzlol** | Un Nuzlocke sur League of Legends : tu perds, ton champion meurt | `nuzlol.qwetle.fr` |
| **Elorace** | Une course au classement sur League of Legends | `elorace.qwetle.fr` |

Les deux sites sont prêts mais pas encore en ligne. Ils existent en français et en anglais.

**Sommaire** : [Nuzlol](#nuzlol) · [Elorace](#elorace) · [Lancer en local](#lancer-en-local) · [Réglages](#réglages) · [Tester](#tester) · [Déployer](#déployer-avec-dokploy) · [Organisation](#organisation)

## Nuzlol

![La route d'un run : une étape par partie, avec le champion joué et le résultat](docs/images/nuzlol.jpg)

- **Départ** : cinq champions tirés au hasard, et on ne joue qu'avec eux.
- **Mort** : une défaite tue le champion joué.
- **Roulette** : certaines parties en cachent une, sans prévenir. En cas de victoire, elle fait gagner un des champions tués pendant la partie.
- **Loyauté** : un champion trop longtemps délaissé quitte l'équipe.
- **Énergie** : un champion joué trop souvent d'affilée doit se reposer.
- **Fin** : plus personne en vie. Le score est le nombre de victoires, puis de captures.
- **Messages Discord** : les morts, la fin du run et, au choix, les captures, dans un salon relié par le joueur.

Les règles complètes sont sur la page « Règles » du site.

## Elorace

![Le classement d'un défi : rang, progression, bilan et champions les plus joués](docs/images/elorace.jpg)

- **Profil** : chaque compte Riot a ses stats de LoL et de TFT, avec sa courbe, ses champions et ses parties.
- **Inscription** : l'organisateur fixe les dates et envoie un lien, chacun vient avec son compte Riot.
- **Invitations** : par lien, ou par pseudo si le joueur a déjà un compte. Il accepte et choisit son compte Riot, ou refuse.
- **Pendant que t'étais pas là** : l'accueil montre les invitations, puis les dépassements, les nouveaux premiers et les réponses depuis la dernière visite.
- **Messages Discord** : début, veille de la fin, nouveau premier et résultat, dans le salon relié par l'organisateur.
- **Victoire** : au meilleur rang final, ou à la plus grande progression. L'organisateur choisit à la création.
- **Équité** : un nombre maximum de parties par compte. En cas d'égalité, le taux de victoires tranche.
- **Suivi** : classement, courbes et statistiques, mis à jour au fil des parties.

## Lancer en local

Il faut [Node](https://nodejs.org/) 24 ou plus et Docker. Chaque bloc part de la racine du dépôt.

**1. La base et l'API**

```shell
docker compose -f deploy/compose.dev.yaml up -d --wait
cd back
cp .env.example .env
npm install
npm run db:generate
npm run db:deploy
npm run dev
```

http://localhost:3020/health répond `{"status":"ok"}`.

**2. Un site**, dans un autre terminal. Pour Elorace, remplace `nuzlol` par `elorace` ; pour l'accueil commun, par `accueil`.

```shell
cd nuzlol
npm install
npm run dev
```

Nuzlol s'ouvre sur http://localhost:4390, Elorace sur http://localhost:4391, l'accueil sur http://localhost:4389. L'accueil n'a besoin ni de la base ni de l'API.

**3. Se connecter.** Le plus simple est le compte de démonstration, sans aucun identifiant. Mets `DEV_LOGIN=true` dans `back/.env`, relance l'API, puis :

```shell
cd back
npm run demo
```

La commande crée des joueurs aux pseudos inventés, des groupes, des runs et des défis dans tous leurs états, puis affiche des liens d'invitation à essayer. Le bouton « Compte de démonstration » apparaît sur la page de connexion. La relancer remet la démonstration à zéro.

### Adresses en .localhost

Facultatif. Avec [Caddy](https://caddyserver.com/), les sites s'ouvrent aussi sur https://zychid.localhost, https://nuzlol.localhost et https://elorace.localhost. À faire une fois, sur un Mac avec Homebrew :

```shell
brew install caddy
echo "import $PWD/deploy/local/Caddyfile" >> /opt/homebrew/etc/Caddyfile
brew services start caddy
```

Si Caddy tournait déjà, recharge-le avec `caddy reload --config /opt/homebrew/etc/Caddyfile`. Si le navigateur refuse le certificat, `caddy trust` l'installe sur le poste.

## Réglages

En local, ils sont dans `back/.env`, qui n'entre jamais dans le dépôt. [`back/.env.example`](back/.env.example) les décrit tous. Relance l'API après un changement.

### Clés Riot

Sans clé, on ne peut ni lier un compte Riot ni lire les parties. Une clé s'obtient sur le [portail Riot](https://developer.riotgames.com/) ; celle de développement expire chaque jour.

| Variable | Site |
| --- | --- |
| `RIOT_KEY_NUZLOL` | Nuzlol |
| `RIOT_KEY_ELORACE` | Elorace |
| `RIOT_KEY_TFT` | Elorace pour TFT, facultative : sans elle, la clé d'Elorace sert aussi |

Le serveur relit les parties des runs et des défis toutes les 5 minutes, et tous les comptes liés toutes les 20 minutes pour les profils d'Elorace : Riot ne donne pas les anciens rangs, la courbe part du premier relevé. La première lecture d'un compte prend 1,5 seconde par partie de la saison. Le début de chaque saison est écrit dans `riot/src/seasons.ts`, à compléter une fois par an.

Le bouton « Actualiser » relit tout de suite, puis attend 2 minutes avant de resservir ; ce délai est gardé en base (`back/src/main/domain/riot/cooldown.ts`).

En ligne, Riot demande une clé par site. En local, une seule des deux suffit aux deux sites.

### Connexion Discord et Google

Crée une application chez [Discord](https://discord.com/developers/applications) ou [Google](https://console.cloud.google.com/apis/credentials), puis remplis `DISCORD_CLIENT_ID` et `DISCORD_CLIENT_SECRET`, ou `GOOGLE_CLIENT_ID` et `GOOGLE_CLIENT_SECRET`. Un fournisseur sans identifiants est masqué.

Déclare chez le fournisseur une adresse de retour par site : l'adresse du site, suivie de `/api/auth/discord/callback` ou de `/api/auth/google/callback`.

| | Nuzlol | Elorace |
| --- | --- | --- |
| Local | `http://localhost:4390` | `http://localhost:4391` |
| Local avec Caddy, Discord seulement | `https://nuzlol.localhost` | `https://elorace.localhost` |
| En ligne | `https://nuzlol.qwetle.fr` | `https://elorace.qwetle.fr` |

Google semble refuser les adresses en `.localhost` : pour cette connexion, passe par `localhost:4390` ou `localhost:4391`.

### Lives Twitch sur Elorace

Facultatif : sans identifiants, « Relier ma chaîne » est masqué. Crée une application dans la [console Twitch](https://dev.twitch.tv/console), avec pour adresse de retour celle d'Elorace suivie de `/api/twitch/callback` (en local, `https://elorace.localhost/api/twitch/callback`), puis remplis `TWITCH_CLIENT_ID` et `TWITCH_CLIENT_SECRET`. Le serveur relit les lives toutes les minutes. En développement, sans identifiants, il en invente pour les joueurs de `npm run demo`.

### Messages Discord

Rien à régler. L'organisateur d'un défi, ou le joueur d'un run, colle le lien d'un webhook de son salon depuis le site. Le serveur envoie les messages toutes les minutes, sauf entre minuit et 9 h à l'heure du salon. Ce lien est un secret : l'API ne le renvoie jamais, pas même à celui qui l'a collé, et il n'apparaît dans aucun journal. En développement, les salons de `npm run demo` sont faux, mais un vrai lien envoie de vrais messages.

### Connexion par e-mail

Elle marche sans réglage : un e-mail et un mot de passe de 10 caractères ou plus. L'adresse n'est pas vérifiée à l'inscription.

Pour proposer « Mot de passe oublié ? », il faut un serveur d'envoi. Sans lui, le lien est masqué et un joueur qui oublie son mot de passe ne peut revenir qu'avec Discord ou Google, s'il les a reliés.

| Variable | Exemple |
| --- | --- |
| `SMTP_URL` | `smtps://identifiant:motdepasse@smtp.exemple.fr:465` |
| `MAIL_FROM` | `Zychid <ne-pas-repondre@exemple.fr>` |

Dans `SMTP_URL`, un caractère spécial de l'identifiant ou du mot de passe s'écrit codé : `@` devient `%40`.

### Codes d'invitation

L'inscription demande un code, sauf avec `OPEN_SIGNUP=true`. Pour en créer un, ici pour 5 personnes et 30 jours :

```shell
cd back
npm run invite -- 5 30
```

## Tester

Dans `back/`, `nuzlol/`, `elorace/` ou `accueil/` :

```shell
npm run lint
npm run check
npm test
```

Pour les sites, `npm run build` vérifie aussi la version de production. Les tests de l'API ont besoin de la base locale : ils vident `zychid_test`, jamais celle de développement.

### Dans un vrai navigateur

```shell
cd e2e
npm install
npx playwright install chromium
npm test
```

Playwright construit les sites, lance l'API et joue les parcours complets, sur ordinateur et en taille téléphone. Il faut la base locale et les dépendances de `back/`, `nuzlol/`, `elorace/` et `accueil/`, mais aucune clé : Riot, Discord, Google et Twitch sont simulés. La base `zychid_e2e_test` est créée au premier lancement et vidée à chaque fois.

| Commande | Effet |
| --- | --- |
| `npm test -- --project=nuzlol` | Un seul site, sur ordinateur |
| `npm test -- -g "roulette"` | Un seul parcours |
| `npm run ui` | Montre chaque étape |
| `npx playwright show-report report` | Ouvre les captures après un échec |

## Déployer avec Dokploy

1. Crée un service « Compose » sur ce dépôt, avec le chemin `./deploy/dokploy/docker-compose.dokploy.yml`.
2. Dans « Environment », colle [`deploy/.env.example`](deploy/.env.example) rempli. `POSTGRES_PASSWORD` est obligatoire. Il faut aussi une clé Riot par site. Discord, Google et l'envoi d'e-mails sont facultatifs.
3. Dans « Domains », ajoute les domaines en HTTPS :

   | Domaine | Service | Port |
   | --- | --- | --- |
   | `zychid.qwetle.fr` | `zychid-accueil` | 80 |
   | `nuzlol.qwetle.fr` | `nuzlol` | 80 |
   | `elorace.qwetle.fr` | `elorace` | 80 |

4. Déploie. La base se met à jour toute seule à chaque démarrage de l'API.

Pour créer un code d'invitation, dans le terminal du service `zychid-api` :

```shell
npx tsx scripts/create-invite.ts 5 30
```

**Aperçu des liens** : Discord, WhatsApp et les autres n'exécutent pas le site. Caddy reconnaît leurs robots (`deploy/web/Caddyfile`) et les envoie à l'API, qui écrit le titre, le texte et l'image du défi, du run ou du groupe (`back/src/main/domain/previews.ts`). Une page privée montre l'aperçu général du site. Un service absent de la liste aussi. Pour l'essayer en ligne : `curl -A Discordbot https://elorace.qwetle.fr/defis/<identifiant>`. Discord garde un aperçu un moment : une modification n'apparaît pas tout de suite sous un lien déjà posté.

**Sauvegardes** : la base est copiée chaque nuit dans le volume `postgres-backups`, sur le même serveur. Prévois une copie ailleurs.

Pour vérifier que les images se construisent, sur ton poste :

```shell
cp deploy/.env.example deploy/.env
# remplis POSTGRES_PASSWORD dans deploy/.env, puis :
docker compose --env-file deploy/.env -f deploy/dokploy/docker-compose.dokploy.yml build
```

## Organisation

Une seule API et une seule base servent les deux sites. Chaque site l'appelle sur sa propre adresse, sous `/api`, et garde sa propre session.

| Dossier | Contenu |
| --- | --- |
| [`back/`](back) | API : comptes, sessions, règles de Nuzlol et d'Elorace. Fastify, Prisma, PostgreSQL |
| [`riot/`](riot) | Lecture de l'API Riot : comptes, rangs, parties, champions |
| [`ui/`](ui) | Couleurs, polices et composants communs |
| [`nuzlol/`](nuzlol), [`elorace/`](elorace) | Les deux sites. React, TanStack, Tailwind, Vite |
| [`accueil/`](accueil) | L'accueil commun, sans API. Un nouveau site s'ajoute dans `src/sites.ts`, puis `npm run check` liste ce qui manque |
| [`e2e/`](e2e) | Parcours des deux sites dans un vrai navigateur. Playwright |
| [`deploy/`](deploy) | Base et adresses locales, images Docker, Dokploy |
| [`docs/`](docs) | Conception et suivi |

Pour aller plus loin :

- [Conception du socle et de Nuzlol](docs/superpowers/specs/2026-12-24-socle-et-nuzlol-design.md)
- [Descriptif des pages](docs/design/descriptif-des-pages.md)
- [Soucis actuels et améliorations futures](docs/soucis-et-ameliorations.md)

## Riot Games

Zychid n'est pas approuvé par Riot Games et ne reflète pas ses opinions. Riot Games et League of Legends sont des marques de Riot Games, Inc., à qui appartiennent aussi les images des champions.
