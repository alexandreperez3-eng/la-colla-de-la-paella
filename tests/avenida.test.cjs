const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const sandbox={window:{},Math};sandbox.window=sandbox;
for(const f of ['src/config.js','src/pesol.js','src/mission.js'])
  vm.runInNewContext(fs.readFileSync(f,'utf8'),sandbox);
const M=sandbox.Mision,cfg=sandbox.CONFIG;
let m=M.crear(),p={x:120,y:365};
assert.equal(M.visibles(m).length,8,'los ocho Pèsols ya existen en el mundo');
const grupoInicial=m.grupos[0],segundoGrupo=m.grupos[1];
const posicionesIniciales=M.visibles(m).map(e=>[e.x,e.y]);
for(let i=0;i<900;i++)M.avanzar(m,p,.016,cfg);
assert.equal(JSON.stringify(Array.from(M.visibles(m),e=>[e.x,e.y])),JSON.stringify(posicionesIniciales),
  'los enemigos no se teletransportan ni persiguen antes de entrar en combate');
assert(M.visibles(m).every(e=>e.state==='IDLE'),'esperan en IDLE sin atacar');
assert.equal(m.fase,'avance','no hay oleadas por tiempo');
assert.equal(m.enemigos.length,0,'sin enemigos antes del punto de activación');
// La primera aparición debe despertar en el borde de la pantalla,
 // NO esperar hasta que el Llaurador alcance una X fija.
p.x=405;M.avanzar(m,p,.016,cfg);assert.equal(m.fase,'avance');
assert.equal(M.hayEnemigosEnPantalla(m),false,'todavía fuera de cámara');
let activadoEnX=null,camaraAntes;
for(let x=415;x<640;x+=8){
  p.x=x;
  camaraAntes=m.camara;
  M.avanzar(m,p,.016,cfg);
  if(m.fase==='combate'){activadoEnX=x;break;}
}
assert.equal(m.fase,'combate');assert.equal(m.enemigos.length,2);
assert(activadoEnX<640,'detecta antes que el antiguo disparador de X=640');
assert(Math.abs(m.camara-camaraAntes)<24,
  'la cámara continúa suave, sin saltar ni congelarse al comenzar la lucha');
assert.strictEqual(m.enemigos[0],grupoInicial[0],
  'se activa el Pèsol que ya estaba visible, sin crear otro');
sandbox.Pesol.avanzar(m.enemigos[0],p,.016,cfg.pesol,cfg.limites);
assert.equal(m.enemigos[0].state,'CHASE',
  'inicia la persecución inmediatamente al aparecer en pantalla');
assert.equal(M.limiteX(m),1040,'no puede avanzar por la calle durante el combate');
for(const e of m.enemigos) sandbox.Pesol.recibirGolpe(e,9,1,0,cfg.limites,cfg.pesol);
M.avanzar(m,p,.016,cfg);
assert.equal(m.fase,'tira-li');assert.equal(m.completados,1);
assert.equal(M.limiteX(m),M.anchoMundo-45,'camino abierto después del combate');
p.x=1106;M.avanzar(m,p,.016,cfg);assert.equal(m.fase,'avance');
let segundoActivadoX=null;
for(let x=1114;x<1580;x+=9){
  p.x=x;M.avanzar(m,p,.016,cfg);
  if(m.fase==='combate'){segundoActivadoX=x;break;}
}
assert.equal(m.fase,'combate');assert.equal(m.enemigos.length,3);
assert(segundoActivadoX<1580,'el segundo encuentro también despierta en pantalla');
assert.strictEqual(m.enemigos[0],segundoGrupo[0],
  'el segundo grupo sigue siendo el que ya estaba colocado en la avenida');
sandbox.Pesol.avanzar(m.enemigos[0],p,.016,cfg.pesol,cfg.limites);
assert.equal(m.enemigos[0].state,'CHASE',
  'el segundo grupo también persigue de inmediato');
