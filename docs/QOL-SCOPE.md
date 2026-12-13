# Périmètre QoL de Logic

Proposition de décembre 2026. Ce registre définit les critères à vérifier. Les versions et les preuves de livraison figurent dans [QOL.md](QOL.md). Un numéro de version couvrant une famille ne valide pas tous ses critères.


## 1. Interface générale et espace de travail

1. **Ruban rétractable** inspiré de NPC Creator et Block Editor, avec des commandes regroupées par activité.
2. **Barre d'accès rapide personnalisable** avec les commandes épinglées par l'utilisateur.
3. **Palette de commandes** accessible avec `Ctrl+Shift+P`, permettant de rechercher une action par son nom.
4. **Profils d'espace de travail** pour la conception, la simulation, la construction et le débogage.
5. Trois densités d'interface, compacte, normale et confortable.
6. Réglage indépendant de la taille des textes et des icônes.
7. Double-clic sur un séparateur pour réinitialiser la taille d'un panneau.
8. Ancrage magnétique des fenêtres flottantes avec aperçu de leur emplacement.
9. Mode concentration avec `Tab` pour masquer temporairement les panneaux.
10. Barre d'état intelligente affichant uniquement les informations pertinentes pour la vue active.

Adapter le ruban à la vue et à la sélection. Maintenir la lecture indépendante et accessible.

## 2. Gestion des projets

11. **Sauvegarde automatique locale** avec récupération après fermeture accidentelle.
12. Liste des projets récents avec miniature du schéma ou de la construction.
13. Page d'accueil de projet avec description, auteur, version et statistiques.
14. **Enregistrer sous** et création de variantes indépendantes.
15. Historique de versions avec points de restauration nommés, comme les snapshots de NPC Creator.
16. Comparaison de deux versions avec visualisation des blocs ajoutés, supprimés et reconnectés.
17. **Import SMTPL avec prévisualisation** avant remplacement du projet actuel.
18. Import d'un SMTPL dans le circuit actuel avec placement interactif.
19. Bibliothèque de projets personnels avec catégories et favoris.
20. Ouverture de plusieurs projets dans des onglets avec copie entre projets.
- Projet modifié.
- Projet sauvegardé localement.
- Projet exporté au format StarMade.

## 3. Bibliothèque de composants

21. **Composants favoris** accessibles en permanence.
22. Liste des derniers blocs utilisés.
23. Affichage au choix en liste, grille d'icônes ou grille compacte, comme Block Editor.
24. Recherche par nom, identifiant, repère, catégorie et synonymes électroniques.
25. Mise en évidence des termes recherchés et filtres supprimables individuellement.
26. **Icônes adaptées à la vue** avec symboles VectorCraft en schéma et textures natives en construction.
27. Infobulle enrichie présentant le rôle du bloc, son comportement et un exemple de raccordement.
28. Barre de raccourcis de composants assignables aux touches numériques, comme dans StarMade.

## 4. Navigation et sélection

29. **Mini-carte interactive** du schéma avec rectangle de visualisation déplaçable.
30. `F` pour centrer et ajuster la vue sur la sélection.
31. `Ctrl+F` pour rechercher et localiser directement un composant.
32. Sélection rectangulaire à la souris avec ajout et retrait par modificateurs.
33. Sélection par traversée, comme dans les logiciels de CAO.
34. **Isolation de la sélection** avec masquage temporaire du reste du circuit.
35. Signets permettant de revenir à des emplacements enregistrés.
36. Historique de navigation avec `Alt+←` et `Alt+→`.
37. Conservation du zoom et de la position de chaque vue lors des changements d'onglet.
38. **Localiser dans une autre vue** depuis le menu contextuel d'un composant.

## 5. Édition du schéma

39. **Placement automatique intelligent** tenant compte des relations logiques et des boucles.
40. Grille magnétique configurable avec guides d'alignement temporaires.
41. Alignement horizontal, vertical et distribution régulière d'une sélection.
42. Recalcul du routage limité aux connexions affectées par un déplacement.
43. **Déplacement manuel d'un tronçon de câble** avec conservation des raccordements.
44. Ajout de points de passage imposés sur un câble.
45. Verrouillage individuel de la position des symboles et du chemin des câbles.
46. Glisser-déposer depuis un contact pour créer une connexion avec aperçu immédiat.
47. Menu contextuel directement sur un câble pour identifier, sélectionner ou supprimer la liaison.
48. Insertion d'un composant sur une liaison existante avec prévisualisation des deux nouvelles connexions.
- **Entrées** en bleu.
- **Sorties** en violet.
- **Sélection** en jaune.
- **Signal actif** en vert.
- **Connexion problématique** en rouge.

Prévoir les modes complet, sélection et isolation.

## 6. Organisation et modularité des circuits

49. **Groupes nommés** de composants avec couleur et description.
50. Encadrement visuel des sous-circuits, déplaçable et redimensionnable.
51. Réduction d'un groupe en symbole fonctionnel avec ses interfaces visibles.
52. Bibliothèque de sous-circuits réutilisables.
53. Annotations libres, commentaires et notes attachées aux composants.
54. Explorateur hiérarchique du projet inspiré de NPC Creator.

