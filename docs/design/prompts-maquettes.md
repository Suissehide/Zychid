# Prompts des maquettes

## Mode d'emploi

Un seul design pour tous les sites : mêmes couleurs, mêmes polices, mêmes composants. Seuls le nom, les textes et les écrans changent. Une seule conversation suffit donc dans ton outil de maquette.

1. Colle **D1**. Tu reçois quatre directions sur les mêmes écrans d'essai.
2. Choisis avec **D2** : une direction, ou un mélange. Recommence jusqu'à ce qu'elle te plaise.
3. Colle **D3** pour figer la direction en planche de style.
4. Colle les **composants**, K1 à K6, un lot à la fois.
5. Colle les **pages** : N4 et E4 d'abord, puis le reste.

Ne lance pas les composants ni les pages avant D3 : tout serait à refaire.

---

# Départ

## D1. Quatre directions à comparer

```text
Tu vas m'aider à maquetter une famille de sites autour des jeux Riot. Tous partagent exactement le même design : mêmes couleurs, polices et composants. Seuls le nom, les textes et les écrans changent. D'autres sites pourront s'ajouter. Réponds par des maquettes, pas par du code de production.

Cette fois, propose seulement des directions visuelles. Ne maquette aucune page complète et attends mon choix.

SITE 1 : NUZLOL
Jouer à League of Legends avec les règles d'un Nuzlocke.
- Un « run » commence avec 5 champions tirés au hasard.
- Une victoire capture un champion ennemi que le joueur a tué dans la partie, ou aidé à tuer, selon l'option du run. Il rejoint l'équipe.
- Une défaite tue définitivement le champion joué.
- Loyauté, de 10 à 0 : baisse de 1 quand on joue quelqu'un d'autre, revient à 10 quand on joue le champion. À 0, il quitte l'équipe pour toujours.
- Énergie, de 5 à 0 : baisse de 1 à chaque partie jouée avec le champion, revient à 5 quand on en joue un autre. À 0, il est verrouillé pendant 2 parties.
- Le run se termine quand il ne reste aucun champion vivant. Le but est d'aller le plus loin possible.
Question du joueur : qui est vivant, qui est en danger, qui jouer ensuite ?

SITE 2 : ELORACE
Un SoloQ Challenge : des amis s'affrontent pendant une période fixée pour monter le plus haut en classé.
- Un organisateur crée un défi : nom, dates, nombre maximal de parties, classement par rang final ou par progression.
- Chacun rejoint par un lien d'invitation avec son compte Riot vérifié. À la fin, le classement est figé.
Question du joueur : qui est devant, qui remonte, où suis-je ?

Sur les deux sites, les parties sont lues automatiquement. Le joueur ne saisit jamais un résultat.

LE PUBLIC
Des amis qui consultent le site entre deux parties, souvent sur téléphone.

RÈGLES, quelle que soit la direction
- Thème sombre uniquement.
- La couleur ne porte jamais seule une information : toujours une icône ou un mot avec. Victoire, défaite, alerte et succès doivent se distinguer entre eux et de la couleur principale.
- Formats : mobile 390 px et bureau 1440 px. Le mobile est une vraie mise en page, pas une version réduite.
- Contraste AA. Zones tactiles d'au moins 44 px. Focus clavier visible.
- Textes en français, courts et précis. Un libellé peut s'allonger d'un tiers en anglais.
- Polices gratuites, avec les accents français. Chiffres à chasse fixe dans les tableaux et les compteurs.
- Pas de logo de Riot ou de League of Legends, ni le style bleu et or du jeu. Écussons de rang simples et originaux.
- Portraits de champions : carrés. Sans image disponible, un carré uni avec les initiales, jamais un visage inventé.
- Pied de page : « [Nom du site] n'est pas approuvé par Riot Games », CGU, confidentialité, langue.
- Pas de dégradé décoratif, pas d'effet de verre, pas de grille de cartes identiques quand une liste suffit.

DONNÉES D'EXEMPLE, à réutiliser partout
Nuzlol, run « Objectif cent » de Zelkyn : en cours, 14 parties, 12 victoires, 2 captures, 4 vivants.
- Ahri : loyauté 10, énergie 2
- Garen : loyauté 4, énergie 5
- Lux : loyauté 8, verrouillée encore 2 parties
- Yasuo : loyauté 2, énergie 5
- Morts : Jinx (partie 7), Thresh (partie 9). Parti : Teemo (partie 12).
- Dernière partie : victoire avec Ahri, sans capture.
Elorace, défi « Course de janvier » : du 4 au 31 janvier, 100 parties au plus, 8 joueurs, classement par rang final, en cours.
1. Nyxelle : Or I, 64 LP, +412 LP, 31 victoires, 22 défaites, 53 parties, série de 4 victoires
2. Zelkyn (moi) : Or II, 80 LP, +355 LP, 40 victoires, 35 défaites, 75 parties, gagne 1 place
3. Torvak : Or II, 21 LP, +290 LP, 28 victoires, 24 défaites, 52 parties, perd 1 place
4. Kaelvyr : Argent I, 75 LP, +240 LP, 50 victoires, 50 défaites, 100 parties, maximum atteint
5 à 8 : Soraline (Argent II), Pikalune (Argent IV), Oxalys (Bronze I), Brumeval (non classé, 3 parties)

À LIVRER MAINTENANT
Quatre directions vraiment différentes, par leur mise en page, leur typographie et leur densité, et pas seulement par leurs couleurs. Au moins une très sobre et au moins une très marquée. Chacune doit convenir aux deux sites, et à un troisième qu'on ne connaît pas encore.

Pour chaque direction, montre exactement les mêmes éléments, pour que je puisse comparer :
1. son nom et son idée en une phrase
2. ses couleurs et ses polices
3. sur mobile, le haut de la page du run « Objectif cent » : en-tête du site, chiffres clés et les 4 champions vivants avec leurs deux jauges
4. sur bureau, le classement de « Course de janvier », 4 premières lignes, avec la mienne mise en avant
5. un bouton principal, un bouton secondaire, un champ, une étiquette de statut
6. un champion mort à côté d'un champion vivant
7. un point fort et un risque

Présente-les côte à côte, puis dis laquelle tu recommandes et pourquoi.
```

