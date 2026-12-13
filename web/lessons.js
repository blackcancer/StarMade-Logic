/** @fileoverview Native practice circuits. Each check reads the live project and playback cursor. */
import {files} from './lesson-files.js';
export const bytes=id=>Uint8Array.from(atob(files[id]),ch=>ch.charCodeAt(0));
const linked=(source,target)=>s=>s.doc.getEdges().some(e=>e.controllerId==='n'+source&&e.targetId==='n'+target);
const activate=['#sim-toggle','In Signal, turn SW1 on. It is already selected.','Dans Signal, active SW1. Il est déjà sélectionné.',s=>s.on(1)];
const signals=['[data-view=timeline]','Open Signals to compare the lanes.','Ouvre Signaux pour comparer les pistes.',s=>s.view==='timeline'];
export const lessons=[
 ['switch','01 · My first switch','01 · Mon premier interrupteur',activate,
  ['#sim-cursor','Advance to the end of the recording. SW2 should follow SW1.','Avance en fin de lecture. SW2 doit suivre SW1.',s=>s.on(2)],
  ['#diagram','Select SW2. Its input receives the state of SW1.','Sélectionne SW2. Son entrée reçoit l’état de SW1.',s=>s.pick===2]],
 ['door','02 · Control a door','02 · Commander une porte',activate,
  ['#sim-cursor','Move to the last step. Both adjoining door blocks turn on.','Va à la dernière étape. Les deux blocs de porte contigus s’activent.',s=>s.on(2)&&s.on(3)],
  ['#diagram','Select U3. Only U2 is wired. The door collection propagates the change.','Sélectionne U3. Seul U2 est câblé. La porte transmet le changement à ses blocs voisins.',s=>s.pick===3]],
 ['gates','03 · AND and OR','03 · Portes ET et OU',activate,
  ['#sim-cursor','Go to the last step. With SW1 alone OR4 turns on while AND3 stays off.','Va à la dernière étape. Avec SW1 seul, OR4 s’active et AND3 reste inactif.',s=>s.on(4)&&!s.on(3)],
  ['#diagram','Select SW2, turn it on too and seek to the end. Both gates should be on.','Sélectionne SW2, active-le également puis va à la fin. Les deux portes doivent être actives.',s=>s.on(3)&&s.on(4)]],
 ['delay','04 · Build a delay','04 · Construire une temporisation',
  ['#diagram','Select CLK2, press C and select SW3 to wire the delayed output.','Sélectionne CLK2, appuie sur C puis sélectionne SW3 pour câbler la sortie temporisée.',linked(2,3)],
  ['#diagram','Select SW1 and turn it on in Signal.','Sélectionne SW1 et active-le dans Signal.',s=>s.on(1)],
  ['#sim-cursor','Advance until SW3 turns on. CLK2 waits 14 ticks before forwarding the input.','Avance jusqu’à l’activation de SW3. CLK2 attend 14 ticks avant de transmettre le signal.',s=>s.time===14&&s.on(3)]],
 ['clock','05 · Build an oscillator','05 · Créer une horloge',
  ['#diagram','Select CLK3, press C and select NOT2 to close the feedback loop.','Sélectionne CLK3, appuie sur C puis sélectionne NOT2 pour fermer la boucle.',linked(3,2)],
  ['#diagram','Select SW1 and turn it off to release the oscillator.','Sélectionne SW1 et désactive-le pour lancer l’oscillateur.',s=>s.period===28],
  ['[data-view=timeline]','Open Signals and seek to tick 28. Each inversion takes 14 ticks. Two inversions restore the starting phase.','Ouvre Signaux et va au tick 28. Deux inversions de 14 ticks ramènent la phase de départ.',s=>s.view==='timeline'&&s.time===28]],
 ['memory','06 · Remember a pulse','06 · Mémoriser une impulsion',
  ['#diagram','Select FF2, press C and select SW3 to read the stored bit.','Sélectionne FF2, appuie sur C puis sélectionne SW3 pour lire le bit mémorisé.',linked(2,3)],
  ['#diagram','Select the momentary button SW1 and press it in Signal.','Sélectionne le bouton poussoir SW1 et appuie dessus dans Signal.',s=>s.on(1)],
  ['#sim-cursor','Seek to the end. SW1 has reset, but FF2 and SW3 retain the pulse.','Va à la fin. SW1 est relâché, mais FF2 et SW3 gardent la mémoire de l’impulsion.',s=>!s.on(1)&&s.on(2)&&s.on(3)]],
 ['display','07 · Program a Display','07 · Programmer un afficheur',
  ['#diagram','Select DISP2 beside SW1 and open Terminal.','Sélectionne DISP2 à côté de SW1 et ouvre Terminal.',s=>s.pick===2&&s.tab==='terminal'],
  ['#terminal-panel','Under Display text enter [ADD] GO and apply the text.','Dans Display text, saisis [ADD] GO puis applique le texte.',s=>s.doc.initialText('n2')==='[ADD] GO'],
  ['#diagram','Select SW1 and turn it on. DISP3 should read Status: GO.','Sélectionne SW1 et active-le. DISP3 doit afficher Status: GO.',s=>s.text==='Status: GO']],
 ['airlock','08 · Automatic airlock','08 · Sas automatique',activate,
  ['#sim-cursor','Stop at step 5. The first door U3 has closed. U5 is still closed.','Arrête-toi à l’étape 5. La première porte U3 s’est fermée. U5 reste fermée.',s=>s.step===5&&!s.on(3)&&!s.on(5)],
  ['#sim-cursor','Advance to tick 14 until U5 opens. U3 must stay closed.','Avance au tick 14 jusqu’à l’ouverture de U5. U3 doit rester fermée.',s=>s.time===14&&s.on(5)&&!s.on(3)]],
 ['rails','09 · Rail contacts','09 · Comprendre les rails',
  ['#diagram','Select RL7, one of the four rails controlled by SPD1.','Sélectionne RL7, l’un des quatre rails commandés par SPD1.',s=>s.pick===7],signals,
  ['#sim-cursor','Seek to step 8, the start of the repeating interval. The 56-step cycle describes contacts, not physical speed.','Place le curseur à l’étape 8, début de la boucle de 56 étapes. Elle décrit les contacts sans mesurer la vitesse physique.',s=>s.step===8&&s.length===56]],
 ['repair','10 · Diagnose a missing input','10 · Diagnostiquer une entrée manquante',
  ['#problem-status','Open Problems in the status bar and locate NOT2 via W_MISSING_INPUT.','Ouvre les problèmes dans la barre d’état et retrouve NOT2 via W_MISSING_INPUT.',s=>s.pick===2&&s.issue==='W_MISSING_INPUT'],
  ['#diagram','Select SW1, press C and click NOT2 to supply its missing input.','Sélectionne SW1, appuie sur C puis clique sur NOT2 pour alimenter son entrée.',linked(1,2)],
  ['#diagram','Turn SW1 on and advance to the end. NOT2 now turns SW3 off.','Active SW1 et avance à la fin. NOT2 désactive maintenant SW3.',s=>s.on(1)&&!s.on(2)&&!s.on(3)]]
];