## 7. Simulation et débogage

55. **Sondes de signal** permettant d'épingler les composants à surveiller.
56. Filtrage de la vue Signaux pour afficher uniquement les sondes ou la sélection.
57. Réorganisation des lignes de signal par glisser-déposer.
58. Deux curseurs de mesure permettant de calculer un intervalle en ticks.
59. Calcul automatique de la période, de la fréquence et du rapport cyclique lorsque le signal est périodique.
60. **Navigation vers le prochain changement d'état** du composant sélectionné.
61. Points d'arrêt conditionnels sur front montant, front descendant ou valeur attendue.
62. **Explication de l'origine d'un signal** avec remontée des événements responsables.
63. Comparaison des signaux avant et après une modification du circuit.
64. Affichage distinct de la phase de démarrage et du cycle permanent.

## 8. Laboratoire de tests

65. **Scénarios de test enregistrables et rejouables** directement depuis l'interface.
66. Programmation d'actions sur des ticks précis dans un scénario.
67. Définition d'états attendus avec résultat réussi ou échoué.
68. Génération automatique de tables de vérité pour les circuits combinatoires.
69. Exécution de plusieurs scénarios en série avec rapport de résultats.
70. Enregistrement des interactions manuelles pour en faire un scénario réutilisable.

## 9. Construction 3D et couches

71. **Cube de navigation 3D** identique dans son fonctionnement à celui de Block Editor.
72. Vues orthographiques dessus, dessous, face, arrière, gauche et droite.
73. Plan de coupe interactif sur les trois axes pour inspecter les circuits internes.
74. Affichage translucide des couches adjacentes dans la vue Couches.
75. Rotation et symétrie d'une sélection avec recalcul des orientations natives et prévisualisation.
76. **Déplacement avec prévisualisation des collisions**, indiquant les blocs concernés avant validation.
77. Construction assistée en ligne, rectangle, remplissage et répétition régulière.
78. Visualisation des directions de déplacement des rails avec flèches superposées aux textures natives.
79. Affichage temporaire des coordonnées et distances pendant les déplacements.
80. Mode fantôme permettant de visualiser uniquement les composants logiques d'une construction complète.

## 10. Inspecteur et modifications en série

- Affichage des seules propriétés communes à une sélection multiple.
- Modification en série des orientations compatibles.
- Renommage en série avec préfixe et numérotation automatique.
- Indication d'une valeur différente entre plusieurs composants.
- Restauration individuelle d'une propriété modifiée.
- Recherche dans les propriétés lorsque leur nombre devient important.
- Affichage des différences avec l'état enregistré.
- Prévisualisation des modifications avant application groupée.

Réserver Position aux vues physiques et Terminal aux blocs compatibles.

## 11. Terminaux et afficheurs

- Aperçu direct du résultat interprété.
- Visualisation de la valeur des variables au tick courant.
- Autocomplétion avec documentation intégrée.
- Recherche et remplacement.
- Numérotation des lignes.
- Correspondance des parenthèses et délimiteurs.
- Soulignement des erreurs de syntaxe.
- Navigation directe vers une erreur.
- Bibliothèque d'expressions courantes.
- Prévisualisation du texte dans le véritable afficheur 3D.
- Comparaison du texte initial et du texte calculé.
- Liens cliquables vers les composants sources.

## 12. Diagnostic et vérification du circuit

Ouvrir les problèmes depuis la barre d’état. Localiser les éléments concernés et distinguer conception, simulation et dessin.

- Bloc isolé · Information
- Entrée potentiellement manquante · Avertissement
- Connexion dupliquée · Avertissement
- Référence dupliquée · Avertissement
- Connexion extérieure au projet · Avertissement
- Chemin graphique non résolu · Avertissement
- Collision de blocs · Erreur
- Orientation incompatible · Erreur
- Expression de terminal invalide · Erreur
- Comportement non simulé · Information
- Cycle de simulation non démontré · Information
- Export risquant une perte de données · Erreur

## 13. Mise en plan et documentation

- Formats A4, A3, A2 et A1.
- Orientation portrait et paysage.
- Cadre et cartouche personnalisables.
- Préremplissage des informations du projet.
- Gestion des indices de révision.
- Nomenclature automatique avec quantités.
- Numérotation des feuilles.
- Renvois entre feuilles.
- Export de chaque couche sur une page indépendante.
- Vues isométriques de la construction.
- Cotation des dimensions.
- Légende automatique des symboles utilisés.
- Export PDF vectoriel.
- Export SVG monochrome pour impression.
- Choix entre thème écran et fond blanc.
- Rapport de simulation et résultats des scénarios en annexe.

## 14. Aide et accessibilité

- **F1 contextuel** depuis n'importe quelle commande ou composant.
- Manuel intégré disponible hors ligne.
- Captures annotées.
- Recherche tolérante aux accents et aux variantes de termes.
- Documentation des raccourcis clavier.
- Raccourcis personnalisables avec détection des conflits.
- Compatibilité AZERTY et QWERTY.
- Navigation complète au clavier.
- Palettes adaptées aux différents types de daltonisme.
- Localisation dans les mêmes six langues que les deux autres applications.
- Tutoriels interactifs séparés de la bibliothèque de projets.
- Exemples progressifs utilisant de véritables SMTPL.

