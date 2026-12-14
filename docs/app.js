"use strict";
const $=id=>document.getElementById(id);
const make=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e;};
const storageKey="quantum-playground-progress-v1";
let completed=new Set();
try{const saved=JSON.parse(localStorage.getItem(storageKey)||"[]");if(Array.isArray(saved))completed=new Set(saved.filter(id=>lessons.some(l=>l.id===id)));}catch{}
let current=0;
function persist(){try{localStorage.setItem(storageKey,JSON.stringify([...completed]));}catch{}}
function updateNav(){
 const term=$("search").value.toLowerCase().trim();$("nav").replaceChildren();
 for(const group of ["Primer","Labs"]){
  const matches=lessons.filter(l=>l.group===group&&[l.title,l.body,l.id].join(" ").toLowerCase().includes(term));
  if(!matches.length)continue;
  $("nav").append(make("h3",group==="Primer"?"Course 00 · Primer":"Course 01 · Experiments"));
  for(const l of matches){const a=make("a",(completed.has(l.id)?"✓ ":"")+l.title);a.href="#"+l.id;if(l.id===lessons[current].id)a.setAttribute("aria-current","page");$("nav").append(a);}
 }
 $("progress").value=completed.size;$("progress-text").textContent=completed.size+" of "+lessons.length+" complete";
 $("complete").textContent=completed.has(lessons[current].id)?"Completed ✓ (undo)":"Mark complete";
}
function button(label,fn,parent,quiet=false){const b=make("button",label,quiet?"quiet":"");b.type="button";b.addEventListener("click",fn);parent.append(b);return b;}
function choice(parent,label,options,onchange){const wrap=make("label",label+" ");const s=make("select");for(const [value,text] of options){const o=make("option",text);o.value=value;s.append(o);}wrap.append(s);parent.append(wrap);s.onchange=()=>onchange(s.value);return s;}
function slider(parent,label,min,max,value,onchange){const wrap=make("label",label+" ");const val=make("span",String(value));const input=make("input");input.type="range";input.min=min;input.max=max;input.value=value;wrap.append(val,document.createElement("br"),input);parent.append(wrap);input.oninput=()=>{val.textContent=input.value;onchange(Number(input.value));};return input;}
function bars(parent,labels,probs,counts){
 parent.replaceChildren();for(let i=0;i<probs.length;i++){
 const r=make("div",undefined,"barrow");const track=make("div",undefined,"bar");const fill=make("i");fill.style.width=(100*Math.max(0,Math.min(1,probs[i])))+"%";track.append(fill);
 r.append(make("span",labels[i]),track,make("span",(100*probs[i]).toFixed(1)+"%"+(counts?" / "+counts[i]:"")));parent.append(r);
 }
}
function demo(kind){
 const box=$("demo");box.replaceChildren();box.hidden=!kind;if(!kind)return;
 box.append(make("h2","Interactive experiment"));
 const note=make("p","","muted"),controls=make("div",undefined,"controls"),output=make("div");output.setAttribute("aria-live","polite");box.append(note,controls,output);
 let probs=[1,0],labels=["0","1"];const draw=()=>bars(output,labels,probs);
 function sampling(){button("10 shots",()=>bars(output,labels,probs,Quantum.sample(probs,10)),controls,true);button("1,000 shots",()=>bars(output,labels,probs,Quantum.sample(probs,1000)),controls,true);}
 if(kind==="bits"){note.textContent="Classical register: one definite state. Toggle each bit.";let bits=[0,0,0];const out=make("p","000","circuit");output.append(out);bits.forEach((_,i)=>button("Toggle bit "+i,()=>{bits[i]^=1;out.textContent=bits.join("");},controls));return;}
 if(kind==="coin"){note.textContent="Ideal equal probabilities, with classical random sampling for shots.";probs=[.5,.5];sampling();draw();return;}
 if(kind==="rotation"){note.textContent="Ideal RY rotation from |0⟩. This illustrates one meridian, not the entire Bloch sphere.";slider(controls,"Angle (degrees)",0,360,90,v=>{probs=Quantum.rotation(v);draw();});probs=Quantum.rotation(90);sampling();draw();return;}
 if(kind==="bell"){
 note.textContent="Compare exact ideal measurement probabilities. X means apply H to both qubits before measuring Z. Independent means |+⟩⊗|+⟩; mixture means random 00 or 11. Bit order is q1 q0.";
 labels=["00","01","10","11"];let mode="bell",basis="Z";const refresh=()=>{probs=Quantum.bell(mode,basis);draw();};
 choice(controls,"State",[["bell","Entangled Bell pair"],["mixture","Classically correlated mixture"],["independent","Independent |+⟩ pair"]],v=>{mode=v;refresh();});choice(controls,"Basis",[["Z","Z basis"],["X","X basis"]],v=>{basis=v;refresh();});sampling();refresh();return;
 }
 if(kind==="interference"){
 note.textContent="Start at |0⟩. Gates are applied without intermediate measurement.";
 const circuits={H:[["H",0]],HH:[["H",0],["H",0]],HZH:[["H",0],["Z",0],["H",0]]};
 choice(controls,"Circuit",[["H","H"],["HH","H → H"],["HZH","H → Z → H"]],v=>{probs=Quantum.distribution(1,circuits[v]);draw();});probs=Quantum.distribution(1,circuits.H);sampling();draw();return;
 }
 if(kind==="circuit"){
 note.textContent="Two-qubit real-amplitude simulator. Start at 00. Append gates; q0 is the rightmost measured bit. Maximum 32 gates.";
 const gates=[],line=make("p","Start: |00⟩","circuit");box.insertBefore(line,output);labels=["00","01","10","11"];
 const refresh=()=>{line.textContent="|00⟩ → "+(gates.map(g=>g[0]+(g[0]==="CX"?"("+g[1]+"→"+g[2]+")":"("+g[1]+")")).join(" → ")||"no gates");probs=Quantum.distribution(2,gates);draw();};
 for(const g of [["H",0],["H",1],["X",0],["X",1],["Z",0],["Z",1],["CX",0,1],["CX",1,0]])button(g.join(" "),()=>{if(gates.length<32){gates.push(g);refresh();}},controls,true);
 button("Undo",()=>{gates.pop();refresh();},controls,true);button("Reset",()=>{gates.length=0;refresh();},controls,true);sampling();refresh();return;
 }
 if(kind==="grover"){note.textContent="Ideal single-target Grover success for eight states. Too many iterations can overshoot. This shows query behavior, not runtime advantage.";labels=["Other","Target"];const refresh=r=>{const p=Quantum.grover(r);probs=[1-p,p];draw();};slider(controls,"Iterations",0,12,2,refresh);sampling();refresh(2);return;}
 if(kind==="noise"){note.textContent="Logical-zero fidelity under independent bit flips. Not a full quantum noise model.";labels=["Bare","Encoded"];slider(controls,"Physical error (%)",0,100,10,v=>{probs=Quantum.correction(v/100);draw();});probs=Quantum.correction(.1);draw();return;}
}
function render(focus=false){
 const hash=location.hash.slice(1);const i=lessons.findIndex(l=>l.id===hash);current=i<0?0:i;
 const l=lessons[current];document.title=l.title+" · Quantum Playground";
 $("crumb").textContent=(l.group==="Primer"?"Course 00 · Primer":"Course 01 · Labs")+" / "+(current+1)+" of "+lessons.length;
 for(const k of ["title","body","analogy","exercise","question","command"])$(k).textContent=l[k];
 $("command-wrap").hidden=!l.command;
 const file=l.command.split(" ")[1];$("source").href=file?"https://github.com/chrisbirster/quantum-playground/blob/main/"+file:"https://github.com/chrisbirster/quantum-playground";
 $("choices").replaceChildren();$("feedback").textContent="";
 l.choices.forEach((answer,index)=>{const label=make("label");const radio=make("input");radio.type="radio";radio.name="answer";radio.value=index;radio.addEventListener("change",()=>{$("feedback").textContent=(index===l.answer?"Correct. ":"Not quite. Try again. ")+(index===l.answer?l.explanation:"");});label.append(radio,make("span",answer));$("choices").append(label);});
 $("prev").disabled=current===0;$("next").disabled=current===lessons.length-1;demo(l.demo);updateNav();if(focus){$("lesson").focus();$("lesson").scrollIntoView({block:"start"});}
}
$("search").addEventListener("input",updateNav);
$("complete").onclick=()=>{const id=lessons[current].id;if(completed.has(id))completed.delete(id);else completed.add(id);persist();updateNav();};
$("reset-progress").onclick=()=>{if(confirm("Reset all completion marks on this browser?")){completed.clear();persist();updateNav();}};
$("prev").onclick=()=>{if(current>0)location.hash=lessons[current-1].id;};
$("next").onclick=()=>{if(current<lessons.length-1)location.hash=lessons[current+1].id;};
const terms={"Amplitude":"Complex coefficient whose squared magnitude gives a basis measurement probability.","Basis":"A set of orthogonal states used to describe or measure a quantum system.","Bell state":"A maximally entangled two-qubit state.","Circuit":"A sequence of gates and measurement operations.","Decoherence":"Loss of quantum coherence through environmental interactions.","Entanglement":"A joint quantum state that cannot be described as a mixture of independent product states.","Gate":"A reversible unitary transformation of quantum states.","Interference":"Adding amplitudes, which may reinforce or cancel.","Oracle":"A callable representation of a function in an algorithm's query model.","Phase":"The angular component of a complex amplitude; relative phase affects interference.","QPU":"Quantum processing unit.","Qubit":"A controllable quantum two-level system.","Shot":"One circuit execution and measurement.","Superposition":"A coherent linear combination of basis states.","Transpiler":"A compiler mapping logical circuits to hardware-compatible operations."};
for(const [k,v] of Object.entries(terms))$("glossary").append(make("dt",k),make("dd",v));
window.addEventListener("hashchange",()=>render(true));render();
