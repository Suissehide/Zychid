# Soucis actuels et améliorations futures

## Soucis actuels

### À lever avant ou pendant la construction

| Souci | Conséquence | Réponse prévue |
| --- | --- | --- |
| La connexion Riot n'est ouverte qu'après l'approbation de l'application | Pas de bouton « Continuer avec Riot » au lancement | Discord, Google ou e-mail, puis preuve du compte par l'icône de profil. Le bouton viendra ensuite. |
| La preuve par icône n'a été testée que jusqu'au refus | Riot pourrait mettre du temps à montrer la nouvelle icône | Lier un premier vrai compte, puis ajuster le délai de 15 minutes |
| La clé de développement expire chaque jour | Plus de liaison ni de lecture des parties | Clé personnelle à demander sur le portail Riot |
| Aucun vrai remake lu pour l'instant | La règle d'exclusion repose sur la documentation de Riot | À vérifier au premier remake |
| L'adresse e-mail n'est pas vérifiée à l'inscription | Une faute de frappe empêche de récupérer son mot de passe | Adresse affichée dans Mon compte, vérification à ajouter à l'ouverture publique |
| L'image de profil vient de Discord ou de Google, aucune avec un e-mail | Pas de bouton « Changer l'image », présent sur la maquette | À ajouter si le besoin se confirme |
| L'icône prouve l'accès au compte à un instant donné | Un compte prêté peut être lié | Accepté entre amis, réglé par la connexion Riot |
| Les identifiants de joueur changent selon la clé d'API | Un compte lié sur Nuzlol doit être relu avec la clé d'Elorace | Un identifiant enregistré par produit |
| Clé personnelle limitée à 100 requêtes par 2 minutes | Suffisant pour un groupe, pas pour un site public | File d'attente des appels, puis clé de production |
| Le compteur de requêtes envoyées à Riot est dans la mémoire de l'API | Avec plusieurs exemplaires de l'API, chacun compterait de son côté et la limite serait dépassée | Un seul exemplaire pour l'instant ; un Redis partagé le jour où il en faut plusieurs |
| Riot demande de ne pas réduire la diversité des champions joués | Nuzlol pourrait être refusé en production | Poser la question à Riot tôt, avec la conception |
| La clé personnelle interdit un usage public | Un lien partagé largement poserait problème | Inscription sur invitation, aucune liste publique, moteurs de recherche exclus |
| `qwetle.fr` héberge d'autres projets | Un cookie posé sur tout le domaine leur serait envoyé | Une session par sous-domaine |

### Limites des règles de Nuzlol

| Souci | Conséquence | Réponse prévue |
| --- | --- | --- |
| Avec peu de vivants, ils peuvent être bannis ou pris | Le joueur est forcé de jouer hors équipe | Règle actuelle conservée, à revoir après les premiers runs |
| Un support fait peu de kills | Roulette souvent vide | Option qui ajoute les assistances à la roulette |
| Une victoire sans kill, ou seulement des champions déjà connus | Roulette vide | Affiché clairement dans l'historique |
| Une partie sur trois seulement cache une roulette | Runs plus courts, 12 parties en médiane à 50 % de victoires | Fréquence à ajuster après les premiers runs |
| Le stockage protège les champions de la perte de loyauté | Un joueur peut y mettre ses favoris à l'abri | Voulu, ils ne peuvent pas être joués tant qu'ils y sont |
| Un joueur peut perdre sur un compte ou dans une file non engagés | Défaites cachées | Files et comptes du run affichés, confiance entre amis |
| Chaque compte engagé a sa ligne et son maximum de parties sur Elorace | Engager plusieurs comptes donne plus de chances de gagner | Lignes reliées par le pseudo, confiance entre amis |
| Un joueur peut recommencer jusqu'à un bon tirage | Départs avantageux | Afficher les runs abandonnés dans le groupe |
| Le verrou ne sert qu'après 5 victoires d'affilée avec un champion | Règle rarement vue | À observer, puis ajuster |
| Le rappel « Avant la partie » dépend de la dernière lecture chez Riot | Jusqu'à 5 minutes de retard en enchaînant les parties | Heure de lecture et bouton « Actualiser » affichés dans chaque run |
| Les records mélangent tous les runs | Un run en normale draft vaut autant qu'un run en SoloQ | À séparer si les réglages rendent les runs trop différents |
| On suppose que le joueur possède tous les champions | Un tirage peut être injouable | Accepté, voir « Relancer un tirage » plus bas |

### Limites d'Elorace