### Exemples de tutoriels

1. Mon premier interrupteur.
2. Commander une porte.
3. Comprendre les portes logiques.
4. Construire une temporisation.
5. Créer une horloge.
6. Concevoir une mémoire.
7. Programmer un afficheur.
8. Construire un sas automatique.
9. Comprendre les rails.
10. Diagnostiquer un circuit existant.

## 15. Performances perçues

- Affichage immédiat des composants pendant le calcul du routage.
- Calcul progressif des connexions en arrière-plan.
- Annulation automatique des calculs devenus obsolètes.
- Conservation du dernier schéma valide pendant un recalcul.
- Prévisualisation simplifiée des câbles pendant un déplacement.
- Chargement différé des ressources 3D inutilisées.
- Virtualisation des grandes listes de composants.
- Virtualisation verticale des pistes de signal.
- Rendu adapté au niveau de zoom.
- Cache des résultats par révision du circuit.
- Indicateur de progression pour les gros imports.
- Possibilité d'annuler un calcul long.
- Suppression progressive de la limite actuelle de 300 connexions pour le schéma détaillé.

## Écarts et vérifications en alpha.86

- 1 et 10. Les commandes de chaque rubrique suivent la vue et la sélection. La barre d’état reprend les compteurs du schéma, la couche et son occupation, la lecture ou la position 3D.
- 11 à 20. La comparaison dispose de deux dessins synchronisés avec les écarts en surimpression. Le suivi de la copie de récupération et du dernier SMTPL généré est propre à chaque onglet et à la session en cours. Un téléchargement ne confirme pas une écriture sur disque.
- 51, 53 et 54. Le repli des schémas classique et adaptatif regroupe les contacts extérieurs dans un symbole fonctionnel. Les annotations libres et les notes attachées sont disponibles sur le schéma classique et le schéma détaillé adaptatif, y compris dans leur SVG. Les groupes imbriqués apparaissent dans Placed et dans les cadres du schéma classique. La vue adaptative utilise Placed pour replier les groupes et leur titre pour les déplier. Les poignées de redimensionnement des cadres restent propres au schéma classique.
- Section 13. Le format, les champs et le thème sont configurables. Les modèles locaux règlent les repères et le trait du cadre, la marque, la largeur de colonne et un champ libre. L’enveloppe du cartouche et le QR gardent leurs dimensions. Le téléchargement direct propose le PDF vectoriel et le PDF à 300 ppp. Les deux conservent le projet en pièce jointe, y compris au-delà de la capacité du QR.
- Section 15. Les gros imports JSON et SMTPL et le routage détaillé peuvent être interrompus. Pendant le calcul, les symboles courants et la dernière version complète sont séparés. Au-delà de 300 liaisons, Schéma détaillé affiche les symboles et ports et propose un export SVG complet. L’espacement s’adapte aux câbles. La mise en plan produit un sommaire et des feuilles de câblage point à point avec renvois aux couches. Le déplacement individuel et collectif des symboles fonctionne avec aperçu, alignement, verrouillage et annulation. Le déplacement de tronçons, le verrouillage de tracés et les points de passage sont disponibles sur le schéma détaillé. La vue d’ensemble du réseau reproduit la géométrie adaptative, groupes repliés et annotations compris. Elle suit les feuilles de câblage. Pour les formats imprimés où les repères deviennent trop petits, utiliser le détail point à point.


- 65–70. Les scénarios, assertions, lots, tables de vérité et enregistrement sont couverts dans test/scenarios-ui.test.js. La simulation physique complète des rails dépasse le banc de test.
- 79. Le déplacement 3D montre les coordonnées, le déplacement par axe et sa longueur dans web/native/runtime.js.
- 10. Fields compare les champs du bloc ciblé à la dernière sauvegarde confirmée ou à l’ouverture, avec recherche et restauration individuelle. Batch résume les modifications avant application. Le nombre de champs modifiés dépend de la vue.
- 11. Le terminal numérote les lignes, apparie les délimiteurs et permet de rejoindre le texte souligné depuis le diagnostic. Les liens résolus sont regroupés par déclencheur. Preview 3D rend une vue fixe de face du résultat sur le panneau du SDK avec les ressources natives.
- 12. Les diagnostics sont accessibles dans la barre d’état. Les collisions concernent les opérations refusées sur une cellule occupée. Le routage dépend du schéma détaillé affiché, les orientations des styles connus et la périodicité du résultat de la simulation. Voir test/problems.test.js et test/adapter.test.js.
- 14. F1 → Exercices ouvre dix parcours français et anglais sur des fichiers SMTPL indépendants de la bibliothèque. Voir test/lessons.test.js pour les trente validations, le changement d’onglet et le fichier Arkahys. Les onze parcours proposent des captures annotées. F1 suit la commande ou le bloc ciblé. Voir test/manual-context.test.js. Les contrôles sans rubrique dédiée utilisent la vue active. La vérification exhaustive par commande reste ouverte.
- Sections 13 à 15 hors liste numérotée. Les menus principaux, la lecture et les commandes statiques des formulaires disposent de six langues. Les contrôles de mise en plan et de scénarios ont été vérifiés dans les six langues à 1440 × 940. F6 et Maj+F6 parcourent les zones visibles. F10 cible Fichier ou les options 3D en mode agrandi. Les flèches parcourent les menus, les onglets et les blocs rendus. C et Maj+C utilisent le bloc ciblé. Entrée valide le raccordement ou le retrait. Ctrl+flèches déplace la sélection sur la grille ou dans X/Z. Maj+Page précédente et Maj+Page suivante changent Y en 3D. Le clavier permet la pose avec aperçu dans le canevas 3D et le déplacement des tronçons visibles via F4. La pose 3D a été testée dans Chromium avec les ressources du serveur puis hors ligne avec les fichiers locaux du jeu. Sept parcours au clavier ont été vérifiés dans les six langues. Le contrôle des autres dialogues reste ouvert. Compléter les dialogues, infobulles, descriptions, diagnostics, messages et l’aide. Le défilement vertical des signaux utilise désormais une fenêtre de 24 pistes. L’export SVG parcourt toutes les pistes numériques filtrées, dans leur ordre personnalisé, pour la page temporelle courante (500 événements au maximum).

