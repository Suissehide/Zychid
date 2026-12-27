# Descriptif des pages : Nuzlol et Elorace

Base de travail pour les maquettes. Les règles sont celles validées le 24 décembre 2026, les pages sont décrites telles qu'elles existent au 27 décembre 2026.

## Cadre

- Un seul design pour tous les sites : mêmes couleurs, polices et composants. Seuls le nom, les textes et les écrans changent.
- Formats à maquetter : mobile 390 px et bureau 1440 px.
- Textes en français et en anglais : prévoir des libellés qui peuvent s'allonger d'un tiers.
- L'information ne repose jamais sur la couleur seule (victoire, défaite, mort, verrou) : ajouter une icône ou un mot.
- En-tête d'un visiteur : accueil, liens du site, « Se connecter » et un bouton d'appel. Une fois connecté, le menu du compte remplace les deux derniers.
- Pied de page de toutes les pages : logo, lien vers l'autre site, CGU, confidentialité, mentions légales, langue, mention de non-affiliation à Riot.
- Exemples et données de démonstration : des pseudos de joueurs inventés, jamais un vrai prénom.
- Images de champions : portraits carrés fournis par Riot. Ne pas utiliser le logo de Riot ou de LoL dans l'identité du site.

## Ordre conseillé

1. Page d'un run (N4), la plus riche : elle fixe presque tous les composants de Nuzlol.
2. Page d'un défi (E4), l'équivalent pour Elorace.
3. Connexion et liaison Riot (C1, C2).
4. Accueils (N1, E1).
5. Le reste se compose avec les mêmes éléments.

---

## Pages communes

### C1. Connexion
- **But** : entrer avec Discord, Google ou son e-mail.
- **Contenu** : boutons Discord et Google. Formulaire e-mail et mot de passe, avec « Mot de passe oublié ? ». Emplacement pour « Continuer avec Riot », absent avant l'approbation de Riot. Page d'inscription séparée (`/inscription`) : code d'invitation d'abord, puis Discord, Google ou e-mail. Un lien de groupe ou de défi remplace le code.
- **États** : code invalide, connexion refusée ou annulée.

### C2. Lier un compte Riot
- **But** : prouver que le compte est à soi. Obligatoire avant de créer ou rejoindre.
- **Étape 1** : Riot ID (`Nom#TAG`) et région.
- **Étape 2** : l'icône de profil à mettre dans le client LoL, en grand, avec un compte à rebours de 15 minutes et le bouton « Vérifier ».
- **Étape 3** : compte lié, avec icône, nom, niveau et rang. Actions « Ajouter un autre compte » et « Continuer ».
- **États** : compte introuvable, icône pas encore changée, délai dépassé, compte déjà lié à quelqu'un d'autre, Riot indisponible.