| Souci | Conséquence | Réponse prévue |
| --- | --- | --- |
| Riot donne le rang du moment, pas son historique | Un relevé manqué est perdu, « Le plus haut » du profil part du premier relevé | Relevé après chaque partie, et de tous les comptes liés toutes les 20 minutes |
| La première lecture d'un profil demande chaque partie de la saison | Plusieurs minutes pour un gros joueur, à la suite des autres | Une partie par 1,5 seconde pour laisser de la place aux défis |
| Riot ne donne pas les dates de saison | Au 1er janvier, les parties de l'ancienne saison restent jusqu'à la date écrite dans le code | `riot/src/seasons.ts` à compléter chaque année |
| Valorant demande une clé de production et l'accord de chaque joueur | Onglet « Bientôt » sur le profil | Après l'ouverture au public |
| Les LP bougent aussi sans partie (inactivité, esquive) | Écart entre parties et LP | Relevé quotidien, écart affiché comme tel |
| Une saison LoL peut se terminer pendant un défi | Rang remis à zéro | Pas encore géré, Riot ne donne pas la date de fin |
| Un nouveau set TFT baisse tous les rangs | Courbe et progression faussées | La page le dit et coupe la courbe |
| Riot ne dit pas quel trait est le principal | Composition devinée | Celui qui réunit le plus d'unités |
| En rang final, un joueur entre dans la moyenne de son équipe après 5 parties | Celui qui ne joue pas ne pèse pas dans le résultat de son équipe | Parties qui manquent affichées sous chaque joueur, règle à revoir après les premiers défis |
| Une équipe pleine ne reçoit personne | Échanger deux joueurs demande de passer par « Sans équipe » | « Équilibrer » le fait d'un coup |
| Aucune vraie partie TFT lue pour l'instant | Noms des traits et unités à confirmer | Premier essai avec une clé Riot valable |
| Un joueur non classé n'a pas de rang de départ | Progression impossible à calculer | Départ fixé à la fin des placements |
| Twitch n'a jamais répondu pour de vrai | Liaison et lives testés avec un faux Twitch | Premier essai avec les identifiants du site |
| Les lives sont relus chaque minute | Un live apparaît ou disparaît avec une minute de retard, un peu plus côté Twitch | Suffisant pour un groupe |
| Aucun accès Twitch du joueur n'est gardé | Une chaîne supprimée chez Twitch reste reliée | Elle n'est jamais en live, le joueur peut la délier |
| Riot ne donne pas les LP de chaque partie | Rien d'affiché si deux parties finissent entre deux lectures | Lecture toutes les 5 minutes, LP montrés seulement quand ils sont sûrs |
| Les parties de placement restantes sont estimées | Celles jouées avant le défi ne sont pas vues | À observer avec un vrai joueur non classé |
| Un Riot ID changé après la liaison | Le compte peut ne plus être retrouvé avec une nouvelle clé | Le lier de nouveau |
| Riot refuse les classements qui concurrencent le sien | Une ouverture publique pourrait être refusée | Classements limités à un défi entre inscrits, sans argent |
| Aucun vrai défi joué pour l'instant | Rythme de lecture et arrêt au maximum testés sans Riot | Lancer un premier défi court |

### À prévoir avant l'ouverture au public

- Relire les CGU et la confidentialité, y ajouter une adresse de contact.
- Compléter les mentions légales : éditeur du site et hébergeur.
- Mention de non-affiliation à Riot.
- Domaine définitif : le changer après l'approbation demanderait une nouvelle vérification.
- Sauvegardes de la base et alerte quand la lecture des parties s'arrête.

## Améliorations futures

### Nuzlol

1. **Soul Link** : deux joueurs, champions liés, si l'un meurt l'autre aussi.
2. **Mono-rôle** : tirages limités à un rôle.
3. **Hardcore** : pas de seconde chance, règles plus dures sur les champions hors équipe.
4. **Même départ pour tous** : un groupe commence avec les cinq mêmes champions.
5. **Relancer un tirage** : une fois par run, pour un champion que l'on ne possède pas.
6. **Réglages du run** : taille de départ, points de loyauté et d'énergie.
7. **Succès** : à débloquer au fil des runs, sur la page Bilan.

### Elorace

1. Valorant, après une demande propre à ce jeu.
2. Défis récurrents, par mois ou par saison.
3. Alerte à la création si une saison finit pendant le défi : la date serait à saisir à la main.

### Commun

1. Connexion Riot, puis ouverture publique.
2. Annonces dans un salon Discord : capture, mort, fin de run, changement de tête.
3. Incrustation pour les streamers.
4. Installation sur téléphone et notifications.
5. Thème clair.
6. Autres langues.