Ce relevé est intermédiaire. Les autres critères restent à contrôler individuellement.

### Contrôles de l’espace de travail en alpha.83

Recette Chromium à 1440 × 940 dans `evidence/release-alpha83/workspace83.cjs`. Le rapport de l’édition portable se trouve dans `qualification.json`. Les contrôles portent sur le projet Rail clock.

| Critère | Vérification |
| --- | --- |
| 1 | Ouverture et repli du ruban, présence de Ajuster dans Navigation et du placement automatique dans Circuit. Les actions selon la sélection, la vue et le maintien du curseur de lecture sont vérifiés dans `test/context-ribbon.test.js` et `test/workspace-qol.test.js`. |
| 2 | Épinglage de la sauvegarde, rechargement du navigateur et retrait. |
| 3 | Ctrl+Maj+P et recherche par nom. Le test unitaire vérifie aussi le téléchargement après Entrée. |
| 4 | Changement de vue et visibilité des panneaux pour chacun des quatre profils. |
| 5 | Marges mesurées de 9, 16 et 20 px dans le panneau des composants. |
| 6 | Texte à 16 px, icône de l’accueil à 18 puis 22 px, texte ramené à 12 px avec icône toujours à 22 px. |
| 7 | Modification des deux séparateurs au clavier puis retour à la valeur de départ par double-clic. |
| 8 | Déplacement à la souris vers chaque bord, présence de l’aperçu CSS et ancrage au relâchement. |
| 9 | Tab sur le fond masque puis restaure les panneaux. Le test unitaire vérifie que les boutons et le champ de recherche conservent leur navigation habituelle. |
| 10 | Barre d’état vérifiée dans les quatre vues. Le test contextuel vérifie le changement de couche, la sélection et la progression du signal. |

### Contrôles des projets et des composants en alpha.84

La recette Chromium utilise un profil de test séparé, une fenêtre de 1440 × 940 et le modèle Arkahys. Voir `evidence/release-alpha84/logic84.cjs`, `palette84.cjs` et `qualification.json`.

| Critère | Vérification |
| --- | --- |
| 11 | Modifier le projet, attendre la sauvegarde locale, fermer la page, la rouvrir dans le même contexte et restaurer le brouillon. Le test de masquage de page et celui du stockage indisponible sont dans `test/projects.test.js`. Une fermeture forcée du processus avant écriture peut perdre les dernières modifications. |
| 12 | Après ouverture du SMTPL, la miniature du projet récent contient les deux tracés de la projection. Le test unitaire contrôle la rotation des cinq entrées. |
| 13 | La récupération conserve le nom, l’auteur, la version, la description et les compteurs de 22 blocs et 25 liaisons. |
| 14 | Le téléchargement hors ligne produit un JSON relu avec le nom de fichier normalisé. La variante s’ouvre séparément. Modifier un repère puis revenir à la source préserve le repère original. Le sélecteur de fichier du système est simulé dans le test unitaire. |
| 15 | Instantané nommé, suppression d’un bloc puis restauration du nom et des 22 blocs. |
| 16 | Comparaison graphique d’une suppression et d’une insertion avec les liaisons touchées. `test/revision-graphics.test.js` contrôle également le changement de direction et la liaison inchangée. |
| 17 | Vérification des 22 symboles dans l’aperçu, annulation sans remplacement puis ouverture. |
| 18 | Décalage de X au clavier, insertion de 22 blocs supplémentaires et annulation. Les collisions, le déplacement à la souris et les données transférées sont vérifiés dans `test/template-insertion.test.js`. |
| 19 | Classement de la variante dans une catégorie et filtrage conjoint par catégorie et favoris. |
| 20 | Copier le circuit dans un onglet vide, vérifier les 22 blocs et 25 liaisons, exporter le SMTPL puis relire les 22 symboles. Après annulation, le statut de l’export indique un décalage. Voir aussi `test/project-state.test.js` pour la distinction entre modification, récupération locale et génération SMTPL. |
| 21–22 | Favori conservé après rechargement, filtre dédié, ordre des deux dernières utilisations et remontée après réutilisation. |
| 23 | Une colonne pour la liste, deux pour la grille et trois pour la grille compacte dans le panneau par défaut. Aucun débordement horizontal mesuré. |
| 24–25 | Recherche par repère CLK2, synonyme délai et identifiant 407, surlignage du repère et du numéro, suppression séparée du mot, du filtre et de la catégorie. Recherche de la sortie écran et de la porte AND. |
| 26 | Symbole SVG du délai dans le schéma et image de l’inventaire natif chargée comme fond en 3D avec le serveur. Le contrôle hors ligne de la palette ne charge pas les textures du jeu. |
| 27–28 | Infobulle du délai avec durée et exemple dirigé, ouverture des détails et affectation de la touche 3 en construction. `test/palette.test.js` vérifie les autres familles et les restrictions de pose. |