## D2. Choisir et affiner

Garde la phrase qui te convient et complète-la.

```text
Je retiens la direction [nom]. Garde [ce qui me plaît] et change [ce qui ne va pas]. Montre-la à nouveau avec exactement les mêmes éléments, en trois variantes proches. Ne commence pas les pages.
```

```text
Je veux un mélange : la mise en page de [nom], la typographie de [nom] et les couleurs de [nom]. Montre le résultat avec exactement les mêmes éléments. Si ces choix s'accordent mal, dis-le et propose une correction. Ne commence pas les pages.
```

```text
Aucune direction ne me convient, parce que [raison]. Propose quatre nouvelles directions, plus proches de [référence ou adjectif], avec exactement les mêmes éléments. Ne commence pas les pages.
```

## D3. Figer la direction

```text
Je valide cette direction. Elle devient le design unique de Nuzlol, d'Elorace et des sites suivants. À partir de maintenant, toutes tes maquettes la suivent sans la réinterpréter.

Dessine la planche de style :
- couleurs avec leur rôle et leur code : fond, surfaces, bordures, textes, couleur principale, victoire, défaite, alerte, succès, loyauté, énergie
- polices, tailles, graisses et interlignes
- espacements, rayons, bordures et ombres
- icônes : style, taille et épaisseur
- portrait de champion : vivant, mort, parti, verrouillé
- écussons de rang, de Fer à Challenger, plus « non classé »
- logos texte de Nuzlol et d'Elorace, construits de la même façon

Vérifie le contraste AA de chaque couleur de texte sur le fond et sur les surfaces, et corrige si besoin. Attends mes demandes pour la suite.
```

---

# Composants

À lancer après D3. Ces planches servent telles quelles à tous les sites.

## K1. Actions et formulaires

