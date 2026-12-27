# Zychid : socle commun et Nuzlol

Statut : validé le 24 décembre 2026, mis à jour le 27. Les deux sites sont construits, pas encore en ligne. Elorace est décrit en fin de document.

## But

Jouer à LoL avec les règles d'un Nuzlocke, entre amis d'abord, puis en public. Un socle commun (comptes, liaison Riot, accès à l'API Riot) sert Nuzlol, puis Elorace, puis d'éventuels autres sites.

Hors périmètre : Soul Link, mono-rôle, hardcore, Valorant, argent, mobile natif.

À éviter : un run dont le résultat dépend d'une saisie du joueur. Tout vient des parties lues chez Riot.

## Décisions

- Amis d'abord, ouverture publique préparée. Ordre : socle, Nuzlol, Elorace.
- Adresses : `nuzlol.qwetle.fr` et `elorace.qwetle.fr`, le domaine pourra changer.
- Français et anglais.
- Plusieurs comptes Riot par joueur, un ou plusieurs choisis par défi.
- Lecture par lien sans connexion, sauf défi privé.
- Règles de Nuzlol : voir plus bas.

## Contraintes Riot

- La connexion Riot (RSO) exige une application déjà approuvée en production, donc un site presque fini, un domaine vérifié, des CGU et une politique de confidentialité.
- Une clé personnelle convient à un petit groupe, pas à un site public, même en bêta. Limites : 20 requêtes par seconde et 100 par 2 minutes, par région.
- Une application par produit et par jeu. Nuzlol et Elorace auront chacun leur clé. Un seul client RSO pour l'ensemble.
- Riot demande que les produits ne réduisent pas la diversité des champions joués. Question à poser à Riot avant la demande de production.
- Mention obligatoire de non-affiliation à Riot sur chaque site.

Sources : https://developer.riotgames.com/docs/portal, https://developer.riotgames.com/docs/faqs, https://developer.riotgames.com/docs/lol, https://developer.riotgames.com/policies/general

Conséquence : tant que Riot n'a pas approuvé, le site reste réservé aux amis. L'inscription se fait par code d'invitation. Un run non privé se lit par son lien, sans connexion. Aucune liste publique, et les moteurs de recherche sont exclus. Un réglage ouvre l'inscription et les listes le jour de l'approbation.

## Approches

1. **Un back, une base, un front par site (retenue).** Même organisation qu'Etepea. Un compte unique, l'API Riot écrite une fois. Limite : une panne du back touche les deux sites.
2. Un back par site. Isolation complète, mais comptes, liaison Riot et déploiement en double.
3. Un seul front qui change selon le sous-domaine. Moins de fichiers, mais les écrans de tous les jeux mêlés dans une seule application.

## Organisation

| Dossier | Contenu |
| --- | --- |
| `back/` | API Fastify, Prisma, PostgreSQL, en couches comme `back/` d'Etepea |
| `riot/` | Client de l'API Riot : clé par produit, limites de débit, types, régions |
| `nuzlol/` | React et Vite |
| `elorace/` | React et Vite |
| `ui/` | Composants et jetons communs, un seul design pour tous les sites |
| `deploy/` | Docker Compose et Dokploy |

Outils repris d'Etepea : Biome, Zod, TanStack Router et Query, Tailwind, Jest et Vitest.

Chaque site appelle son API sur sa propre adresse (`/api`). La session est un cookie `httpOnly` propre à chaque sous-domaine, jamais posé sur `qwetle.fr` entier, qui héberge d'autres projets. On se connecte donc une fois par site, avec le même compte.

## Comptes

- Connexion par Discord ou Google. Pas de mot de passe. Un même joueur peut relier les deux.
- Les deux connexions ne sont jamais rapprochées toutes seules : on ajoute la seconde depuis son compte.
- Session gardée en base, 30 jours, annulée à la déconnexion.
- Liaison Riot obligatoire avant de créer ou rejoindre un run.
- Avant RSO : le joueur saisit son Riot ID et sa région, le site lui impose une icône de profil de base, puis la vérifie par l'API. Délai de 15 minutes, et un compte Riot n'appartient qu'à un seul joueur.
- Après RSO : « Continuer avec Riot » connecte et lie en une étape. Les comptes vérifiés par icône restent valides.
- Les identifiants de joueur (PUUID) sont chiffrés par clé d'API. Ils sont donc stockés par compte et par produit. À confirmer avec les deux vraies clés.

## Règles de Nuzlol

Le joueur crée un run : nom, comptes Riot, files comptées (SoloQ, Flex, normale draft, une ou plusieurs), capture sur les kills ou sur les assistances, public ou privé. Les parties commencées après la création comptent, dans l'ordre de leur fin.

1. **Départ** : cinq champions différents tirés au hasard parmi tous. On suppose que le joueur les possède tous.
2. **Roulette** : une partie sur trois en moyenne en cache une. Rien ne l'annonce, l'API non plus : on le découvre à la fin de la partie. En cas de victoire, le gagnant est tiré au hasard parmi les champions que le joueur a tués, ou aidé à tuer selon l'option du run. Les champions déjà vivants, morts ou partis sont exclus. S'il n'en reste aucun, la roulette est vide. Le serveur tire le gagnant tout de suite et le garde caché jusqu'à ce que le joueur lance la roulette.
3. **Équipe et stockage** : l'équipe compte cinq champions au plus, les suivants vont au stockage. Leurs jauges y sont en pause et ils ne peuvent pas être joués. Le joueur échange librement ; un échange fait pendant une partie compte pour la suivante.
4. **Défaite** : le champion joué meurt définitivement.
5. **Remake** : ignoré.
6. **Champion hors de l'équipe, ou verrouillé** : une défaite tue un champion vivant au hasard, stockage compris, une victoire ne rapporte rien.
7. **Fin** : plus aucun champion vivant, ni dans l'équipe ni au stockage. Le but est d'aller le plus loin possible.
8. **Énergie et loyauté** : voir ci-dessous.

### Jauges

- **Énergie** : 5 points. Chaque partie jouée avec le champion en retire 1. Elle revient à 5 dès qu'on joue un autre champion. À 0, le champion est verrouillé pendant 2 parties, puis revient à 5. Une défaite le tuant de toute façon, le verrou arrive après 5 victoires d'affilée avec lui.
- **Loyauté** : 10 points. Une partie jouée avec le champion la remet à 10. Chaque partie jouée avec un autre lui retire 1 point. À 0, il part définitivement.
- **Dernier vivant** : il ne perd pas d'énergie, et un verrou en cours est levé.
- **Champion verrouillé joué quand même** : ses jauges ne bougent pas, et la règle 6 s'applique.
- **Champion capturé** : il arrive avec 10 de loyauté et 5 d'énergie.
- **Ordre dans une partie** : jauges et départs, puis résultat (mort ou roulette), puis fin du run.

### Durée attendue

À 50 % de victoires, la simulation donne une durée médiane de 12 parties. C'est nettement moins qu'avec une capture possible à chaque victoire (18 à 37 parties). Le réglage est `ROULETTE_ODDS`, dans `back/src/main/domain/nuzlol/engine.ts`.

### Classement entre amis

Un groupe réunit plusieurs runs par lien d'invitation. Ordre : nombre de victoires, puis nombre de captures. Ce n'est pas une mesure de niveau, Riot interdisant les classements concurrents du sien.

## Fonctionnement

- Le back interroge Riot toutes les 5 minutes pour les runs en cours. Un bouton « Actualiser » force la lecture, une fois par minute au plus.
- Pour chaque partie nouvelle : lecture du détail (résultat, champion, remake) puis de la chronologie (qui a tué qui).
- Une partie n'est appliquée qu'une fois par run. Le tirage est fait une seule fois et enregistré.
- Le moteur de règles est une fonction pure : état, partie et hasard en entrée, nouvel état et événements en sortie. C'est la partie la plus testée.
- Si Riot ne répond pas, le run reste en l'état et la lecture reprend au passage suivant. L'écran affiche l'heure de la dernière lecture.
- Un changement de règle ne modifie jamais un run en cours : chaque run garde la version de ses règles.

## Écrans de Nuzlol

Accueil et règles, connexion, comptes Riot, mes runs, création d'un run, page d'un run (équipe avec jauges, stats, stockage, cimetière, historique des parties), roulette, groupes et classement, CGU, confidentialité, mentions légales.

```
Run « Objectif cent »   12 victoires   2 captures   4 vivants
[Ahri  loyauté 10  énergie 2/5] [Garen  loyauté 4] [Lux  verrouillée, 2 parties]
Cimetière : Jinx (partie 7), Thresh (partie 9), Teemo (parti, partie 12)
Partie 14  Victoire avec Ahri, sans capture
```

## Tests

- Moteur : chaque règle, plus les cas limites (dernier champion verrouillé, tirage vide, remake, champion hors équipe, partie déjà appliquée).
- API : connexion, liaison Riot, droits sur un run privé.
- Un vrai échange avec l'API Riot sur une partie connue, avant d'écrire les écrans, pour confirmer les champs de remake et de kill.

## Étapes

Les étapes 1 à 4 sont faites, ainsi qu'Elorace.

1. Socle : dépôt, back, base, connexion Discord et Google, invitation.
2. `riot/` et liaison du compte par icône.
3. Moteur de règles, puis lecture des parties.
4. Écrans de Nuzlol, français et anglais.
5. Déploiement sur `nuzlol.qwetle.fr` pour les amis.
6. Demande de production et RSO, puis ouverture publique.

À fournir : une clé personnelle Riot pour Nuzlol, une application Discord et un client Google. L'étape 1 peut commencer sans.

## Elorace

**Repris** : nom, dates, nombre maximal de parties, lien public, favoris, historique de rang.

**Retiré** : e-mail et mot de passe, saisie libre du nom d'invocateur, ajout des joueurs par l'organisateur, mise à jour forcée ouverte à tous. Dans l'ancien code, n'importe qui pouvait aussi supprimer un défi sans être connecté.

**Ajouté** :
- Invitation et compte lié. Chaque compte engagé a sa propre ligne, son rang et ses stats. Le pseudo du joueur relie ses lignes, le Riot ID les distingue.
- Rang de départ enregistré à l'inscription, nécessaire au classement par progression.
- Relevé du rang après chaque partie, au lieu d'une fois par jour.
- Parties comptées à partir du début du défi, avec arrêt au nombre maximal, compté séparément pour chaque compte (à confirmer). Un joueur qui rejoint en route compte à partir de son inscription.
- Règle d'égalité : le meilleur taux de victoire, puis la même place.
- Classement figé à la fin, plus haut rang atteint, séries et champions les plus joués.
- Fuseau horaire affiché pour les dates.
- Stats du groupe et face-à-face entre deux joueurs.
- Retirer un joueur change le lien d'invitation. Si l'organisateur supprime son compte, le défi passe à un autre joueur.

**TFT** : le jeu se choisit à la création et ne change plus après le début. Même classement par rang final ou par progression. À égalité, la meilleure place moyenne passe devant.

**Équipes** : de 2 à 8 par défi, 50 joueurs au plus en tout.
- Chacun choisit son équipe en rejoignant, avec un seul compte Riot. L'organisateur peut déplacer les joueurs ou équilibrer jusqu'au début.
- Progression : les LP de tous les joueurs s'additionnent.
- Rang final : moyenne des rangs. Un joueur y entre après 5 parties du défi.
- À égalité : taux de victoire de l'équipe sur LoL, place moyenne sur TFT.

**Twitch** : un joueur relie sa chaîne depuis son compte. Ses lives sur le jeu du défi s'affichent pendant le défi, relus chaque minute. Twitch ne sert pas à se connecter, et aucun accès au compte n'est gardé.

**Plus tard** : Valorant. Pas d'argent.

Les soucis connus et les idées pour la suite sont dans `docs/soucis-et-ameliorations.md`.
