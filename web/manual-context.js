/** @fileoverview Context routing for commands and controls, plus annotated screenshot captions. */
const groups={
 drawing:'drawing build-dossier open-plan open-camera blocks-csv links-csv svg',
 problems:'problems problem-status next-problem prev-problem',
 display:'demo terminal-tab sim-text-input sim-text-send display-expand',
 timeline:'scenarios sim-export trace-review probe-pin signal-cause',
 playback:'sim-run sim-pause sim-step sim-prev sim-reset sim-toggle sim-cursor sim-breakpoint break-condition',
 groups:'group-selection copy-selection paste-selection duplicate-selection insert-circuit preview-template',
 project:'save-project save-as save-template new new-tab close-tab next-project prev-project open-project open-template projects project-home project-settings',
 wire:'add wire unwire wire-mode',
 native:'rotate-brush rotate-back held-block native-expand native-palette-toggle native-inspector-toggle native-focus native-options native-links native-choose native-retry palette-load-assets',
 layer:'position-tab layer-select layer-adjacent',
 schematic:'auto-layout arrange-selection align-row align-column space-x space-y lock-symbols toggle-map'
};
const byAction=new Map(Object.entries(groups).flatMap(([topic,ids])=>ids.split(' ').map(id=>[id,topic])));
const areas=[
 ['drawing','#drawing-dialog'],['problems','#problem-dialog'],['display','#display-dialog,#terminal-panel,#display-runtime,#display-relations'],
 ['timeline','#signal-lab,#trace-dialog,#scenario-dialog,#signal-details'],['playback','.simulation-toolbar,.runtime-panel'],
 ['groups','#patterns,#group-dialog,#group-tree,#preview-dialog'],['project','#file-menu,#projects-dialog,#project-dialog,#category-dialog,#save-as-dialog,#project-tabs'],
 ['wire','[data-inspector=links],[data-panel=links],#splice-dialog,#wire-colour-dialog,[data-wire],#add-dialog'],
 ['layer','#layer-control,#physical-position'],['native','#native-panel,#brush-controls']
];
export function context(target,view,hint){
 const control=target.closest('button,input,textarea,select,summary,[role=menuitem]');
 if(!control)return {topic:view};
 const {command,run,pin,helpAction,view:tab}=control.dataset;
 const id=control.closest('#shortcut-dialog')?document.getElementById('shortcut-command').value:command||run||pin||helpAction||control.id;
 const source=document.getElementById(id)||control;
 const topic=byAction.get(id)||tab||areas.find(([,selector])=>source.closest(selector))?.[0]||view;
 const key=hint(id);
 const name=control.getAttribute('aria-label')||control.dataset.tooltip||control.title||control.placeholder||control.textContent.trim()||control.labels?.[0]?.textContent.trim()||id;
 return {topic,id,name:name.split(' · '+key)[0],key};
}

export const aliases={
 schematic:'diagram schématique schema routage routing symbole symboles',project:'sauvegarde sauvegarder fichier projets importer ouvrir enregistrer save import autosave',
 wire:'câblage cabler raccordement raccorder relier branchement connecteur connexion connexions fil fils wires wiring pin port',
 groups:'motif duplication groupe sous-circuit subcircuit copier coller fragments',layer:'calques couches étage floor layers slice',
 native:'construction construire caméra déplacer rotation rotate build voxel',timeline:'chronogramme courbes pistes transitions sondes oscilloscope waveforms timing',
 playback:'simulation tick ticks lecture rejouer pause précédent suivant replay',display:'afficheur écran programmation texte syntaxe autocomplétion terminal',
 problems:'déboguer débogage debugger debug diagnostics erreurs warnings anomalies',drawing:'cartouche feuille plan imprimer impression papier print qr code',
 not:'inverter inverseur non',and:'et conjonction',or:'ou disjonction',delay:'timer délai tempo temporisateur retard clk',activation:'switch interrupteur levier',
 'flip-flop':'bascule mémoire latch',button:'bouton poussoir impulsion',door:'porte sas airlock'
};
const captions={
 schematic:[['Controller','Outgoing links'],['Contrôleur','Connexions en sortie']],
 project:[['Blank tab','Search local projects'],['Onglet vierge','Recherche locale']],
 wire:[['OR18','Connected block'],['OR18','Bloc raccordé']],
 groups:[['Repeated circuits','Export branch'],['Circuits répétés','Exporter la branche']],
 layer:[['Layer height','Position and orientation'],['Hauteur de couche','Position et orientation']],
 native:[['Camera cube','Section mode'],['Cube de navigation','Mode de coupe']],
 playback:[['Next step','Breakpoint'],['Étape suivante','Point d’arrêt']],
 timeline:[['Pin a probe','Find the cause'],['Épingler une sonde','Retrouver la cause']],
 display:[['Source command','Test result'],['Commande source','Résultat du test']],
 problems:[['Search findings','Locate a block'],['Filtrer les résultats','Localiser un bloc']],
 drawing:[['Drawing number','Download PDF'],['Numéro de plan','Télécharger le PDF']]
};
export function capture(id,tr){
 const [en,fr]=captions[id],labels=en.map((text,i)=>tr(text,fr[i]));
 const element=tag=>document.createElement(tag);
 const figure=element('figure'),caption=element('figcaption'),button=element('button'),image=element('img');
 figure.className='manual-capture';
 image.alt=labels.join(' · ');
 image.src=globalThis.STARMADE_LOGIC_HOST?.manual?.[id]??'/web/manual/'+id+'.svg';
 image.width=1366;image.height=800;
 button.setAttribute('aria-label',tr('Toggle full size screenshot','Agrandir ou réduire la capture'));
 button.setAttribute('aria-pressed','false');
 button.onclick=()=>button.setAttribute('aria-pressed',String(figure.classList.toggle('expanded')));
 button.append(image);
 labels.forEach((text,i)=>{
  const label=element('span'),number=element('strong');
  number.textContent=String(i+1);label.append(number,' '+text);caption.append(label);
 });
 figure.append(button,caption);
 return figure;
}