```text
Dessine la planche « Actions et formulaires ». Nomme chaque composant et chaque état.

- Bouton : principal, secondaire, discret, danger. États : repos, survol, focus, désactivé, chargement. Avec et sans icône. Tailles normale et compacte.
- Bouton de connexion : Discord, Google, Riot.
- Champ : texte, code d'invitation, date et heure. États : repos, focus, rempli, erreur avec message, désactivé. Libellé toujours visible et texte d'aide.
- Liste déroulante : fermée, ouverte, option choisie.
- Case à cocher, interrupteur, choix unique : repos, focus, choisi, désactivé.
- Choix en cartes : deux à trois options avec un titre et une phrase, dont une sélectionnée.

Termine par un petit formulaire réel qui les assemble, sur mobile.
```

## K2. Structure et navigation

```text
Dessine la planche « Structure et navigation », en mobile et en bureau.

- En-tête : visiteur (logo, langue, « Se connecter »), connecté (logo, liens principaux, menu du compte), menu mobile ouvert.
- Menu du compte : avatar et pseudo, mon compte, langue, se déconnecter.
- Pied de page.
- Onglets : actif, inactif, avec compteur.
- Carte : simple, cliquable, sélectionnée.
- Étiquette de statut : à venir, en cours, terminé, privé.
- Panneau latéral en bureau, plein écran sur mobile.
```

## K3. Joueurs et champions

```text
Dessine la planche « Joueurs et champions ».

- Portrait de champion : 32, 56 et 96 px. États : normal, mort, parti, verrouillé. Mort et parti doivent se distinguer sans la couleur.
- Joueur : avatar et pseudo, puis la version avec Riot ID (« Zelkyn#EUW »).
- Compte Riot : icône de profil, « Nom#TAG », région, rang. États : vérifié, en attente de vérification.
- Rang : écusson, nom, division et LP. Prévoir « Challenger 1 204 LP » et « Non classé ».
- Jauge graduée, en version 5 crans et 10 crans, avec sa valeur chiffrée. États : pleine, normale, alerte, vide, suspendue.
- Chiffre clé : valeur et libellé, avec ou sans évolution.
```

## K4. Listes et résultats

```text
Dessine la planche « Listes et résultats ».

- Ligne de partie : résultat, champion joué, score (8/3/11), durée, date, conséquence. Cas : victoire, défaite, remake ignoré.
- Tableau de classement en bureau : ligne normale, ma ligne, trois premiers, égalité, ligne survolée.
- Le même classement sur mobile : une ligne compacte qui s'ouvre au toucher, montrée fermée et ouverte.
- Évolution de place : monte, descend, stable.
- Dernière lecture : « À jour, il y a 2 min », « Lecture en cours », « Riot ne répond pas, dernière lecture à 21 h 40 », avec le bouton « Actualiser ».
```

## K5. Retours et états

```text
Dessine la planche « Retours et états ».

- Bandeau : information, alerte, erreur.
- Notification brève : succès, erreur.
- Fenêtre de confirmation : normale et danger. Exemple danger : « Supprimer mon compte ? Tes runs seront supprimés définitivement. »
- Partage et invitation : lien à copier, lien copié, lien expiré avec « Créer un nouveau lien ».
- État vide : une phrase utile et une action. Exemple : « Aucun run pour l'instant », bouton « Commencer un run ».
- Chargement : squelettes d'une carte, d'une ligne et d'un tableau.
```

## K6. Éléments liés à chaque jeu

### Nuzlol

```text
Dessine la planche « Éléments de Nuzlol ». C'est le cœur du site, propose deux pistes pour la carte de champion vivant avant de décliner la meilleure.

- Carte de champion vivant : portrait, nom, loyauté sur 10, énergie sur 5. On doit repérer un champion en danger dans une équipe de 15. États :
  1. disponible
  2. bientôt parti (loyauté à 3 ou moins)
  3. bientôt verrouillé (énergie à 1)
  4. verrouillé, « Encore 2 parties »
  5. dernier vivant, énergie suspendue
  6. en danger des deux côtés à la fois
- Version compacte de cette carte pour mobile et pour les grandes équipes.
- Case de cimetière : mort (« Partie 7, a tenu 6 parties ») et parti (« Partie 12, loyauté épuisée »).
- Annonce de partie : capture, mort, départ, verrou, et plusieurs conséquences en même temps.
- Tirage : carte face cachée, retournement, carte révélée.
```