### Contrôles de navigation, schéma et groupes en alpha.85

`evidence/release-alpha85/logic85.cjs` et `edit85.cjs` utilisent Rail clock dans Chromium à 1440 × 940. Le fichier `qualification.json` distingue les deux parcours et les deux éditions. Les vérifications supplémentaires ci-dessous utilisent les tests du dépôt.

| Critère | Vérification |
| --- | --- |
| 29 | Saisie du rectangle hors centre sans saut, déplacement mesuré en fonction de l’échelle. `test/navigation.test.js` vérifie les marges, le clic hors rectangle, la molette, les flèches et les tracés. |
| 30–31 | Recherche de OR18 par Ctrl+F puis cadrage par F. Les limites de la sélection multiple sont testées dans `test/navigation.test.js`. |
| 32–33 | Rectangle avec Maj, inclusion de gauche à droite, traversée en sens inverse, retrait avec Alt et ajout avec Ctrl. |
| 34 | Sur OR18, quatre symboles et quatre liaisons visibles en isolation. Le test vérifie deux entrées et deux sorties sans modification du document. |
| 35–36 | Signet nommé puis historique arrière et avant avec contrôle de la position, de la largeur du dessin et du mode d’isolation. |
| 37–38 | Menu clavier sur OR18, localisation dans Couches, retour au schéma et vérification du cadrage après changement de vue. Les caméras 3D utilisent le double de test dans `test/navigation.test.js`. |
| 39 | `test/repeated-branches.test.js` contrôle les quatre étages, les 25 liaisons sans pont et la stabilité du placement. `test/schematic-editing.test.js` traite les boucles et symboles fixes. |
| 40–41 | Grille, Alt et guides dans `test/schematic-editing.test.js`. Alignement et espacement sans déplacement physique dans `test/navigation.test.js`. |
| 42 | `test/incremental-routing.test.js` vérifie les tracés conservés, les obstacles ajoutés ou retirés et la réutilisation des canaux libres. Une nouvelle tentative globale reste possible en cas de conflit. |
| 43–45 | Déplacement de tronçon dans `test/incremental-routing.test.js` et recette alpha.82. Point imposé dans un obstacle, avertissement rouge avec repères, annulation et verrous de câble et de symbole dans Chromium. |
| 46–48 | Glisser de OR18 à NOT11, aperçu et vérification de la direction. Menu de câble, sélection des extrémités, suppression et annulation. Insertion avec aperçu de trois repères puis 23 blocs et 26 liaisons, annulation à 22 et 25. |
| 49–51 | Groupe de deux extrémités avec nom, couleur et note, agrandissement puis ajustement du cadre et repli. `test/circuit-groups.test.js` vérifie le déplacement et les interfaces exposées, `test/adaptive-groups.test.js` les cas adaptatifs. |
| 52 | Enregistrement du groupe en bibliothèque, réinsertion avec deux cadres et 24 blocs, puis annulation. |
| 53–54 | Note attachée à OR18 et accès aux deux membres par l’arbre. Les notes libres et les ancrages sont vérifiés dans `test/annotations.test.js`. Les contrôles du parcours Chromium portent sur un seul niveau. |

### Contrôles des signaux, scénarios et vues physiques en alpha.86

Les scripts `logic86.cjs` et `native86.cjs` sont conservés dans `evidence/release-alpha86`. La recette Chromium utilise une fenêtre de 1440 × 940. La 3D hors ligne utilise une sélection locale des ressources de jeu. Aucun fichier du jeu ne fait partie de la livraison.