assert.equal(M.limiteX(m),2010);
const a=m.enemigos[0],b=m.enemigos[1];a.x=b.x=1730;a.y=b.y=365;
M.separar(m.enemigos,.04,cfg);
assert(Math.hypot(a.x-b.x,a.y-b.y)>0,'enemigos separados');
for(const e of m.enemigos)sandbox.Pesol.recibirGolpe(e,9,1,0,cfg.limites,cfg.pesol);
M.avanzar(m,p,.016,cfg);assert.equal(m.fase,'tira-li');
p.x=2076;M.avanzar(m,p,.016,cfg);assert.equal(m.fase,'avance');
p.x=2520;M.avanzar(m,p,.016,cfg);assert.equal(m.fase,'avance');
for(p.x=2520;m.fase==='avance' && p.x<3450;p.x+=4)M.avanzar(m,p,.016,cfg);
assert.equal(m.enemigos.length,3);
assert.equal(m.enemigos.filter(e=>e.groc).length,1);
assert(m.enemigos.every(e=>e.x>p.x));
for(const e of m.enemigos)if(!e.groc)e.hp=0;
M.avanzar(m,p,.016,cfg);
assert.equal(m.fase,'combate','el tirador también bloquea el paso');
m.granos.push({x:p.x,y:p.y});
for(const e of m.enemigos)e.hp=0;
M.avanzar(m,p,.016,cfg);
assert.equal(m.granos.length,0,'no queda arroz al despejar un encuentro');
p.x=3300;M.avanzar(m,p,.016,cfg);
assert.equal(m.enemigos.length,4);
const verdes=m.enemigos.filter(e=>!e.groc);
assert.equal(verdes.length,3);
assert(verdes.every(e=>e.x+64<m.camara && e.facing===1));
assert.equal(new Set(verdes.map(e=>e.y)).size,3);
const groc=m.enemigos.find(e=>e.groc);
assert(groc.x-64>m.camara+900 && groc.facing===-1);
assert(!M.puedeDisparar(m,groc));
groc.x=M.limiteX(m)+140;
assert(!M.puedeDisparar(m,groc),'no puede quedarse detrás de la barrera disparando');
for(const e of m.enemigos)e.hp=0;
M.avanzar(m,p,.016,cfg);
p.x=M.anchoMundo-160;
M.avanzar(m,p,.016,cfg);M.avanzar(m,p,.016,cfg);
assert.equal(m.fase,'final');
assert.equal(m.completados,4);
assert.equal(M.crear().completados,0,'reinicio de los encuentros');
assert(m.camara>0 && m.camara<=M.anchoMundo-900,'cámara en límites');

// Colisión por carril, a ambos lados y con un único impacto por grano.
for(const sentido of [-1,1]){
  const m=M.crear(),p={x:390,y:364},g=cfg.pesol.groc;
  const arroz=()=>({x:390-100*sentido,y:364,sentido,restante:g.alcance});
  m.granos.push(arroz());
  assert(!M.moverGranos(m,p,0,g));
  assert.equal(m.granos[0].x,390-100*sentido);
  assert(M.moverGranos(m,p,.5,g));
  assert(!M.moverGranos(m,p,.5,g));
  m.granos.push(arroz());
  p.y+=g.margenY+1;
  assert(!M.moverGranos(m,p,.5,g),'se puede esquivar cambiando de carril');
  M.moverGranos(m,p,2,g);
  assert.equal(m.granos.length,0);
}

// Integración del juego real sin navegador (Canvas e imágenes simuladas).
const elementos=new Map(),direcciones=['up','down','left','right'];
const ctx=new Proxy({}, {get(_o,k){
  if(k==='measureText')return()=>({width:160});
  if(k==='createLinearGradient')return()=>({addColorStop(){}});
  return()=>{};
}});
function elemento(id){
  if(!elementos.has(id))elementos.set(id,{
    dataset:{},checked:true,value:245,textContent:'',
    classList:{add(){},remove(){}},
    getContext(){return ctx},
    addEventListener(t,f){this[t]=f;}
  });
  return elementos.get(id);
}
for(const d of direcciones)elemento(d).dataset.move=d;
let frame,tiempo=0,actual,heroe;
const mundo={Image:class {complete=false;naturalWidth=0;naturalHeight=0;},
  document:{querySelector:elemento,querySelectorAll:()=>direcciones.map(elemento)},
  addEventListener(){},requestAnimationFrame(f){frame=f;}};
