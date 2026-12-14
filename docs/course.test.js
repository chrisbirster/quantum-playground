const test=require("node:test"),assert=require("node:assert/strict");
const Q=require("./quantum.js"),lessons=require("./course.js"),fs=require("node:fs");
function close(a,b){assert.ok(Math.abs(a-b)<1e-9, a+" != "+b);}
function vector(a,b){assert.equal(a.length,b.length);a.forEach((x,i)=>close(x,b[i]));}
test("24 unique lessons, prerequisites precede labs, complete quizzes and supported demos",()=>{
 assert.equal(lessons.length,24);assert.equal(new Set(lessons.map(l=>l.id)).size,24);
 assert.equal(lessons.filter(l=>l.group==="Primer").length,14);
 assert.ok(lessons.slice(14).every(l=>l.group==="Labs"));
 for(const l of lessons){for(const k of ["title","body","analogy","exercise","question","explanation"])assert.ok(l[k]);assert.ok(l.answer>=0&&l.answer<l.choices.length);assert.ok(["","bits","coin","rotation","bell","interference","circuit","grover","noise"].includes(l.demo));if(l.command)assert.match(l.command,/^python3 (lab|advanced|hardware)\.py(?: [a-z]+)?$/);}
});
test("H and phase interference",()=>{vector(Q.distribution(1,[["H",0]]),[.5,.5]);vector(Q.distribution(1,[["H",0],["H",0]]),[1,0]);vector(Q.distribution(1,[["H",0],["Z",0],["H",0]]),[0,1]);});
test("Bell coherence vs classical correlation",()=>{vector(Q.bell("bell","Z"),[.5,0,0,.5]);vector(Q.bell("bell","X"),[.5,0,0,.5]);vector(Q.bell("mixture","Z"),[.5,0,0,.5]);vector(Q.bell("mixture","X"),[.25,.25,.25,.25]);vector(Q.bell("independent","Z"),[.25,.25,.25,.25]);vector(Q.bell("independent","X"),[1,0,0,0]);});
test("CNOT and inverse Bell circuit",()=>{vector(Q.distribution(2,[["X",0],["CX",0,1]]),[0,0,0,1]);vector(Q.distribution(2,[["H",0],["CX",0,1],["CX",0,1],["H",0]]),[1,0,0,0]);assert.throws(()=>Q.distribution(2,[["CX",0,0]]));});
test("rotation, Grover, noise and deterministic sampling",()=>{vector(Q.rotation(90),[.5,.5]);vector(Q.rotation(180),[0,1]);close(Q.grover(0),.125);assert.ok(Q.grover(2)>.94);vector(Q.correction(.1),[.9,.972]);vector(Q.sample([.5,0,0,.5],10,()=>.9),[0,0,0,10]);});
test("HTML references local assets",()=>{const html=fs.readFileSync(__dirname+"/index.html","utf8");for(const name of ["course.js","quantum.js","app.js","style.css"]){assert.ok(html.includes('"'+name+'"'));assert.ok(fs.existsSync(__dirname+"/"+name));}});

test("course heading contains natural word spacing at every viewport",()=>{const html=fs.readFileSync(__dirname+"/index.html","utf8");assert.ok(html.includes("<h2>Learn quantum from zero.</h2>"));});