| Critère | Vérification |
| --- | --- |
| 55–57 | Épingler RL6 et OR21, filtrer les sondes, inverser les deux pistes à la souris puis filtrer uniquement la sélection. |
| 58–59 | Sur une boucle NOT et délai déclenchée par un interrupteur, le délai présente un seul front montant enregistré. Mesure automatique de 28 ticks, 50 % à l’état haut et 0,9653 Hz. A et B isolent 14 ticks puis leur effacement restaure la mesure automatique. Le test unitaire couvre aussi deux impulsions par cycle, des durées irrégulières et des données incomplètes. |
| 60–62 | Dans Rail clock, aller au premier changement de OR21 puis revenir de l’événement 2 à son origine 1. Sur le délai, arrêt avant le front montant, le front descendant puis une écriture ON. Le parcours des causes plus profondes est testé dans `test/trace-review.test.js`. |
| 63–64 | Figer le signal puis modifier l’entrée pour faire apparaître des différences. Rail clock distingue les 8 étapes initiales et les 56 étapes du cycle. La boucle temporisée revient à la phase périodique sans dépasser 8 événements enregistrés. |
| 65–67 | Porte ET avec entrées programmées aux ticks 1 et 2, état attendu au tick 4. Télécharger, relire et rejouer le scénario après suppression d’une entrée. Comparer le contrôle réussi avec l’échec attendu. |
| 68–70 | Table ET complète avec sorties 0, 0, 0, 1. Lancement de deux fichiers en série et vérification des deux résultats. Enregistrement de la commande manuelle SW1. |
| 71–73 | Clic sur une face du cube puis six projections orthographiques et retour en perspective. Coupes passant par SPD1 sur X, Y, Z avec 3, 22 et 6 blocs visibles. La parité détaillée avec Block Editor reste à comparer. |
| 74–75 | Déplacer SPD1 d’une couche dans une copie temporaire. Afficher les 21 blocs adjacents, annuler, prévisualiser une rotation Y puis appliquer et annuler une symétrie X. `test/circuit-edits.test.js` vérifie les orientations des sept styles natifs. |
| 76–77 | `test/workbench.test.js` vérifie le refus d’une collision, le décalage d’une sélection et une matrice de deux rangées. Le tracé d’un rectangle vide, distinct d’une matrice remplie, reste à traiter. |
| 78–80 | Quatre flèches de rails dans la vue native. Le filtre logique garde 17 blocs, représente les 5 autres en fantômes et masque les flèches. Le calcul du déplacement est dans `web/native/runtime.js`. Un contrôle visuel de la direction de chaque flèche et de la valeur temporaire du déplacement reste à faire. |

### Construction et vérifications complémentaires en alpha.87

Les trois parcours Chromium de `evidence/release-alpha87` utilisent la version serveur et le fichier autonome avec les ressources locales du jeu pour la 3D.

| Critère | Résultat et limites |
| --- | --- |
| 71–73 | Les six faces du cube portent les mêmes axes signés que dans Block Editor. Le cube suit la caméra. Logic recadre en projection orthographique sur les blocs visibles. Block Editor conserve la distance à l’objet et masque sa grille en vue de dessous. Les comportements de cadrage diffèrent. |
| 76–77 | Un obstacle nommé Core en (1,0,1) bloque le remplissage 3 × 3. Le contour laisse Core intact, crée sept copies et s’annule en une fois. Le test de commande couvre aussi 5 × 4, une seule rangée et deux colonnes. |
| 78–79 | Quatre indicateurs de rail sur Rail clock. Sur le projet à deux blocs, le glissement en vue de dessus affiche Δ (1,0,1), 1,41 bloc et le refus. La destination (1,0,0) affiche 1,00 bloc et permet le dépôt. L’indication disparaît au relâchement. Le repère de l’obstacle figure dans le dialogue de transformation. |
| 10 | Sélection de CLK2, NOT10 et OR18, aperçu de Stage10, application puis annulation. Aucun champ physique dans le schéma. Les actions sur un sous-ensemble compatible, les valeurs mixtes et la restauration individuelle sont vérifiées dans `test/selection-inspector.test.js`. |
| 11 | La démo Display interprète une expression avec gain et affiche 24. Ctrl+F et le remplacement donnent 12. Ctrl+Entrée applique le texte. Les autres contrôles sont dans `test/display-workspace.test.js`, `test/terminal-editor.test.js` et `test/terminal-syntax.test.js`. |
| 12 | Ouverture depuis la barre d’état et filtrage du panneau. Les cas de diagnostic sont exercés séparément dans `test/problems.test.js`. |
| 13 | Les quatre formats A4 à A1 gardent les 25 liaisons et les quatre repères de centrage de Rail clock, sans second rectangle extérieur. Cette vérification porte sur l’aperçu. Les tests de format et d’export sont dans `test/drawing.test.js`, `test/drawing-templates.test.js` et `test/vector-pdf.test.js`. |
| 14 | Les six libellés du contour sont distincts et le dialogue tient dans la largeur à 1440 × 940. La traduction exhaustive des contenus et le contrôle clavier de chaque dialogue restent ouverts. |
| 15 | `test/progress.test.js` vérifie les imports, l’annulation, le remplacement des tâches et le routage progressif. `test/large-views.test.js` vérifie les fenêtres de rendu et l’export des pistes filtrées. Le calcul du contour parcourt uniquement les emplacements du pourtour. |

#### Navigation au clavier

Dans `keys87.cjs`, le test place le focus sur la commande, ouvre avec Entrée et ferme avec Échap. Il contrôle la présence du focus dans la fenêtre ouverte, le retour à la commande et la largeur du contenu. Les neuf parcours concernent l’ajout de bloc, les signets, le manuel, la duplication, le regroupement, la transformation en vue Couches, les scénarios, la trace et les raccourcis. Les 54 combinaisons par édition passent dans Chromium à 1440 × 940. Ce test n’établit pas à lui seul que chaque commande est accessible depuis le début de la page avec Tab.

