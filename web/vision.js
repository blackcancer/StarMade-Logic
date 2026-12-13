/** @fileoverview Screen-only alternatives to the default StarMade selection and signal colours. */
export const profiles={
 protanopia:{on:'#ffe271',off:'#91bdfd',selected:'#ffd573',controlled:'#72dbff',wires:['#ffd573','#84cbff','#f2ebff','#c6a9ff','#a2e8de']},
 deuteranopia:{on:'#83e9ff',off:'#efb99b',selected:'#ffcc76',controlled:'#81ceff',wires:['#78c9ff','#ffd570','#c9afff','#ffe4cd','#94ecf1']},
 tritanopia:{on:'#67f0de',off:'#ffb3cf',selected:'#ffb3cf',controlled:'#67f0de',wires:['#ff9bbd','#70ebe1','#ffccac','#b7dafe','#fce6e6']},
 contrast:{on:'#ffffff',off:'#bbc1cc',selected:'#fff175',controlled:'#79ebff',wires:['#ffffff','#79ebff','#fff175','#ffbde7']}
};
const storage='sml.vision.v1';
export function installVision(doc,changed){
 const $=id=>doc.getElementById(id);
 const select=$('vision'),panel=$('diagram'),body=doc.body;
 let colours;
 function apply(name){
  colours=profiles[name];body.dataset.vision=select.value=name;
  $('vision-key').hidden=!colours;
  for(const role of ['on','off','selected','controlled']){
   if(colours)body.style.setProperty('--vision-'+role,colours[role]);
   else body.style.removeProperty('--vision-'+role);
  }
 }
 let name;
 try{name=doc.defaultView.localStorage.getItem(storage);}catch{/* defaults */}
 apply(Object.hasOwn(profiles,name)?name:'standard');
 function decorate(){
  if(!colours)return;
  // Assign by source so all branches and arrowheads of the same controller agree.
  const fresh=panel.querySelectorAll('[data-wire]:not([data-vision-net]),[data-cross-reference]:not([data-vision-net])');
  const byEdge=new Map();
  for(const node of fresh){
   node.dataset.visionNet='';
   const id=node.dataset.controllerId||node.dataset.edgeId;
   let hash=0;
   for(const c of id)hash=(hash*31+c.charCodeAt(0))>>>0;
   const colour=colours.wires[hash%colours.wires.length];
   node.style.setProperty('--net-colour',colour);
   byEdge.set(node.dataset.edgeId,colour);
  }
  if(fresh.length)for(const arrow of panel.querySelectorAll('[data-wire-arrow]'))arrow.style.setProperty('--net-colour',byEdge.get(arrow.dataset.edgeId));
  for(const node of panel.querySelectorAll('g[data-block-id]:not([data-signal-lane])')){
   if(node.querySelector('[data-vision-mark]'))continue;
   const mark=doc.createElementNS('http://www.w3.org/2000/svg','path');
   mark.setAttribute('data-vision-mark','');
   mark.setAttribute('d',node.hasAttribute('data-active')?'M90 158l7 7-7 7-7-7Z':'M10 19l5 5-5 5-5-5Z');
   mark.setAttribute('pointer-events','none');
   node.append(mark);
  }
 }
 select.onchange=()=>{
  apply(select.value);
  for(const mark of panel.querySelectorAll('[data-vision-mark]'))mark.remove();
  for(const el of panel.querySelectorAll('[data-wire],[data-wire-arrow],[data-cross-reference]')){delete el.dataset.visionNet;el.style.removeProperty('--net-colour');}
  decorate();changed();
  try{doc.defaultView.localStorage.setItem(storage,select.value);}
  catch{$('vision-note').textContent='Storage unavailable. Applied for this session.';}
 };
 return decorate;
}