mundo.window=mundo;
const html=fs.readFileSync('index.html','utf8');
for(const [,ruta] of html.matchAll(/<script src="([^"?]+)/g)){
  vm.runInNewContext(fs.readFileSync(ruta,'utf8'),mundo);
  if(ruta.endsWith('mission.js')){
    const base=mundo.Mision;
    mundo.Mision={...base,avanzar(m,p,...args){actual=m;heroe=p;return base.avanzar(m,p,...args);}};
  }
}
assert.equal(typeof frame,'function','bucle gráfico arrancado');
function pasos(n){for(let i=0;i<n;i++)frame(tiempo+=1000/60);}
const boton=d=>elemento(d);
const pulsar=d=>boton(d).pointerdown({preventDefault(){},pointerId:1});
pasos(2);const inicio=heroe.x;
pulsar('right');pasos(137);
assert(heroe.x>inicio && actual.fase==='combate','el movimiento activa el primer encuentro');
assert.equal(actual.enemigos.length,2);
for(const [i,e] of actual.enemigos.entries()){e.x=heroe.x+75;e.y=heroe.y+(i?20:-20);}
pulsar('#attack');pasos(9);
assert.deepEqual(Array.from(actual.enemigos,e=>e.hp),[1,1],'la misma corbellada alcanza a varios');
pasos(5);
assert.deepEqual(Array.from(actual.enemigos,e=>e.hp),[1,1],'un solo daño por golpe');
for(const e of actual.enemigos)mundo.Pesol.recibirGolpe(e,9,1,0,mundo.CONFIG.limites,mundo.CONFIG.pesol);
pasos(1);
assert.equal(actual.fase,'tira-li');
assert.match(boton('#objective').textContent,/TIRA-LI/);
pasos(110);assert.equal(actual.fase,'avance');
let intentos=0;
while(actual.fase==='avance' && intentos++<200)pasos(1);
assert.equal(actual.fase,'combate','segundo encuentro activado por la posición');
assert.equal(actual.enemigos.length,3);
for(const e of actual.enemigos)mundo.Pesol.recibirGolpe(e,9,1,0,mundo.CONFIG.limites,mundo.CONFIG.pesol);
pasos(1);assert.equal(actual.fase,'tira-li');
let finIntentos=0;
while(actual.fase!=='final' && finIntentos++<1300){
  pasos(1);
  if(actual.fase==='combate')for(const e of actual.enemigos)
    mundo.Pesol.recibirGolpe(e,9,1,0,mundo.CONFIG.limites,mundo.CONFIG.pesol);
}
assert.equal(actual.fase,'final','el recorrido termina al llegar a Sales');
assert.match(boton('#objective').textContent,/completat/);
assert(html.includes('src/avenida.js') && html.indexOf('src/avenida.js')<html.indexOf('src/game.js'));
const motor=fs.readFileSync('src/game.js','utf8');
const css=fs.readFileSync('style.css','utf8');
assert(html.includes('<h1>Mestre Serrano</h1>'),'título corto de una línea');
assert(css.includes('header h1{white-space:nowrap'), 'el título no salta de línea');
assert(css.includes('header .goal{display:flex') &&
  css.includes('white-space:nowrap'),'el objetivo mantiene un alto constante');
assert(!motor.includes('m.camaraFija'),'la cámara no se congela en combate');
assert.equal(mundo.CONFIG.pesol.deteccion,950,'detección ampliada para el borde visible');
assert(motor.includes('Mision.limiteX(m)')&&motor.includes("ctx.translate(-Math.round(game.mission.camara),0)"));
const render=motor.slice(motor.indexOf('  function render()'),motor.indexOf('    let last=0;'));
assert(!render.includes('ctx.translate(offset.x,offset.y)'),
  'la cámara no puede sacudirse verticalmente al recibir golpes');
assert(render.includes('Mision.visibles(game.mission)'),
  'el motor muestra a los Pèsols antes de activar su combate');
assert(motor.includes('pesol_cabut_atlas_04c.png?v=04c'),'sprites aprobados intactos');
boton('#reset').click();pasos(2);
assert.equal(actual.fase,'avance');assert.equal(actual.enemigos.length,0);
assert.equal(heroe.hp,mundo.CONFIG.personaje.vida);
console.log('Acto 1.1: título estable, IA desde borde visible, cámara lateral suave, TIRA-LI, multigolpe, final y reinicio.');