### Elorace

```text
Dessine la planche « Éléments d'Elorace ».

- Podium des trois premiers, avec rang et progression. Prévoir une égalité et un défi à 2 joueurs.
- Piste : les joueurs placés selon leur rang, pour voir les écarts d'un coup d'œil. Prévoir deux joueurs presque à égalité.
- Courbe de rang dans le temps, avec les paliers en repères horizontaux. Cas : 2 joueurs, 15 joueurs dont 3 mis en avant. Montrer l'infobulle.
- Compte à rebours : avant le début, en cours, dernières 24 heures, terminé.
- Carte de défi : nom, dates, joueurs, ma place, étoile de favori. États : à venir, en cours, terminé.
```

---

# Pages communes

Identiques sur tous les sites, sauf le nom. Les maquetter une seule fois.

## C1. Connexion

```text
Maquette la page « C1 Connexion », mobile et bureau, avec les composants validés.

But : entrer sans mot de passe.
Contenu : une phrase de présentation, les boutons Discord et Google, un champ « Code d'invitation » présenté comme utile seulement à la première inscription.
Montre aussi une variante future avec « Continuer avec Riot » en premier et sans code d'invitation.
États : code invalide ou expiré, connexion annulée, « Discord ne répond pas, réessaie dans un instant », connexion déjà utilisée par un autre compte.
```

## C2. Lier un compte Riot

```text
Maquette la page « C2 Lier un compte Riot », mobile et bureau. C'est un parcours en 3 étapes, obligatoire avant de jouer.

1. Saisir son Riot ID (« Nom#TAG ») et sa région.
2. Prouver que le compte est à soi : mettre l'icône de profil indiquée dans le client LoL, puis revenir cliquer sur « Vérifier ». Afficher l'icône demandée en grand, l'icône actuelle à côté, où la changer dans le client, et 15 minutes de compte à rebours.
3. Compte lié : icône, Riot ID, région, rang. Actions « Ajouter un autre compte » et « Continuer ».

Le joueur passe du site au jeu puis revient : l'étape 2 doit se comprendre d'un coup d'œil au retour.
États : compte introuvable, icône pas encore changée, délai dépassé, compte déjà lié à un autre joueur, Riot ne répond pas.
```

## C3. Mon compte

```text
Maquette la page « C3 Mon compte », mobile et bureau.

Sections : profil (avatar, pseudo, langue), connexions (Discord reliée, Google à relier), comptes Riot (deux comptes avec région et rang, « Ajouter »), et suppression du compte, à l'écart du reste.
États : aucun compte Riot, retrait impossible (« Ce compte est engagé dans le run Objectif cent »), confirmation de suppression.
```

## C4. Rejoindre par invitation

```text
Maquette la page « C4 Invitation », mobile d'abord car le lien s'ouvre surtout depuis Discord.

But : comprendre à quoi on est invité, puis accepter.
Contenu : nom du groupe, qui invite, joueurs déjà présents, règles en une ligne, choix du ou des comptes Riot, bouton « Rejoindre ».
Fais une version groupe Nuzlol et une version défi Elorace, avec les dates et le nombre maximal de parties.
États : visiteur non connecté, aucun compte Riot lié, déjà inscrit, invitation expirée, défi terminé.
```

## C5. Pages simples

```text
Maquette les pages « C5 » : texte long (CGU et confidentialité, avec sommaire), page introuvable, contenu privé, erreur du site. Chaque page d'erreur dit ce qui s'est passé et propose une action. Une touche d'humour est bienvenue sur la page introuvable.
```

---

# Pages de Nuzlol

## N1. Accueil