Le contrôle des chaînes statiques des dialogues hors manuel et sélecteur de langue (`audit.mjs`) relève uniquement LOGIC et six dimensions en mm hors catalogue. Les chaînes construites lors de l’exécution demandent un contrôle distinct.

### Aide multilingue et contexte F1 en alpha.88

Le manuel suit par défaut la langue de l’atelier. Un choix dans F1 reste enregistré indépendamment. Auto rétablit le suivi. La recherche inclut les étapes et descriptions dans la langue active. Le contenu des projets et les expressions à saisir restent inchangés.

- `evidence/release-alpha88/logic88.cjs` parcourt les 109 entrées en anglais, français, allemand, espagnol, russe et japonais. Chromium vérifie la présence des titres, les trois étapes de chaque parcours et exercice, les débordements horizontaux dans la liste et la fiche à 1440 × 940, les légendes du schéma, la recherche et la persistance du choix. Les captures elles-mêmes conservent la langue de prise de vue.
- L’exercice allemand du premier interrupteur est ouvert dans un nouvel onglet. La première vérification refuse l’état initial puis valide le passage de SW1 à ON après calcul. Les trente conditions des dix exercices restent vérifiées dans `test/lessons.test.js`.
- `evidence/release-alpha88/context88.cjs` déclenche F1 sur les 67 commandes de la palette ou leur bouton d’épinglage quand elles sont désactivées. Le contrôle compare Schéma, Couches et Signaux. 49 commandes ouvrent une rubrique stable et 18 suivent le guide de la vue active. Les 22 blocs de Rail clock ouvrent la rubrique des symboles. Ce contrôle par événement synthétique porte sur la résolution de l’aide, pas sur l’ordre de tabulation.

Les 18 commandes générales ont aussi leur propre explication au-dessus du guide de la vue. Le contrôle `test/manual-context.test.js` vérifie les 108 variantes, le changement de langue dans le dialogue ouvert et l’absence de consigne résiduelle en passant à un composant.

#### Fenêtres secondaires

`dialogs88.cjs` vérifie l’entrée dans dix dialogues, Tab puis Échap, en anglais sur serveur et hors ligne. Les déclencheurs de l’annotation et des commandes de câbles passent par le menu contextuel. Les câbles sont ciblés au pointeur. Le fichier Arkahys est fourni au sélecteur d’import. Cette recette ne démontre donc pas une utilisation intégrale au clavier.

Les fenêtres couvrent les plans, les détails d’un composant, le schéma précédent, l’annotation, la couleur et l’insertion sur câble, l’aperçu SMTPL, la catégorie, la comparaison et le terminal étendu. Dans le schéma précédent, Tab passe par la barre du navigateur avant de retrouver l’unique bouton. Après Échap, le focus revient au canevas si le calcul a déjà masqué la commande d’ouverture. La recette de la fiche composant attend le chargement du catalogue natif. La perte de focus pendant son remplacement a été corrigée en alpha.89.

### Contrôle des sections 10 à 15 en alpha.89

Les références ci-dessous indiquent les tests du dossier `test/`. Les observations de navigateur concernent Chromium sur serveur et en édition autonome. Elles ne constituent pas une certification sur tous les navigateurs.

| Section | Parcours contrôlé | Limite ou condition |
| --- | --- | --- |
| 10 | `selection-inspector.test.js` couvre les champs communs, les valeurs mixtes, le filtre par type, les orientations, les conflits, l’aperçu et l’annulation du renommage. Le navigateur conserve le préfixe et les quatre délais visés pendant un changement de langue. | La couche fixe Y. L’activation concerne uniquement les entrées compatibles. |
| 10 | Le même fichier vérifie la recherche dans les écarts, la restauration champ par champ et les blocs créés depuis la sauvegarde. | Le point de comparaison est l’ouverture ou la dernière sauvegarde confirmée. |
| 11 | `terminal-editor.test.js` et `display-workspace.test.js` contrôlent les complétions, les lignes, les paires, les diagnostics liés au curseur, les extraits, le remplacement, les variables, le texte calculé et les liens. Le navigateur complète [ADD] puis rejoint le caractère fautif de [DEL]x. | L’essai local reste distinct du texte joué. La prévisualisation 3D de face nécessite les ressources du jeu. |
| 12 | `problems.test.js` et `adapter.test.js` couvrent les défauts de structure, de liaison, de dessin, d’expression, de simulation et d’export. La recherche retrouve les cinq avertissements du contrôleur et des rails dans six langues, puis localise RL12. | Une collision correspond au refus de la pose ou du déplacement. Les codes et les détails techniques originaux restent consultables. |
| 13 | `drawing.test.js`, `drawing-templates.test.js`, `layer-paper.test.js`, `paper-links.test.js` et `vector-pdf.test.js` couvrent formats, orientations, modèles, révisions, nomenclature, renvois, couches cotées, isométrie, légende, PDF et annexes. | Le portrait A3 à A1 requiert l’orientation personnalisée. Une couche très étendue peut occuper plusieurs feuilles. |
| 14 | `shortcuts.test.js`, `vision.test.js`, `manual-context.test.js`, `keyboard-navigation.test.js` et `lessons.test.js` couvrent conflits, profils visuels, aide, navigation et exercices. | Vérifier les claviers physiques AZERTY et QWERTY. Le menu de câble après F4 est corrigé en alpha.90. Des messages dynamiques restent en anglais. |
| 15 | `progress.test.js`, `incremental-routing.test.js` et `adaptive-move.test.js` couvrent le calcul progressif, les symboles immédiats, le dernier résultat, l’annulation, les aperçus et les imports. | Le cache du schéma terminé suit le document courant. Les trajets réutilisables du calculateur sont conservés séparément. |
| 15 | `large-views.test.js` et `network.test.js` couvrent les pistes visibles, les couches éloignées, le rendu selon le zoom et les liaisons parallèles au-delà de 300. La liste des blocs placés utilise une fenêtre au-delà de 60 entrées. | Le moteur de rendu 3D est initialisé à la demande. Sur serveur, le catalogue de textures charge déjà le paquet partagé au démarrage. |