export const functions={
 and:['All inputs must be ON for the output to be ON.','La sortie s’active quand toutes les entrées sont actives.'],
 or:['One active input is enough to enable the output.','Une seule entrée active suffit à activer la sortie.'],
 not:['Inverts the input. Connect a switch and change its state to see the opposite output.','Inverse le signal. Relie un interrupteur et change son état pour voir la sortie opposée.'],
 delay:['Forwards the last input after 14 ticks. A newer event replaces the pending event.','Transmet la dernière entrée après 14 ticks. Un nouvel événement remplace celui en attente.'],
 'non-repeating-delay':['Delays one pulse by 14 ticks and prevents it from repeating in the same chain.','Retarde une impulsion de 14 ticks et évite sa répétition dans la même chaîne.'],
 'flip-flop':['Each ON event toggles the stored bit. OFF leaves it unchanged.','Chaque événement ON inverse le bit mémorisé. OFF le laisse inchangé.'],
 wireless:['Connects paired modules across entities. The remote entity is outside this project.','Relie deux modules associés. L’entité distante est extérieure au projet.'],
 random:['Generates a random state. Logic uses a repeatable sequence for testing.','Produit un état aléatoire. Logic utilise une séquence reproductible pour les tests.'],
 step:['Activated by a character stepping on the plate in game.','S’active en jeu quand un personnage marche sur la plaque.'],
 'area-controller':['Defines which volume an area trigger monitors.','Définit le volume surveillé par un déclencheur de zone.'],
 sensor:['Checks a linked system when triggered and reports through an adjacent activation block.','Contrôle un système lié sur déclenchement et transmet le résultat à un bloc d’activation adjacent.'],
 activation:['Holds its ON or OFF state. Change it in Signal to recompute the full recording.','Conserve son état ON ou OFF. Modifie-le dans Signal pour recalculer tout l’enregistrement.'],
 button:['A press starts a pulse. The standard #666 button resets after 14 ticks.','Un appui émet une impulsion. Le bouton standard #666 se relâche après 14 ticks.'],
 area:['Detects an entity inside a configured zone in game.','Détecte en jeu la présence d’une entité dans une zone définie.'],
 display:['Place a source display beside the trigger. Wire the trigger to the destination and test the command in Terminal.','Place un afficheur source près du déclencheur. Relie le déclencheur à la destination et teste la commande dans Terminal.'],
 remote:['Controls a configured destination in game.','Commande une destination configurée en jeu.'],
 'logic-beam':['Transfers an activation signal in game.','Transmet un signal d’activation en jeu.'],
 rail:['Orientation sets travel direction. The preview steps through contacts without predicting travel time.','L’orientation fixe le sens de déplacement. La prévisualisation suit les contacts sans prédire les temps de trajet.'],
 docker:['Docking depends on the attached entity in game.','L’amarrage dépend de l’entité attachée en jeu.'],
 'rail-cw':['Turns the attached entity clockwise.','Fait tourner l’entité attachée dans le sens horaire.'],
 'rail-ccw':['Turns the attached entity counterclockwise.','Fait tourner l’entité attachée dans le sens antihoraire.'],
 'rail-axis':['Inspect the rotation axis and orientation in the layer plan.','Vérifie l’axe de rotation et l’orientation dans le plan de couche.'],
 'rail-mass':['Reduces the slowdown caused by heavy loads on the rail.','Réduit le ralentissement du rail sous une charge élevée.'],
 'rail-speed':['Controls linked rails. Contact steps do not determine the physical speed.','Commande les rails liés. Les étapes de contact ne déterminent pas la vitesse physique.'],
 pickup:['Automatic docking requires a Pickup Area module next to this rail.','L’amarrage automatique exige un module Pickup Area adjacent à ce rail.'],
 shootout:['Releases an entity from a rail system in game.','Éjecte une entité du réseau de rails en jeu.'],
 'rail-load':['Loads cargo in game.','Charge les marchandises en jeu.'],
 'rail-unload':['Unloads cargo in game.','Décharge les marchandises en jeu.'],
 door:['Activation propagates to adjoining door blocks through shared faces.','L’activation se propage aux blocs de porte qui partagent une face.'],
 forcefield:['Check neighbouring door and field blocks when testing activation.','Vérifie les blocs de porte et de champ voisins lors des essais d’activation.'],
 lamp:['Use a light as a visual output for a signal in game.','Utilise une lampe pour visualiser un signal en jeu.']
};

export const names={
 and:'Porte ET',or:'Porte OU',not:'Inverseur',delay:'Temporisation','non-repeating-delay':'Temporisation non répétitive','flip-flop':'Bascule',
 wireless:'Sans fil',random:'Aléatoire',step:'Plaque de pression','area-controller':'Contrôleur de zone',sensor:'Capteur',activation:'Module d’activation',button:'Bouton',area:'Zone',display:'Afficheur',remote:'Commande à distance','logic-beam':'Faisceau logique',rail:'Rail',docker:'Amarrage','rail-cw':'Rotation horaire','rail-ccw':'Rotation antihoraire','rail-axis':'Axe de rail','rail-mass':'Masse sur rail','rail-speed':'Vitesse du rail',pickup:'Collecteur',shootout:'Éjecteur','rail-load':'Chargement','rail-unload':'Déchargement',door:'Porte',forcefield:'Champ de force',lamp:'Lampe'
};