```text
Maquette la page « N1 Accueil » de Nuzlol, mobile et bureau.

But : comprendre le principe en quelques secondes et lancer un run.
Contenu, dans l'ordre :
- une accroche et le bouton « Commencer un run ». La partie visible doit montrer le jeu lui-même, par exemple une équipe avec ses vivants et ses morts, et pas une illustration vague
- les règles en quatre temps : 5 champions au départ, une victoire capture, une défaite tue, plus personne et c'est fini
- les deux jauges, loyauté et énergie, expliquées par un exemple
- les derniers runs publics
Variante connectée : le run en cours passe en premier, avec ce qui a changé depuis la dernière visite.
Variante avant ouverture publique : sans la liste des runs publics.
```

## N2. Mes runs

```text
Maquette la page « N2 Mes runs », mobile et bureau.

Runs en cours d'abord, puis terminés. Chaque run montre son nom, ses victoires, captures et vivants, les portraits de l'équipe et la dernière partie. Un run en cours et un run terminé doivent se distinguer immédiatement.
États : un seul run, une dizaine de runs, aucun run.
```

## N3. Créer un run

```text
Maquette le parcours « N3 Créer un run », mobile et bureau.

Écran 1, le formulaire :
- nom du run
- comptes Riot engagés, un ou plusieurs
- files comptées, une ou plusieurs : SoloQ, Flex, normale draft
- capture sur les kills ou sur les assistances, avec une phrase : « Les assistances conviennent mieux aux supports »
- public ou privé
- groupe, facultatif
- rappel court : ces choix ne pourront plus changer

Écran 2, le tirage des 5 champions. C'est le moment fort du site. Montre quatre images clés : cartes face cachée, première révélation, trois révélées, équipe complète avec le bouton « Voir mon run ». Prévoir « Passer l'animation » et une version sans animation.
États : aucun compte Riot lié, aucune file choisie.
```

## N4. Page d'un run

```text
Maquette la page « N4 Run », la page principale de Nuzlol, consultée après chaque partie. Mobile et bureau, avec le run « Objectif cent ».

Question à laquelle répondre en deux secondes : qui est vivant, qui est en danger, qui jouer ensuite ?

- En-tête : nom, joueur, statut, 12 victoires, 2 captures, 4 vivants, dernière lecture, « Actualiser » et « Partager ».
- Ce qui vient de se passer à la dernière partie.
- Équipe vivante, avec loyauté et énergie. Les champions en danger ressortent.
- Cimetière : morts et partis, distingués.
- Historique des parties, avec la conséquence de chacune.

La hiérarchie compte plus que l'exhaustivité : l'équipe domine, le reste s'efface.

Montre aussi ces états :
1. début de run : 5 champions, aucune partie, « Lance une partie, on s'occupe du reste »
2. un seul vivant
3. 15 vivants
4. une partie qui cumule une mort et un départ
5. une partie jouée avec un champion hors équipe : défaite, un vivant meurt au hasard
6. Riot ne répond pas
7. vue d'un visiteur, sans actions
```

## N5. Fin de run

```text
Maquette la page « N5 Fin de run », mobile et bureau, puis l'image de partage 1200 × 630.

Run « Le grand run » terminé après 31 parties : 19 victoires, 9 captures. Le dernier champion tombé est Garen. Champion le plus joué : Ahri. Plus longue survie : Ahri, 22 parties. 2e du groupe.

Le ton est celui d'un hommage, avec un peu d'humour. Montrer tous les champions tombés. Actions : « Partager » et « Recommencer ».
L'image de partage doit se lire en miniature dans Discord.
```

## N6. Groupe

```text
Maquette la page « N6 Groupe », mobile et bureau.

Groupe « Les copains » : 6 runs. Classement par victoires, puis captures : place, joueur, run, victoires, captures, vivants, statut. Les runs terminés restent dans le classement.
Contenu en plus : dernières actions du groupe (« Nyxelle a perdu Jinx »), invitation à copier.
Pour l'organisateur : renommer, retirer un joueur, créer un nouveau lien, privé ou public.
États : seul dans le groupe, égalité, vue d'un simple membre.
```

## N7. Règles