La recette `evidence/release-alpha89/logic89.cjs` applique les quatre profils de vision au schéma et vérifie les 22 repères. Dans le plan monochrome de Rail clock, elle vérifie les cotes, les 22 blocs et les directions +X, +Z, −Z et −X dans l’aperçu, puis les blocs et directions du SVG téléchargé. Elle contrôle les trois pages et la présence de la pièce jointe dans le PDF vectoriel. La restauration du contenu relève des tests de plan.

### Raccordement et langue en alpha.90

- Le test de deux liaisons indépendantes dans `test/incremental-routing.test.js` ouvre la seconde, vérifie ses repères, enregistre un point sur elle seule et annule. Il vérifie également la suppression ciblée de la première, l’insertion, la reprise d’une prévisualisation avec Échap et le retour du point au mode tronçon.
- Dans Rail clock, `logic90.cjs` retrouve RL7 → OR18 par F4 et Maj+F10, ouvre la couleur et l’insertion au clavier, déplace un point puis annule. Les six langues sont contrôlées dans Chromium. Le test vérifie les intitulés de redimensionnement et les infobulles du curseur.
- `test/language.test.js` conserve le filtre CLK et la ligne de connexion au changement de langue. `test/selection-inspector.test.js` laisse les deux dernières entrées sur 202 dans le volet ouvert et vérifie leur pagination en français.
- Le contrôle des messages dynamiques porte sur les parcours ci-dessus. Il ne garantit pas la traduction des messages d’erreur techniques, du contenu du jeu ni de tous les textes construits à la volée.

### Contrôle de livraison en alpha.91

Le fichier [scope.json](../evidence/release-alpha91/scope.json) relie les demandes 1 à 80 aux observations de recette, à la version des essais navigateur et aux suites de tests correspondantes. Les résultats des anciennes versions restent identifiés par date de livraison dans leur dossier. Le nombre de lignes de cet index ne mesure pas un taux de réussite. Les critères complémentaires des sections 10 à 15 figurent dans les tableaux précédents.

- **71–73**. Les six faces utilisent les axes de Block Editor. Le changement de face conserve la distance, le centre de travail et le zoom orthographique. La grille disparaît sous le plan et revient au-dessus. Logic garde le point visé dans le circuit, alors que Block Editor cible l’origine du bloc unique. Ajuster recadre toute la construction. Le test du moteur déplace d’abord le centre vers un deuxième bloc puis contrôle la direction et la distance sur les six faces.
- **14, langues et raccourcis**. Dans les quatre vues sur serveur et sans réseau, la recette vérifie les noms accessibles du schéma, du chronogramme, du plan de couche et du cube. Elle contrôle également la règle, les bulles de lecture et d’annulation, le séparateur et le curseur. Le test de langue utilise un projet intitulé SIGNALS et un repère Loop pour détecter une traduction accidentelle de contenu utilisateur. Le test de raccourcis conserve Ctrl+Maj+Q lors du changement de langue.
- **14, fenêtres**. Les parcours 83, 87 et 88 couvrent l’ouverture des 24 dialogues actuels. Les contrôles 89 et 90 complètent le retour au composant et les opérations sur câble. Le contrôle 91 couvre les légendes SVG et les vues. Les captures du manuel conservent leur texte d’origine. Les noms du jeu, identifiants, expressions et détails de diagnostic bruts sont conservés.
- **15, grandes vues**. Le test de la feuille de câblage vérifie le changement de langue sans perte du filtre de sortie ni du bloc de la seconde page. Le test de l’atlas parcourt les 7 753 liaisons du fichier de mémoire.

### Messages techniques en alpha.92

Les contrôles de langue couvrent les erreurs littérales du navigateur et les identifiants de diagnostic du code maintenu. La recette vérifie le refus d’un tick négatif et le détail des contacts de rail. La traduction conserve les repères et les valeurs des paramètres. Les rapports JSON gardent le message source pour le diagnostic. Les erreurs externes inconnues reçoivent une explication localisée, avec le détail brut dans la console.
