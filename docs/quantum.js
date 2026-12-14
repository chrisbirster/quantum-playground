/* Ideal real-amplitude teaching simulator, not a hardware backend. */
(function(root){
"use strict";
function distribution(n,gates){
 if(![1,2,3].includes(n)) throw Error("1–3 qubits only");
 const a=Array(2**n).fill(0);a[0]=1;
 for(const g of gates){
  const [op,q,t]=g;
  if(!Number.isInteger(q)||q<0||q>=n) throw Error("Invalid qubit");
  if(op==="CX"){
   if(!Number.isInteger(t)||t<0||t>=n||q===t) throw Error("Invalid target");
   for(let i=0;i<a.length;i++)if((i&(1<<q))&&!(i&(1<<t))){const j=i|(1<<t);[a[i],a[j]]=[a[j],a[i]];}
  }else{
   for(let i=0;i<a.length;i++)if(!(i&(1<<q))){
    const j=i|(1<<q),u=a[i],v=a[j];
    if(op==="H"){a[i]=(u+v)/Math.sqrt(2);a[j]=(u-v)/Math.sqrt(2);}
    else if(op==="X"){a[i]=v;a[j]=u;}
    else if(op==="Z"){a[j]=-v;}
    else throw Error("Unknown gate");
   }
  }
 }
 return a.map(v=>v*v);
}
function bell(mode,basis){
 if(!["independent","mixture","bell"].includes(mode)||!["Z","X"].includes(basis))throw Error("Invalid Bell setting");
 const change=basis==="X"?[["H",0],["H",1]]:[];
 if(mode==="bell")return distribution(2,[["H",0],["CX",0,1],...change]);
 if(mode==="mixture"){
  const a=distribution(2,change),b=distribution(2,[["X",0],["X",1],...change]);
  return a.map((p,i)=>(p+b[i])/2);
 }
 return distribution(2,[["H",0],["H",1],...change]);
}
function grover(rounds){return Math.sin((2*rounds+1)*Math.asin(1/Math.sqrt(8)))**2;}
function rotation(deg){const p=Math.sin(deg*Math.PI/360)**2;return [1-p,p];}
function correction(p){return [1-p,1-3*p*p+2*p*p*p];}
function sample(probs,n,rng=Math.random){const counts=probs.map(()=>0);for(let s=0;s<n;s++){let x=rng(),i=0;while(i<probs.length-1&&x>=probs[i]){x-=probs[i];i++;}counts[i]++;}return counts;}
const api={distribution,bell,grover,rotation,correction,sample};
if(typeof module!=="undefined")module.exports=api;else root.Quantum=api;
})(typeof globalThis!=="undefined"?globalThis:this);