```text
Maquette la page « N7 Règles », mobile et bureau.

Une page de référence qu'on consulte en cours de run, pas un argumentaire. Sommaire, une règle par section, un exemple visuel pour la loyauté et un pour l'énergie, partie après partie.
Questions courantes : remake, champion banni, victoire sans kill, champion joué hors équipe, dernier vivant, plusieurs comptes.
```

---

# Pages d'Elorace

## E1. Accueil

```text
Maquette la page « E1 Accueil » d'Elorace, mobile et bureau.

But : comprendre et créer un défi. Contenu : une accroche et « Créer un défi », un classement d'exemple bien visible, le fonctionnement en trois temps (inviter, jouer, grimper).
Variante connectée : mes défis en cours en premier, avec ma place et l'écart avec le joueur devant moi.
```

## E2. Mes défis

```text
Maquette la page « E2 Mes défis », mobile et bureau. Onglets : En cours, À venir, Terminés, Favoris. Chaque défi montre son nom, ses dates, le nombre de joueurs, ma place et l'étoile de favori.
États : chaque onglet vide, avec une phrase et une action adaptées.
```

## E3. Créer ou modifier un défi

```text
Maquette la page « E3 Créer un défi », mobile et bureau.

Champs : nom, jeu (League of Legends, seul choix au lancement), début et fin avec le fuseau horaire affiché, nombre maximal de parties, classement par rang final ou par progression (avec une phrase qui explique chacun), public ou privé.
Après la création : l'invitation à copier, bien en évidence.
États : dates incohérentes, défi déjà commencé avec certains champs figés et la raison.
```

## E4. Page d'un défi

```text
Maquette la page « E4 Défi », la page principale d'Elorace. Mobile et bureau, avec « Course de janvier ».

Question à laquelle répondre en deux secondes : qui est devant, qui remonte, où suis-je ?

- En-tête : nom, statut, dates, temps restant, règle de classement, dernière lecture, favori, partager.
- Podium ou piste : choisis ce qui sert le mieux la question, sans montrer deux fois la même chose.
- Classement complet : place et évolution, joueur, rang et LP, progression, victoires et défaites, parties jouées sur 100, série, trois champions les plus joués. Ma ligne ressort.
- Courbe de rang.
- Dernières parties du défi.
Sur mobile : place, joueur, rang et progression. Le reste s'ouvre au toucher.

Montre aussi ces états :
1. à venir : inscrits et compte à rebours
2. terminé : classement figé, vainqueur mis à l'honneur
3. joueur non classé
4. joueur arrivé à 100 parties
5. égalité, départagée par le nombre de parties jouées
6. Riot ne répond pas
7. 2 joueurs, puis 15 joueurs
```

## E5. Un joueur dans un défi

```text
Maquette « E5 Joueur », en panneau latéral sur bureau et en page sur mobile, avec Zelkyn dans « Course de janvier ».

Contenu : rang actuel, de départ et le plus haut, courbe personnelle, historique des parties, champions joués avec leur nombre de parties et leur taux de victoire, comptes engagés.
États : aucune partie jouée, non classé.
```

## E6. Gestion d'un défi

```text
Maquette la page « E6 Gestion », réservée à l'organisateur, mobile et bureau.

Contenu : participants avec « Retirer », invitation à copier et à renouveler, accès à la modification, suppression à l'écart avec confirmation.
États : aucun participant, défi terminé avec les actions devenues impossibles.
```

---

# Prompts d'ajustement

```text
Vérifie cette maquette comme un utilisateur pressé : quelle information vois-tu en premier, en deuxième, en troisième ? Si ce n'est pas l'ordre demandé, corrige la hiérarchie sans ajouter d'élément.
```

```text
Reprends cette page en n'utilisant que les composants des planches K1 à K6. Liste ce qui n'y correspond pas, puis corrige la page, ou propose d'ajouter une variante à la planche.
```

```text
Montre cette page avec les cas difficiles : pseudo de 16 caractères, libellés anglais, 15 éléments au lieu de 4, aucun élément, et largeur 360 px.
```

```text
Prépare la livraison : liste les composants utilisés sur cette page avec leur variante et leur état, les couleurs, les tailles de texte et les espacements employés.
```