### C3. Mon compte
- **Contenu** : pseudo et avatar, connexions Discord, Google et e-mail, liste des comptes Riot (rang, région, retirer), langue, supprimer mon compte. Sur Elorace, chaîne Twitch à relier, à masquer ou à délier.
- **États** : aucun compte Riot, compte Riot engagé dans un run ou un défi en cours (retrait bloqué, avec l'explication).

### C4. Rejoindre par invitation
- **But** : comprendre à quoi on est invité, puis accepter.
- **Contenu** : nom du groupe ou du défi, organisateur, participants, dates et règles, choix des comptes Riot, bouton « Rejoindre ». Pour un défi en équipes : choix de l'équipe, avec un seul compte Riot.
- **États** : non connecté, aucun compte Riot lié, déjà inscrit, invitation expirée, défi terminé, équipe complète.

### C5. Pages simples
- CGU, confidentialité, mentions légales, page introuvable, contenu privé, erreur.
- **Mentions légales** : Riot Games, éditeur, hébergeur, images. L'éditeur et l'hébergeur restent à compléter avant la mise en ligne.

---

## Nuzlol

### N1. Accueil
- **But** : faire comprendre le principe en quelques secondes et lancer un run.
- **Contenu** : phrase d'accroche, bouton « Commencer un run », puis une section par idée : chaque partie compte, l'équipe tirée au hasard, la roulette, qui jouer ensuite, loyauté et énergie, la route du run, le classement entre amis, l'image de partage, les questions courantes. Un dernier appel ferme la page.
- **Connecté** : le run en cours passe en premier, avec un accès direct, puis les derniers runs des amis.
- **À venir** : une liste de runs publics, après l'approbation de Riot.

### N2. Mes runs
- **Contenu** : runs en cours, puis terminés. Carte de run : nom, victoires, captures, vivants, portraits de l'équipe, dernière partie.
- **États** : aucun run, avec le bouton de création.

### N3. Créer un run
- **Champs** : nom, comptes Riot (un ou plusieurs), files comptées (SoloQ, Flex, normale draft), roulette avec les kills ou avec les kills et les assistances, public ou privé, groupe facultatif.
- **Contenu** : rappel court des règles.
- **Fin** : tirage des cinq premiers champions. C'est le moment fort du site, à maquetter comme une révélation : avant, pendant, après.

### N4. Page d'un run
Page principale, consultée après chaque partie.

- **En-tête** : nom, joueur, statut (en cours, terminé), victoires, captures, vivants, heure de la dernière lecture, boutons « Actualiser » et « Partager ».
- **Onglets** : Équipe, Parcours, Stats, Stockage.
- **Parcours** : la route du run vue du dessus, une étape par partie, puis le brouillard. On avance en glissant, avec les flèches ou en cliquant une étape, et on peut rejouer le run.
- **Stats** : winrate, KDA, séries, roulettes, détail par partie et par champion, awards, vivants au fil du run, horaires, bourreaux, comparaison avec les anciens runs.
- **Stockage** : l'équipe (5 au plus) et les champions en réserve. On échange en glissant ou en touchant deux cartes, et on peut annuler.
- **Roulette** : cachée au hasard dans une partie, le joueur ne le découvre qu'à la fin, même s'il a perdu. Une fois gagnée, elle attend que le joueur la lance, sur sa propre page.
- **Équipe vivante** : une carte par champion, cinq au plus.
  - Portrait et nom.
  - Loyauté, de 10 à 0 : descend quand on joue quelqu'un d'autre. À 0, il part.
  - Énergie, de 5 à 0 : descend de 1 à chaque partie jouée avec lui, revient à 5 quand on joue un autre champion. À 0, il est verrouillé 2 parties.
  - États : disponible, bientôt parti (loyauté à 3 ou moins), bientôt verrouillé (énergie à 1), verrouillé avec le nombre de parties restantes, dernier vivant (jauge d'énergie suspendue).
- **Cimetière** : champions morts (partie, durée de vie, victoires) et champions partis, à distinguer visuellement.
- **Historique** : une ligne par partie. Résultat, champion joué, score, conséquence (roulette, mort, départ, verrou), date.
  - Cas à prévoir : roulette vide ou perdue, remake ignoré, partie jouée hors équipe.
- **Nouvelle partie** : annonce de ce qui vient de se passer (capture, mort, départ).
- **États** : tout début de run sans partie, 1 champion vivant, roulette à lancer, lecture en retard car Riot ne répond pas, vue d'un visiteur (sans actions).

### N5. Fin de run
- **Contenu** : bilan. Victoires, captures, plus longue survie, champion le plus joué, champion qui a mis fin au run, place dans le groupe.
- **Actions** : partager, voir les stats, recommencer.
- **À prévoir** : une image de partage au format 1200 × 630.

### N6. Groupe
- **But** : comparer les runs entre amis.
- **Contenu** : nom, classement (rang, joueur, victoires, captures, vivants, statut), dernières actions du groupe, invitation à copier.
- **Organisateur** : renommer, retirer un joueur, renouveler l'invitation, privé ou public, supprimer le groupe.
- **États** : seul dans le groupe, égalité, runs terminés.

### N7. Règles
- **Contenu** : règles complètes avec un exemple illustré pour chaque jauge, et les questions courantes (remake, champion banni, victoire sans kill).

---

## Elorace

### E1. Accueil
- **Contenu** : phrase d'accroche, bouton « Créer un défi », exemple de duel et de classement, fonctionnement en trois temps (inviter, jouer, grimper), courbe de rang, les deux façons de gagner, stats, questions courantes.
- **Connecté** : défis en cours en premier.

### E2. Mes défis
- **Contenu** : onglets « En cours », « À venir », « Terminés », « Favoris ». Carte de défi : nom, dates, nombre de joueurs, ma place ou celle de mon équipe, étoile de favori.
- **Filtre** par jeu.
- **États** : vide pour chaque onglet.

### E3. Créer ou modifier un défi
- **Champs** : nom, jeu (LoL ou TFT, Valorant annoncé), solo ou équipes, dates et heures avec fuseau, nombre maximal de parties, classement par rang final ou par progression, public ou privé.
- **Équipes** : de 2 à 8, chacune avec un nom, un emblème et le même nombre maximal de joueurs. 50 joueurs au plus par défi.
- **Fin** : invitation à copier.
- **État** : défi commencé, certains champs ne sont plus modifiables.

### E4. Page d'un défi
Page principale.

- **En-tête** : nom, statut, dates, temps restant, règle de classement, dernière lecture, favori, partager.
- **Duel** : moi contre le joueur à rattraper, ou contre celui qui me suit si je suis premier.
- **Classement** : place et évolution, joueur, rang et LP, progression depuis le départ, victoires et défaites, parties jouées sur le maximum, série en cours, champions les plus joués. Sur TFT : top 4, place moyenne et traits au lieu des victoires et des champions.
  - Sur mobile : place, joueur, rang et progression. Le reste s'ouvre au toucher.
- **Classement par équipes** : place, total ou rang moyen, ce que chacun apporte. Une bascule montre les joueurs un par un.
- **Courbe** : évolution du rang, trois joueurs ou trois équipes au plus à la fois. On en touche un pour le suivre.
- **Lives** : qui est en live sur Twitch, sur le jeu du défi, avec un lien.
- **Dernières parties** du défi.
- **États** : à venir (inscrits et compte à rebours), en cours, terminé (classement figé), joueur non classé, joueur à plusieurs comptes (une ligne par compte, sous le même pseudo), compte arrivé au maximum de parties, égalité, lecture en retard.

### E5. Un joueur dans un défi
- **Contenu** : rang actuel, de départ et le plus haut, courbe, historique des parties, champions joués avec leur taux de victoire, comptes engagés.
- **Forme** : page sur mobile, panneau latéral ou page sur bureau, au choix.

### E6. Gestion par l'organisateur
- **Contenu** : participants (retirer), invitation (copier, renouveler), modifier, supprimer avec confirmation.
- **Équipes** : déplacer un joueur ou équilibrer, jusqu'au début du défi.

### E7. Stats d'un défi
- **Contenu** : totaux, records, mes LP jour par jour, taux de victoire de chacun, horaires, champions les plus joués. En équipes, les stats de chaque équipe.

### E8. Face-à-face
- **Contenu** : deux joueurs au choix, dix stats comparées, leurs champions, leurs parties l'un contre l'autre. En équipes, équipe contre équipe.

---

## Composants communs à sortir

À dessiner une seule fois, pour tous les sites.

| Composant | Variantes et états |
| --- | --- |
| Bouton | principal, secondaire, discret, danger ; survol, focus, désactivé, chargement ; avec icône |
| Bouton de connexion | Discord, Google, Riot |
| Champ | texte, code, date et heure ; focus, erreur, aide, désactivé |
| Liste déroulante, case, interrupteur, choix unique | repos, focus, coché, désactivé |
| En-tête de site | visiteur, connecté, menu mobile |
| Pied de page | unique |
| Menu du compte | avatar, langue, déconnexion |
| Carte | simple, cliquable, sélectionnée |
| Étiquette de statut | à venir, en cours, terminé, privé |
| Onglets | actif, inactif, avec compteur |
| Tableau de classement | ligne normale, ma ligne, podium, égalité ; version mobile |
| Évolution de place | hausse, baisse, stable |
| Ligne de partie | victoire, défaite, remake |
| Portrait de champion | petit, moyen, grand ; normal, mort, parti, verrouillé |
| Joueur | avatar et pseudo, avec ou sans Riot ID |
| Compte Riot | icône, `Nom#TAG`, région, rang ; vérifié, en attente |
| Rang | de Fer à Challenger, et non classé ; avec LP |
| Jauge | graduée ; normale, alerte, pleine, vide |
| Chiffre clé | valeur et libellé, avec ou sans évolution |
| Dernière lecture | à jour, en cours, en retard ; bouton « Actualiser » |
| Partage et invitation | lien à copier, copié, expiré |
| Fenêtre de confirmation | normale, danger |
| Panneau latéral | bureau, plein écran sur mobile |
| Message | bandeau d'information, d'erreur ; notification brève |
| État vide | texte et action |
| Chargement | squelettes de carte, de ligne et de tableau |

### Liés à un jeu

- **Nuzlol** : carte de champion vivant (portrait et deux jauges), case de cimetière, révélation de tirage, annonce de partie, image de partage.
- **Elorace** : podium, courbe de rang, compte à rebours, carte de défi, équipe avec son emblème, étiquette « Live ».

## Jetons à définir

- Couleurs avec leur rôle, polices, tailles de texte, espacements, rayon des angles, couleurs de victoire, de défaite, d'alerte et de succès.
- Un seul thème sombre au lancement suffit. Le thème clair peut attendre.

## Livraison des maquettes

- Une page de composants avec tous leurs états, puis les écrans qui les utilisent.
- Nommer les composants et les états comme ici, pour retrouver chacun dans le code.
- Utiliser les numéros de page (N4, E4) dans les noms d'écrans.

## Contenu d'exemple

- **Run** : « Objectif cent », 12 victoires, 2 captures, 4 vivants. Ahri (loyauté 10, énergie 2), Garen (loyauté 4), Lux (verrouillée, 2 parties), Yasuo (loyauté 2). Morts : Jinx, partie 7, et Thresh, partie 9. Parti : Teemo, partie 12. Dernière partie : la 14, gagnée avec Ahri, sans capture.
- **Défi** : « Course de janvier », du 4 au 31 janvier, 100 parties au plus, 8 joueurs. Premier : Or I, 64 LP, +412 LP, 31 victoires, 22 défaites.
