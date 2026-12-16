/*
 LA COLLA DE LA PAELLA · ACTO 1.1
 Aprende: bucle de juego, delta, teclas, controles táctiles,
 movimiento normalizado, Canvas 2D y detección de proximidad.
*/
(() => {
  'use strict';
  const config = window.CONFIG;
  const canvas = document.querySelector('#game');
  const ctx = canvas.getContext('2d');
  const speedInput = document.querySelector('#speed');
  const speedValue = document.querySelector('#speed-value');
  const coordinates = document.querySelector('#coordinates');
  const status = document.querySelector('#status');
  const objective = document.querySelector('#objective');
  const stateLabel = document.querySelector('#state');
  const attackButton = document.querySelector('#attack');
  const specialButton = document.querySelector('#special');
  const specialStatus = document.querySelector('#special-status');
  const comboLabel = document.querySelector('#combo');
  const debugHitboxes = document.querySelector('#debug-hitboxes');
  const animationLabel = document.querySelector('#animation-label');
  const useNewWalk = document.querySelector('#walk-v2');
  const showSlashEffects = document.querySelector('#slash-effects');
  const useLeftSprite = document.querySelector('#left-sprite');
  const useRightSprite = document.querySelector('#right-sprite');
  const useKickSprite = document.querySelector('#kick-sprite');
  const useUnifiedPack = document.querySelector('#combo-pack');
  const useDescendingFinisher = document.querySelector('#descendente-sprite');
  const useFaithfulFinisher = document.querySelector('#remate-fiel');
  const strongImpact = document.querySelector('#strong-impact');
  // Los sprites son recursos gráficos independientes de la máquina de estados.
  const idleImage = new Image();
  idleImage.src = 'assets/llaurador_idle.png?v=03b';
  const walkImage = new Image();
  walkImage.src = 'assets/llaurador_walk.png?v=03c1';
  // La versión nueva se carga aparte: podemos comparar sin perder el original.
  const walkV2Image = new Image();
  walkV2Image.src = 'assets/llaurador_walk_v2.png?v=03c2';
  // Versión corregida: el rostro procede del sprite IDLE aprobado.
  const walkV3Image = new Image();
  walkV3Image.src = 'assets/llaurador_walk_v3.png?v=03c3';
  const leftAttackImage = new Image();
  leftAttackImage.src = 'assets/llaurador_attack_izquierda.png?v=03i2';
  const rightAttackImage = new Image();
  rightAttackImage.src = 'assets/llaurador_attack_derecha.png?v=03i2';
  const kickImage = new Image();
  kickImage.src = 'assets/llaurador_patada.png?v=03h';
  // Un único atlas 4x4: filas izquierda, derecha, patada y remate en X.
  // La celda 0,0 también proporciona el reposo del mismo lote artístico.
  const unifiedPackImage = new Image();
  unifiedPackImage.src = 'assets/llaurador_combo_pack_03j.png?v=03j';
  // Cuatro fotogramas de guardia y seis de marcha, ambos del lote aprobado.
  const idleGuardImage = new Image();
  idleGuardImage.src = 'assets/llaurador_idle_guardia_03q.png?v=03q';
  const walkAlternadoImage = new Image();
  walkAlternadoImage.src = 'assets/llaurador_walk_alternado_03r.png?v=03r';
  const idleGuardReady = () => idleGuardImage.complete &&
    idleGuardImage.naturalWidth === 832 && idleGuardImage.naturalHeight === 160;
  const walkAlternadoReady = () => walkAlternadoImage.complete &&
    walkAlternadoImage.naturalWidth === 1248 && walkAlternadoImage.naturalHeight === 160;
  // Cinco filas: guardia (4), carrera (6), cabotada (4), daño (2), KO (3).
  const pesolImage=new Image();
  // La vista previa puede redirigir el PNG a otro dominio. Conservamos
  // acceso a la paleta al pedirlo sin credenciales y con permiso CORS.
  if(/^https?:$/.test(window.location?.protocol))pesolImage.crossOrigin='anonymous';
  pesolImage.src='assets/pesol_cabut_atlas_04c.png?v=04c';
  const pesolReady=()=>pesolImage.complete &&
    pesolImage.naturalWidth===768 && pesolImage.naturalHeight===560;
  const PESOL_SPRITE=Object.freeze({ancho:128,alto:112});
  // 03P: en lugar de copiar los píxeles a otro PNG, dibujamos literalmente
  // desde el MISMO atlas 03J que utiliza IDLE y los tres primeros ataques.
  // Con ello la paleta nunca cambia al ejecutar el remate.
  const descendingImage = new Image();
  descendingImage.src = 'assets/llaurador_remate_descendente_03m.png?v=03m';
  const descendingReady = () => descendingImage.complete &&
    descendingImage.naturalWidth === 832 && descendingImage.naturalHeight === 160;
  // El efecto X es una capa separada del cuerpo para que el remate corte
  // por DELANTE del llaurador y no le atraviese el pecho o los pantalones.
  const crossForwardEffectImage = new Image();
  crossForwardEffectImage.src = 'assets/llaurador_cruzado_onda_frontal.png?v=03k';
  const crossForwardReady = () => crossForwardEffectImage.complete &&
    crossForwardEffectImage.naturalWidth === 122 &&
    crossForwardEffectImage.naturalHeight === 84;
  // Si la imagen no carga, el personaje sigue visible con el dibujo Canvas de respaldo.
  const idleSpriteReady = () => idleImage.complete && idleImage.naturalWidth === 448 && idleImage.naturalHeight === 128;
  const walkSpriteReady = () => walkImage.complete && walkImage.naturalWidth === 672 && walkImage.naturalHeight === 128;
  const walkV2SpriteReady = () => walkV2Image.complete && walkV2Image.naturalWidth === 672 && walkV2Image.naturalHeight === 128;
  const walkV3SpriteReady = () => walkV3Image.complete && walkV3Image.naturalWidth === 672 && walkV3Image.naturalHeight === 128;
  const leftAttackSpriteReady = () => leftAttackImage.complete && leftAttackImage.naturalWidth === 448 && leftAttackImage.naturalHeight === 128;
  const rightAttackSpriteReady = () => rightAttackImage.complete && rightAttackImage.naturalWidth === 448 && rightAttackImage.naturalHeight === 128;
  const kickSpriteReady = () => kickImage.complete && kickImage.naturalWidth === 576 && kickImage.naturalHeight === 128;
  const unifiedPackReady = () => unifiedPackImage.complete && unifiedPackImage.naturalWidth === 832 && unifiedPackImage.naturalHeight === 640;
  // OFF compara el WALK anterior (v2); ON usa el rostro corregido (v3).
  // Si una imagen falla al cargar, se usa otra versión como respaldo.
  const walkImageSeleccionada = () => {
    if(useNewWalk.checked && walkV3SpriteReady())return walkV3Image;
    if(walkV2SpriteReady())return walkV2Image;
    if(walkV3SpriteReady())return walkV3Image;
    return walkImage;
  };
  const IDLE_SPRITE = Object.freeze({ancho:112,alto:128,cantidad:4,fps:6});
  const WALK_SPRITE = Object.freeze({ancho:112,alto:128,cantidad:6,fps:9});
  const LEFT_ATTACK_SPRITE = Object.freeze({ancho:112,alto:128,cantidad:4});
  const RIGHT_ATTACK_SPRITE = Object.freeze({ancho:112,alto:128,cantidad:4});
  // La patada necesita celdas más anchas para que no se recorte la espardenya.
  const KICK_SPRITE = Object.freeze({ancho:144,alto:128,cantidad:4});
  const COMBO_PACK = Object.freeze({ancho:208,alto:160,cantidad:4});
  const IDLE_GUARDIA_SPRITE = Object.freeze({ancho:208,alto:160,cantidad:4,fps:4});
  const WALK_ALTERNADO_SPRITE = Object.freeze({ancho:208,alto:160,cantidad:6,fps:9});
  const COMBO_MARCAS = Object.freeze([
    [0.035,config.ataque.movimientos[0].impacto,0.17],
    [0.04,config.ataque.movimientos[1].impacto,0.19],
    [0.06,config.ataque.movimientos[2].impacto,0.245],
    [0.08,config.ataque.movimientos[3].impacto,0.33]
  ]);
  const keys = {up:false, down:false, left:false, right:false};
  // Máquina de estados: cada personaje ocupa un estado en cada actualización.
  const STATE = Object.freeze({IDLE:'IDLE', WALK:'WALK', ATTACK:'ATTACK', SPECIAL:'SPECIAL'});
  const game = {
    player:{
      x:0,y:0,facing:1,walking:0,state:STATE.IDLE,stateTime:0,
      impactDone:false,attackStep:1,queuedHits:0,specialCooldown:0,
      animationTime:0,lastAnimationState:STATE.IDLE,
      hp:config.personaje.vida,hurtCooldown:0
    },
    mission:Mision.crear(),
    defeated:false,
    collected:false,
    elapsed:0,
    hitStop:0, shakeTime:0, burstTime:0, burstX:0, burstY:0
  };
  const clamp = (v,min,max) => Math.max(min,Math.min(max,v));
  useNewWalk.addEventListener('change',()=>{game.player.animationTime=0;});
  strongImpact.addEventListener('change',()=>{
    if(!strongImpact.checked){game.hitStop=0;game.shakeTime=0;game.burstTime=0;}
  });

  function reset() {
    game.player.x = config.personaje.xInicial;
    game.player.y = config.personaje.yInicial;
    game.player.walking = 0;
    game.player.state = STATE.IDLE;
    game.player.stateTime = 0;
    game.player.impactDone = false;
    game.player.attackStep = 1;
    game.player.queuedHits = 0;
    game.player.specialCooldown = 0;
    game.player.animationTime = 0;
    game.player.lastAnimationState = STATE.IDLE;
    game.player.hp = config.personaje.vida;
    game.player.hurtCooldown = 0;
    game.player.facing = 1;
    game.mission = Mision.crear();
    Mision.avanzar(game.mission,game.player,0,config);
    game.defeated = false;
    game.collected = false;
    game.elapsed = 0;
    game.hitStop = 0;
    game.shakeTime = 0;
    game.burstTime = 0;
    game.burstX = 0;
    game.burstY = 0;
    actualizarObjetivo();
    status.textContent = 'Ens han furtat els ingredients! Corre darrere dels lladres.';
    stateLabel.textContent = 'Estado: IDLE';
    comboLabel.textContent = 'Combo: —';
    specialStatus.textContent = 'REMOLÍ';
    specialButton.disabled = false;
    animationLabel.textContent = 'Sprite: IDLE 1/4';
  }

  speedInput.value = config.personaje.velocidad;
  speedValue.textContent = speedInput.value;
  speedInput.addEventListener('input',()=>{speedValue.textContent=speedInput.value;});
  document.querySelector('#reset').addEventListener('click',reset);

  // Una pulsación inicia el primer golpe; las siguientes se guardan (máximo tres).
  // La cola permite completar el combo incluso tocando el botón rápidamente.
  function startAttack() {
    const p=game.player;
    if(game.collected || game.defeated || p.state===STATE.SPECIAL)return;
    const movimientos=config.ataque.movimientos;
    if(p.state===STATE.ATTACK){
      const antes=p.queuedHits;
      p.queuedHits=Combo.encolar(p.attackStep,p.queuedHits,movimientos.length);
      if(p.queuedHits>antes){
        const siguiente=p.attackStep+p.queuedHits;
        status.textContent='En cola: '+movimientos[siguiente-1].nombre;
      }
      return;
    }
    p.state=STATE.ATTACK;
    p.stateTime=0;
    p.impactDone=false;
    p.attackStep=1;
    p.queuedHits=0;
    status.textContent='¡'+movimientos[0].nombre+'!';
  }

  // La técnica circular no necesita mirar hacia el enemigo.
  function startSpecial() {
    const p=game.player;
    if(game.collected || game.defeated || p.specialCooldown>0 ||
       p.state===STATE.ATTACK || p.state===STATE.SPECIAL)return;
    p.state=STATE.SPECIAL;
    p.stateTime=0;
    p.impactDone=false;
    p.specialCooldown=config.especial.recarga;
    status.textContent='¡REMOLÍ DE CORBELLES!';
  }

  function bindAction(button,action){
    button.addEventListener('pointerdown',event=>{
      event.preventDefault();action();
    });
    // detail=0: pulsación desde teclado/tecnologías asistivas.
    button.addEventListener('click',event=>{if(event.detail===0)action();});
  }
  bindAction(attackButton,startAttack);
  bindAction(specialButton,startSpecial);

  document.querySelectorAll('[data-move]').forEach(button => {
    const direction = button.dataset.move;
    button.addEventListener('pointerdown', event => {
      event.preventDefault();
      keys[direction] = true;
      button.classList.add('down');
      if (button.setPointerCapture) button.setPointerCapture(event.pointerId);
    });
    const release=()=>{keys[direction]=false;button.classList.remove('down');};
    button.addEventListener('pointerup',release);
    button.addEventListener('pointercancel',release);
    button.addEventListener('lostpointercapture',release);
  });

  const keyMap={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',w:'up',s:'down',a:'left',d:'right'};
  window.addEventListener('keydown',event=>{
    const d=keyMap[event.key];
    if(d){keys[d]=true;event.preventDefault();}
    if((event.key==='j' || event.key===' ') && !event.repeat){
      startAttack();event.preventDefault();
    }
    if(event.key==='k' && !event.repeat){
      startSpecial();event.preventDefault();
    }
  });
  window.addEventListener('keyup',event=>{const d=keyMap[event.key];if(d)keys[d]=false;});
  window.addEventListener('blur',()=>Object.keys(keys).forEach(d=>keys[d]=false));

  // Los golpes no hacen daño en cada frame: solo al cruzar su instante de impacto.
  function aplicarImpacto() {
    const p=game.player;
    const especial=p.state===STATE.SPECIAL;
    const tecnica=especial ? config.especial : config.ataque.movimientos[p.attackStep-1];
    let impactos=0;
    for(const e of game.mission.enemigos){
      if(e.hp<=0)continue;
      const acierta=especial ? Combat.circular(p,e,config.especial.radio) :
        Combat.frontal(p,e,tecnica.alcance,config.ataque.profundidad,
          config.pesol.semiancho,config.pesol.semiprofundidad);
      if(!acierta)continue;
      impactos++;
      const direccion=especial ? Math.sign(e.x-p.x)||p.facing : p.facing;
      if(!especial && p.attackStep===4 && strongImpact.checked){
        game.hitStop=config.feedbackRemate.pausa;
        game.shakeTime=config.feedbackRemate.sacudida;
        game.burstTime=config.feedbackRemate.destello;
        game.burstX=e.x;
        game.burstY=e.y-43;
      }
      Pesol.recibirGolpe(e,tecnica.dano,direccion,
        especial?25:(tecnica.retroceso||18),config.limites,config.pesol);
    }
    status.textContent=impactos
      ? (tecnica.nombre || 'Remolí')+' · '+impactos+(impactos===1?' impacto':' impactos')
      : 'Golpe al aire';
  }

  function recibirImpacto(origen){
    const p=game.player;
    if(p.hurtCooldown>0 || game.defeated)return;
    p.hp=Math.max(0,p.hp-1);
    p.hurtCooldown=0.85;
    game.shakeTime=Math.max(game.shakeTime,0.10);
    status.textContent=origen+' Al llaurador le quedan '+p.hp+' PV.';
    if(p.hp===0){
      game.defeated=true;
      game.mission.granos.length=0;
      objective.textContent='💔 Los Pèsols han vencido';
      status.textContent='¡El llaurador ha caído! Pulsa Volver a empezar.';
    }
  }

  function actualizarObjetivo(){
    const m=game.mission;
    let msg='Persegueix els lladres';
    if(m.fase==='combate')msg='Combat '+(m.indice+1)+'/'+Mision.encuentros.length+' · Pèsols!';
    if(m.fase==='combate' && m.enemigos.some(e=>e.groc && e.hp>0))
      msg='Esquiva l’arròs amb ↑ ↓';
    if(m.fase==='tira-li')msg='TIRA-LI! →';
    if(m.fase==='final')msg='Cap a Sales · Tram completat';
    objective.textContent=msg;
  }

  function update(delta) {
    const p=game.player,m=game.mission;
    game.elapsed+=delta;
    const hold=Feedback.repartirDelta(delta,game.hitStop);
    game.hitStop=hold.restante;
    game.shakeTime=Math.max(0,game.shakeTime-delta);
    game.burstTime=Math.max(0,game.burstTime-delta);
    p.hurtCooldown=Math.max(0,p.hurtCooldown-delta);
    p.specialCooldown=Math.max(0,p.specialCooldown-delta);
    specialStatus.textContent=p.specialCooldown>0 ?
      Math.ceil(p.specialCooldown)+' s' : 'REMOLÍ';
    specialButton.disabled=p.specialCooldown>0 || p.state===STATE.ATTACK ||
      p.state===STATE.SPECIAL || game.collected || game.defeated;
    attackButton.disabled=game.collected || game.defeated;

    if(!game.collected && !game.defeated){
      if(p.state===STATE.ATTACK || p.state===STATE.SPECIAL){
        p.stateTime+=hold.accion;
        const tecnica=p.state===STATE.SPECIAL ? config.especial :
          config.ataque.movimientos[p.attackStep-1];
        if(!p.impactDone && p.stateTime>=tecnica.impacto){
          p.impactDone=true;
          aplicarImpacto();
        }
        if(p.stateTime>=tecnica.duracion){
          const siguiente=p.state===STATE.ATTACK
            ? Combo.siguiente(p.attackStep,p.queuedHits,config.ataque.movimientos.length)
            : null;
          if(siguiente){
            p.attackStep=siguiente.paso;
            p.queuedHits=siguiente.enCola;
            p.impactDone=false;
            p.stateTime=0;
            status.textContent='¡'+config.ataque.movimientos[p.attackStep-1].nombre+'!';
          }else{
            p.state=STATE.IDLE;
            p.stateTime=0;
            p.queuedHits=0;
          }
        }
      }else{
        let dx=Number(keys.right)-Number(keys.left);
        let dy=Number(keys.down)-Number(keys.up);
        if(dx!==0 || dy!==0){
          const length=Math.hypot(dx,dy);
          dx/=length;dy/=length;
          const speed=Number(speedInput.value);
          p.x=clamp(p.x+dx*speed*delta,config.limites.izquierda,Math.min(config.limites.derecha,Mision.limiteX(m)));
          p.y=clamp(p.y+dy*speed*.72*delta,config.limites.arriba,config.limites.abajo);
          if(dx)p.facing=Math.sign(dx);
          p.state=STATE.WALK;
          p.walking+=15*delta;
        }else{
          p.state=STATE.IDLE;
        }
      }
      const anterior=m.fase;
      Mision.avanzar(m,p,hold.accion,config);
      actualizarObjetivo();
      if(anterior!=='combate' && m.fase==='combate')
        status.textContent='Els Pèsols ens barren el pas! Derrota-los.';
      else if(anterior==='combate' && m.fase==='tira-li')
        status.textContent='Camí lliure! TIRA-LI cap a la següent zona.';
      else if(m.fase==='final'){
        game.collected=true;
        status.textContent='Tram 1.1 completat. La persecució continua a Sales.';
      }
    }
    // IA independiente: el pèsol decide perseguir, avisar, embestir o recuperarse.
    if(!game.collected && !game.defeated){
      m.turno=Math.max(0,m.turno-hold.accion);
      if(Mision.moverGranos(m,p,hold.accion,config.pesol.groc))recibirImpacto('Arròs!');
      for(const e of m.enemigos){
        if(game.defeated)break;
        const anterior=e.state;
        const respuesta=Pesol.avanzar(e,p,hold.accion,config.pesol,config.limites,
          m.turno<=0,!e.groc || Mision.puedeDisparar(m,e));
        if(anterior!==e.state && e.state===Pesol.ESTADOS.PRE_ATTACK)m.turno=e.groc?1.12:0.78;
        if(respuesta.grano)m.granos.push(respuesta.grano);
        if(respuesta.golpeJugador)recibirImpacto('¡Cabotada!');
      }
      Mision.separar(m.enemigos,hold.accion,config);
    }else{
      for(const e of m.enemigos){
        if(e.hp===0)Pesol.avanzar(e,p,hold.accion,config.pesol,config.limites);
      }
    }
    // El estado determina la secuencia; el tiempo determina el frame.
    if(p.state!==p.lastAnimationState){
      p.animationTime=0;
      p.lastAnimationState=p.state;
    }else{
      p.animationTime+=delta;
    }
    // Caminar más rápido también acelera el ciclo, sin cambiar la velocidad del juego.
    const walkFps=clamp(WALK_SPRITE.fps*Number(speedInput.value)/config.personaje.velocidad,5,14);
    if(p.state===STATE.IDLE){
      const guardiaNueva=useUnifiedPack.checked && idleGuardReady();
      const frame=Animacion.frame(p.animationTime,
        guardiaNueva?IDLE_GUARDIA_SPRITE.fps:IDLE_SPRITE.fps,IDLE_SPRITE.cantidad);
      animationLabel.textContent=guardiaNueva
        ? 'Sprite: IDLE guardia '+(frame+1)+'/4'
        : (useUnifiedPack.checked && unifiedPackReady()
          ? 'Sprite: IDLE · respirando' : 'Sprite: IDLE '+(frame+1)+'/4');
    }else if(p.state===STATE.WALK){
      const frame=Animacion.frame(p.animationTime,walkFps,WALK_SPRITE.cantidad);
      const nuevo=useUnifiedPack.checked && walkAlternadoReady();
      const version=nuevo?'piernas alternas sin halo 03R':
        (useNewWalk.checked && walkV3SpriteReady() ? 'cara corregida' : 'anterior');
      animationLabel.textContent='Sprite: WALK '+version+' '+(frame+1)+'/6';
    }else if(p.state===STATE.ATTACK){
      const tecnica=config.ataque.movimientos[p.attackStep-1];
      const conPack=useUnifiedPack.checked && unifiedPackReady();
      const conSpriteIzq=p.attackStep===1 && useLeftSprite.checked && leftAttackSpriteReady();
      const conSpriteDer=p.attackStep===2 && useRightSprite.checked && rightAttackSpriteReady();
      const conSpritePatada=p.attackStep===3 && useKickSprite.checked && kickSpriteReady();
      const conSprite=conPack || conSpriteIzq || conSpriteDer || conSpritePatada;
      const marcas=conPack ? COMBO_MARCAS[p.attackStep-1] :
        (conSpritePatada ? [0.06,tecnica.impacto,0.245] :
        (conSpriteDer ? [0.04,tecnica.impacto,0.19] : [0.035,tecnica.impacto,0.17]));
      const frame=conSprite
        ? Animacion.framePorMarcas(p.stateTime,marcas)
        : Animacion.frameUnico(p.stateTime,tecnica.duracion,4);
      animationLabel.textContent=(conPack?'Pack único · ':(conSprite?'Sprite anterior · ':'Provisional · '))+
        'COMBO '+p.attackStep+'/4 · '+tecnica.nombre+' · fase '+(frame+1)+'/4';
    }else{
      animationLabel.textContent='Sprite: '+p.state+' (provisional)';
    }

    coordinates.textContent=`Posición: ${Math.round(p.x)}, ${Math.round(p.y)}`;
    stateLabel.textContent='Estado: '+p.state+(p.state===STATE.ATTACK?' '+p.attackStep:'');
    comboLabel.textContent=p.state===STATE.ATTACK ?
      'Combo: '+p.attackStep+'/4'+(p.queuedHits?' · '+p.queuedHits+' en cola':'') : 'Combo: —';
  }

  const rect=(x,y,w,h,color)=>{ctx.fillStyle=color;ctx.fillRect(x,y,w,h);};
  function ellipse(x,y,rx,ry,color){
    ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fill();
  }
  function background(){
    Avenida.dibujar(ctx,Math.round(game.mission.camara),game.elapsed);
  }
  // Una vora prima conserva el contrast de les etiquetes sobre persianes i tendals.
  function rotulo(texto, x, y, borde) {
    ctx.save();
    ctx.strokeStyle = borde;
    ctx.lineWidth = 3;
    ctx.lineJoin = 'round';
    ctx.strokeText(texto, x, y);
    ctx.fillText(texto, x, y);
    ctx.restore();
  }
  // Una sola copia en memoria. Solo se cambia la gama verde del atlas 04C.
  let atlasGroc;
  function pesolGroc(){
    if(atlasGroc)return atlasGroc;
    const c=document.createElement('canvas');
    c.width=pesolImage.naturalWidth;
    c.height=pesolImage.naturalHeight;
    const lapiz=c.getContext('2d');
    lapiz.drawImage(pesolImage,0,0);
    try{
      const pixels=lapiz.getImageData(0,0,c.width,c.height);
      const d=pixels.data;
      for(let i=0;i<d.length;i+=4){
        const verde=d[i+1];
        if(verde>d[i] && verde>d[i+2]+12){
          d[i]=verde*1.35;
          d[i+1]=verde*1.04;
          d[i+2]*=.48;
        }
      }
      lapiz.putImageData(pixels,0,0);
    }catch(error){
      // Algunos navegadores aíslan la lectura de píxeles al abrir index.html en local.
      if(error.name!=='SecurityError')throw error;
      lapiz.globalCompositeOperation='source-atop';
      lapiz.fillStyle='#ffb50099';
      lapiz.fillRect(0,0,c.width,c.height);
    }
    atlasGroc=c;
    return c;
  }

  function dibujarBoca(e){
    const g=config.pesol.groc;
    const carga=e.state===Pesol.ESTADOS.PRE_ATTACK;
    const radio=carga?3+Math.round(5*e.stateTime/g.preparacion):4;
    const x=g.bocaX,y=-g.bocaY;
    ellipse(x-10,y,radio+1,radio+1,'#975222');
    ellipse(x-10,y-1,radio,radio,'#ffcb21');
    rect(x-13,y-4,4,2,'#fff78c');
    ellipse(x-5,y,8,7,'#43251a');
    ellipse(x-4,y,6,5,'#ee782c');
    ellipse(x-3,y,4,4,'#291622');
    if(carga)ellipse(x-2,y-1,3,2,'#fff9cf');
  }

  function dibujarGrano(grano){
    const x=Math.round(grano.x),y=Math.round(grano.y);
    ctx.save();
    ctx.translate(x,y);
    ctx.scale(grano.sentido,1);
    ellipse(0,0,10,3,'#39223666');
    ctx.translate(0,-config.pesol.groc.bocaY);
    rect(-33,-2,25,3,'#ffb133b0');
    rect(-25,3,12,2,'#fff2bc');
    rect(-19,-5,9,2,'#fff2bc');
    ellipse(0,0,11,6,'#49242a');
    ellipse(0,0,9,4,'#ffc252');
    ellipse(1,-1,8,3,'#fffee0');
    ctx.restore();
  }

  function drawEnemy(e){
    const {x,y}=e;
    if(x+64<game.mission.camara || x-64>game.mission.camara+config.anchura)return;
    if(e.state===Pesol.ESTADOS.KO && e.stateTime>2.3)return;
    const muerto=e.state===Pesol.ESTADOS.KO;
    ellipse(x,y,27,7,'#59472f66');
    ctx.save();
    ctx.translate(x,y);
    ctx.scale(e.facing,1);
    if(muerto && e.stateTime>1.65)ctx.globalAlpha=Math.max(0,1-(e.stateTime-1.65)/0.65);
    if(pesolReady()){
      const {fila,frame}=Pesol.pose(e);
      ctx.imageSmoothingEnabled=false;
      ctx.drawImage(e.groc?pesolGroc():pesolImage,frame*PESOL_SPRITE.ancho,fila*PESOL_SPRITE.alto,
        PESOL_SPRITE.ancho,PESOL_SPRITE.alto,
        -64,-108,PESOL_SPRITE.ancho,PESOL_SPRITE.alto);
    }else{
      // Fallback visible si el PNG no llega a cargar.
      ellipse(0,-37,29,30,e.flash>0?'#dce669':e.groc?'#ffc511':'#86c426');
      ellipse(-11,-39,5,7,'#172c0f');ellipse(11,-39,5,7,'#172c0f');
      rect(-19,-10,12,11,'#824a1f');rect(7,-10,12,11,'#824a1f');
    }
    if(e.groc && (e.state===Pesol.ESTADOS.PRE_ATTACK || e.state===Pesol.ESTADOS.ATTACK))
      dibujarBoca(e);
    ctx.restore();
    if(muerto)return;
    if(e.state===Pesol.ESTADOS.PRE_ATTACK){
      ctx.textAlign='center';ctx.font='bold 25px system-ui';
      ctx.fillStyle=Math.floor(game.elapsed*9)%2?'#fff4a9':'#db4d30';
      if(e.groc){
        ctx.fillStyle='#fff3a7';
        rotulo('ARRÒS!',x,y-112,'#8e3020');
      }else ctx.fillText('!',x,y-100);
    }
    rect(x-28,y-84,56,6,'#4b342a');
    rect(x-28,y-84,56*e.hp/config.pesol.vida,6,e.groc?'#ffcd24':'#9bd948');
    ctx.textAlign='center';ctx.font='bold 12px system-ui';
    ctx.fillStyle='#402c23';rotulo(e.groc?'PÈSOL GROC':'PÈSOL CABUT',x,y-92,'#f1deb2');
  }

    // Dibujo provisional: una corbella por mano (mango + hoja curva).
  // El arte definitivo será un spritesheet, no código geométrico.
  function drawCorbella(hx,hy,angle,sentido) {
    ctx.save();
    ctx.translate(hx,hy);
    ctx.rotate(angle);
    ctx.strokeStyle='#885a35';
    ctx.lineWidth=6;
    ctx.lineCap='round';
    ctx.beginPath();ctx.moveTo(0,12);ctx.lineTo(0,-27);ctx.stroke();
    ctx.strokeStyle='#d9e5e1';ctx.lineWidth=7;
    ctx.beginPath();
    ctx.moveTo(0,-27);
    ctx.quadraticCurveTo(sentido*29,-60,sentido*30,-15);
    ctx.stroke();
    ctx.strokeStyle='#647d80';ctx.lineWidth=2;
    ctx.beginPath();
    ctx.moveTo(0,-27);
    ctx.quadraticCurveTo(sentido*29,-60,sentido*30,-15);
    ctx.stroke();
    ctx.restore();
  }

  // Estelas provisionales: el barrido es curvo, no un empuje recto del brazo.
  // Se dibujan sobre IDLE para mantener el rostro, la paleta y las dos corbelles.
  function drawComboEffects(p,kickSpriteActive=false){
    const tecnica=config.ataque.movimientos[p.attackStep-1];
    const fase=clamp(p.stateTime/tecnica.duracion,0,1);
    const intensidad=clamp((fase-0.12)*9,0,1)*clamp((0.92-fase)*7,0,1);
    ctx.save();
    ctx.lineCap='round';
    if(p.attackStep===3 && !kickSpriteActive){
      // Pierna Canvas provisional: se omite cuando se usa el sprite real de patada.
      const extension=Math.sin(fase*Math.PI)*48;
      ctx.strokeStyle='#3e4655';ctx.lineWidth=17;
      ctx.beginPath();ctx.moveTo(12,-43);
      ctx.quadraticCurveTo(38,-23,48+extension,-43);ctx.stroke();
      ctx.strokeStyle='#e8c98f';ctx.lineWidth=10;
      ctx.beginPath();ctx.moveTo(43+extension,-44);ctx.lineTo(58+extension,-44);ctx.stroke();
    }
    if(showSlashEffects.checked && intensidad>0){
      function estela(x0,y0,cx,cy,x1,y1,color){
        ctx.save();ctx.globalAlpha=intensidad;
        ctx.beginPath();ctx.moveTo(x0,y0);ctx.quadraticCurveTo(cx,cy,x1,y1);
        ctx.strokeStyle=color;ctx.lineWidth=16;ctx.stroke();
        ctx.beginPath();ctx.moveTo(x0,y0);ctx.quadraticCurveTo(cx,cy,x1,y1);
        ctx.strokeStyle='#fff9e5';ctx.lineWidth=5;ctx.stroke();
        ctx.restore();
      }
      if(p.attackStep===1){
        estela(40,-135,135,-120,111,-48,'#efbb62');
      }else if(p.attackStep===2){
        estela(31,-47,139,-47,111,-133,'#9fe2dd');
      }else if(p.attackStep===3){
        estela(70,-80,119,-64,99,-35,'#f1d5a1');
      }else{
        estela(30,-133,96,-103,128,-46,'#f0c374');
        estela(29,-45,97,-78,129,-130,'#b4ece5');
        ctx.globalAlpha=intensidad;
        ctx.fillStyle='#fffce8';
        ctx.beginPath();ctx.arc(88,-89,10,0,2*Math.PI);ctx.fill();
      }
    }
    ctx.restore();
  }

  function drawPlayer(){
    const p=game.player;

    // El pack guarda versiones anteriores para comparación.
    const usePack=useUnifiedPack.checked && unifiedPackReady();
    const usingNewIdle=useUnifiedPack.checked && p.state===STATE.IDLE && idleGuardReady();
    const usingPackIdle=usePack && p.state===STATE.IDLE && !usingNewIdle;
    const usingNewWalk=useUnifiedPack.checked && p.state===STATE.WALK && walkAlternadoReady();
    const usingPackAttack=usePack && p.state===STATE.ATTACK;
    const usingDescending=usingPackAttack && p.attackStep===4 &&
      useDescendingFinisher.checked && descendingReady();
    const usingIdle=p.state===STATE.IDLE && idleSpriteReady();
    const usingLeft=p.state===STATE.ATTACK && p.attackStep===1
      && useLeftSprite.checked && leftAttackSpriteReady();
    const usingRight=p.state===STATE.ATTACK && p.attackStep===2
      && useRightSprite.checked && rightAttackSpriteReady();
    const usingKick=p.state===STATE.ATTACK && p.attackStep===3
      && useKickSprite.checked && kickSpriteReady();
    const usingCombo=p.state===STATE.ATTACK &&
      (usingPackAttack || idleSpriteReady() || usingLeft || usingRight || usingKick);
    const usingWalk=p.state===STATE.WALK &&
      (usingNewWalk || walkSpriteReady() || walkV2SpriteReady() || walkV3SpriteReady());
    if(usingNewIdle || usingPackIdle || usingNewWalk || usingPackAttack || usingIdle || usingWalk || usingCombo){
      const sprite=usingNewIdle?IDLE_GUARDIA_SPRITE:
        usingNewWalk?WALK_ALTERNADO_SPRITE:
        (usingPackIdle || usingPackAttack)?COMBO_PACK:
        (usingWalk?WALK_SPRITE:
        (usingLeft?LEFT_ATTACK_SPRITE:(usingRight?RIGHT_ATTACK_SPRITE:
        (usingKick?KICK_SPRITE:IDLE_SPRITE))));
      const usingFiel=usingDescending && useFaithfulFinisher.checked;
      const imagen=usingNewIdle?idleGuardImage:
        usingNewWalk?walkAlternadoImage:
        usingFiel?unifiedPackImage:
        usingDescending?descendingImage:
        (usingPackIdle || usingPackAttack)?unifiedPackImage:
        (usingWalk?walkImageSeleccionada():
        (usingLeft?leftAttackImage:(usingRight?rightAttackImage:
        (usingKick?kickImage:idleImage))));
      if(!imagen.complete || imagen.naturalWidth !==
        sprite.ancho*sprite.cantidad)return;
      const fps=usingWalk?
        clamp((usingNewWalk?WALK_ALTERNADO_SPRITE.fps:WALK_SPRITE.fps)*
          Number(speedInput.value)/config.personaje.velocidad,5,14):
        (usingNewIdle?IDLE_GUARDIA_SPRITE.fps:IDLE_SPRITE.fps);
      let frame;
      if(usingPackAttack)frame=Animacion.framePorMarcas(
        p.stateTime,COMBO_MARCAS[p.attackStep-1]);
      else if(usingLeft)frame=Animacion.framePorMarcas(
        p.stateTime,[0.035,config.ataque.movimientos[0].impacto,0.17]);
      else if(usingRight)frame=Animacion.framePorMarcas(
        p.stateTime,[0.04,config.ataque.movimientos[1].impacto,0.19]);
      else if(usingKick)frame=Animacion.framePorMarcas(
        p.stateTime,[0.06,config.ataque.movimientos[2].impacto,0.245]);
      // El pack unificado tiene una sola pose para IDLE: la animación
      // respiratoria se calcula en Canvas, no seleccionando celdas idénticas.
      else frame=(usingCombo || usingPackIdle)?0:
        Animacion.frame(p.animationTime,fps,sprite.cantidad);
      ctx.save();
      ctx.translate(p.x,p.y);
      ctx.scale(p.facing,1);
      if(usingCombo){
        const tecnica=config.ataque.movimientos[p.attackStep-1];
        const fase=Math.min(1,p.stateTime/tecnica.duracion);
        ctx.translate(Math.sin(fase*Math.PI)*4,0);
      }
      // Pack 4x4: la fila es el ataque, la columna es el frame.
      // El mismo anclaje de pies se aplica a todas las poses.
      const rematePose=usingFiel?Remate.pose(frame):null;
      const origenY=rematePose?rematePose.fila*COMBO_PACK.alto:
        (usingDescending?0:(usingPackAttack?(p.attackStep-1)*COMBO_PACK.alto:0));
      const origenX=rematePose?rematePose.columna*COMBO_PACK.ancho:
        frame*sprite.ancho;
      const celdaAncha=usingNewIdle || usingNewWalk || usingPackIdle || usingPackAttack;
      const destX=celdaAncha?-100:(usingKick?-66:-64);
      const destY=celdaAncha?-150:-148;
      const destWidth=celdaAncha?208:(usingKick?164:128);
      const destHeight=celdaAncha?160:148;
      // El nuevo remate se dibuja con dos brazos y doble estela descendente.
      // El efecto X 03K queda solo para comparar la animación antigua.
      const drawForwardX=usingPackAttack && p.attackStep===4 &&
        !usingDescending && frame===2 && crossForwardReady();
      const visualFrame=drawForwardX?1:frame;
      if(usingPackIdle){
        // Respiración continua con la MISMA pose del atlas 03J.
        // El punto de apoyo son los pies (parte inferior del rectángulo):
        // no se desplaza el jugador ni cambia la cara, la ropa o el sombrero.
        const aire=Animacion.respiracionIdle(p.animationTime);
        const sueloLocal=destY+destHeight;
        ctx.translate(0,sueloLocal);
        ctx.scale(aire.escalaX,aire.escalaY);
        ctx.translate(0,-sueloLocal);
      }
      ctx.drawImage(imagen,rematePose?origenX:visualFrame*sprite.ancho,origenY,
        sprite.ancho,sprite.alto,destX,destY,destWidth,destHeight);
      if(rematePose && frame===2){
        // Las dos trayectorias descendentes se dibujan en coordenadas del héroe.
        // El cuerpo, la cabeza, el sombrero y los pantalones son los del atlas 03J.
        Remate.dibujarEstelas(ctx);
      }
      if(drawForwardX){
        // En coords locales: +X es delante. ctx.scale(facing,1)
        // coloca el mismo golpe delante también cuando mira a la izquierda.
        // La X ocupa la región frontal del impacto, sin desplazar al héroe.
        ctx.drawImage(crossForwardEffectImage,43,-111,105,75);
      }
      // El resto de ondas del pack ya vienen dibujadas en sus celdas.
      if(usingCombo && !usingPackAttack)drawComboEffects(p,usingKick);
      ctx.restore();
      ctx.fillStyle='#fff0bb';ctx.font='bold 13px system-ui';ctx.textAlign='center';
      rotulo('LLAURADOR',p.x,p.y-159,'#40342e');
      return;
    }
    const {x,y,facing,walking,state}=p;
    const walk=state===STATE.WALK;
    const step=walk?Math.sin(walking)*7:0;
    const breath=state===STATE.IDLE?Math.sin(game.elapsed*4)*2:0;
    const active=state===STATE.ATTACK || state===STATE.SPECIAL;
    const cfg=state===STATE.SPECIAL?config.especial:
      config.ataque.movimientos[p.attackStep-1];
    const phase=active?Math.min(p.stateTime/cfg.duracion,1):0;
    const bend=active?Math.sin(phase*Math.PI)*6:0;

    ellipse(x,y,31,9,'#59472f66');
    ctx.save();
    ctx.translate(x,y);
    ctx.scale(facing,1); // la silueta completa gira mirando a la izquierda

    // Piernas flexionadas y espardenyes: centro de gravedad bajo.
    ctx.strokeStyle='#405467';ctx.lineWidth=12;ctx.lineCap='round';
    ctx.beginPath();ctx.moveTo(-8,-47);ctx.lineTo(-26,-22-step);ctx.lineTo(-17,0);ctx.stroke();
    ctx.beginPath();ctx.moveTo(10,-47);ctx.lineTo(34,-25+step);ctx.lineTo(38,0);ctx.stroke();
    ctx.strokeStyle='#e4c78d';ctx.lineWidth=8;
    ctx.beginPath();ctx.moveTo(-17,0);ctx.lineTo(-29,0);
    ctx.moveTo(38,0);ctx.lineTo(51,0);ctx.stroke();

    // Torso de faena inclinado hacia delante (forma propia, no copia).
    ctx.fillStyle='#e8d8ae';ctx.beginPath();
    ctx.moveTo(-23,-87+breath);ctx.lineTo(16,-93+breath);
    ctx.lineTo(37+bend,-65);ctx.lineTo(12,-45);
    ctx.lineTo(-24,-55);ctx.closePath();ctx.fill();
    ctx.strokeStyle='#b29b76';ctx.lineWidth=3;ctx.stroke();
    ctx.strokeStyle='#af343f';ctx.lineWidth=11;
    ctx.beginPath();ctx.moveTo(-12,-52);ctx.lineTo(19,-49);ctx.stroke();

    // Cabeza adelantada y barret de palla.
    ellipse(24+bend,-103+breath,22,21,'#e3b587');
    rect(0+bend,-124+breath,49,9,'#b99559');
    rect(8+bend,-140+breath,32,17,'#b99559');
    ctx.font='bold 21px system-ui';ctx.fillStyle='#2c3b33';ctx.textAlign='center';
    ctx.fillText('•̀ᴗ•́',27+bend,-98+breath);

    // Brazos abiertos, cada uno empuña una corbella.
    ctx.strokeStyle='#e3b587';ctx.lineWidth=11;ctx.lineCap='round';
    ctx.beginPath();ctx.moveTo(-13,-72);ctx.lineTo(-37,-49);ctx.stroke();
    ctx.beginPath();ctx.moveTo(15,-73);ctx.lineTo(53+bend,-51);ctx.stroke();
    const rotationOne=state===STATE.ATTACK && (p.attackStep===2 || p.attackStep===4) ?
      -0.85+phase*2.35 : (state===STATE.SPECIAL?phase*Math.PI*3:-0.15);
    const rotationTwo=state===STATE.ATTACK && (p.attackStep===1 || p.attackStep===4) ?
      0.85-phase*2.35 : (state===STATE.SPECIAL?-phase*Math.PI*3:0.18);
    drawCorbella(55+bend,-47,rotationOne,1);
    drawCorbella(-37,-44,rotationTwo,-1);

    if(state===STATE.ATTACK){
      ctx.strokeStyle='#ffe5a2';ctx.lineWidth=5;
      ctx.beginPath();
      if(p.attackStep===1)ctx.arc(45,-58,57,-1.0,1.0);
      else if(p.attackStep===2)ctx.arc(-29,-56,53,2.2,4.3);
      else if(p.attackStep===3)ctx.arc(62,-40,35,-1.0,0.8);
      else {ctx.moveTo(15,-125);ctx.lineTo(108,-47);ctx.moveTo(15,-47);ctx.lineTo(108,-125);}
      ctx.stroke();
    }else if(state===STATE.SPECIAL){
      ctx.strokeStyle='#d8faf1';ctx.lineWidth=5;
      ctx.beginPath();
      ctx.arc(0,-58,77,phase*6,-0.1+phase*6+Math.PI*1.4);
      ctx.stroke();
      ctx.strokeStyle='#ffda89';ctx.lineWidth=3;
      ctx.beginPath();
      ctx.arc(0,-58,63,-phase*7,1.8-phase*7);ctx.stroke();
    }
    ctx.restore();
    ctx.fillStyle='#fff0bb';ctx.font='bold 13px system-ui';ctx.textAlign='center';
    rotulo('LLAURADOR',x,y-159,'#40342e');
  }

  // Visualizamos sobre el torso la geometría que usa el combate.
  // El desplazamiento vertical -70 es únicamente visual; en lógica
  // las dos cajas se calculan sobre la posición de los pies.
  function drawHitboxes() {
    const p=game.player, a=config.ataque, l=config.pesol;
    // La caja de depuración debe coincidir con el alcance de cada movimiento.
    const alcance=p.state===STATE.ATTACK ? a.movimientos[p.attackStep-1].alcance : a.alcance;
    const xInicio=p.facing>0?p.x-12:p.x-alcance;
    const ancho=alcance+12;
    const yCentro=p.y-70;
    ctx.save();
    ctx.setLineDash([7,5]);
    ctx.fillStyle='rgba(245,199,77,.18)';
    ctx.fillRect(xInicio,yCentro-a.profundidad,ancho,2*a.profundidad);
    ctx.strokeStyle='#ffe077';
    ctx.lineWidth=2;
    ctx.strokeRect(xInicio,yCentro-a.profundidad,ancho,2*a.profundidad);
    for(const e of game.mission.enemigos){
      if(e.hp<=0)continue;
      ctx.fillStyle='rgba(242,85,109,.16)';
      ctx.fillRect(e.x-l.semiancho,e.y-38-l.semiprofundidad,2*l.semiancho,2*l.semiprofundidad);
      ctx.strokeStyle='#f65e80';
      ctx.strokeRect(e.x-l.semiancho,e.y-38-l.semiprofundidad,2*l.semiancho,2*l.semiprofundidad);
    }
    if(p.state===STATE.SPECIAL){
      ctx.strokeStyle='#4ef1ed';
      ctx.beginPath();ctx.arc(p.x,p.y-70,config.especial.radio,0,Math.PI*2);ctx.stroke();
    }
    ctx.setLineDash([]);
    ctx.font='bold 12px system-ui';
    ctx.textAlign='left';
    ctx.fillStyle='#574014';
    ctx.fillText('HITBOX',xInicio,yCentro-a.profundidad-8);
    ctx.restore();
  }

  function drawImpactBurst(){
    if(!strongImpact.checked || game.burstTime<=0)return;
    const dur=config.feedbackRemate.destello;
    const progreso=1-game.burstTime/dur;
    const brillo=Feedback.intensidad(game.burstTime,dur);
    ctx.save();
    ctx.translate(game.burstX,game.burstY);
    ctx.globalAlpha=brillo*.9;
    // Onda de contacto: sin daño ni colisiones adicionales.
    ctx.strokeStyle='#fff7d6';
    ctx.lineWidth=4-progreso*2.5;
    ctx.beginPath();
    ctx.ellipse(0,0,12+32*progreso,9+22*progreso,0,0,Math.PI*2);
    ctx.stroke();
    ctx.strokeStyle='#f5b54e';
    ctx.lineWidth=3;
    ctx.beginPath();
    ctx.ellipse(0,0,6+21*progreso,5+14*progreso,0,0,Math.PI*2);
    ctx.stroke();
    ctx.lineCap='round';
    for(let i=0;i<10;i++){
      const a=i*Math.PI/5+.14;
      const ux=Math.cos(a),uy=Math.sin(a);
      const inicio=13+26*progreso,fin=inicio+10*(1-progreso)+4;
      ctx.strokeStyle=i%2?'#fff5cc':'#ffc65d';
      ctx.lineWidth=i%3===0?3:2;
      ctx.beginPath();
      ctx.moveTo(ux*inicio,uy*inicio);
      ctx.lineTo(ux*fin,uy*fin);
      ctx.stroke();
    }
    ctx.restore();
  }

  function render(){
    background();
    ctx.save();
    // Cámara de beat'em up: solo desplazamiento horizontal, sin temblores
    // verticales ni redondeos fraccionales que hagan vibrar el pixel art.
    ctx.translate(-Math.round(game.mission.camara),0);
    const drawHero=()=>{
      ctx.save();
      if(game.player.hurtCooldown>0 && Math.floor(game.elapsed*18)%2===0)
        ctx.globalAlpha=.48;
      drawPlayer();
      ctx.restore();
    };
    // El eje de profundidad decide quién aparece delante.
    const actores=[game.player,...Mision.visibles(game.mission)].sort((a,b)=>a.y-b.y);
    for(const actor of actores){
      if(actor===game.player)drawHero();
      else drawEnemy(actor);
    }
    for(const grano of game.mission.granos)dibujarGrano(grano);
    drawImpactBurst();
    if(debugHitboxes.checked)drawHitboxes();
    ctx.restore();
    // Marcador de vida del jugador, persistente durante el combate.
    ctx.fillStyle='#143b36e0';ctx.fillRect(18,50,203,33);
    ctx.textAlign='left';ctx.font='bold 18px system-ui';
    ctx.fillStyle='#ffe1a0';
    ctx.fillText('VIDA '+ '♥'.repeat(game.player.hp)+
      '♡'.repeat(config.personaje.vida-game.player.hp),28,73);
    if(!game.defeated && !game.collected){
      const m=game.mission;
      ctx.textAlign='right';ctx.font='bold 20px system-ui';
      const aviso=m.fase==='combate'?'COMBAT '+(m.indice+1)+'/'+Mision.encuentros.length:
        m.fase==='tira-li'?'CAMÍ LLIURE':'MESTRE SERRANO';
      const ancho=ctx.measureText(aviso).width+28;
      rect(882-ancho,50,ancho,33,'#143b36ed');
      ctx.fillStyle='#ffe1a0';ctx.fillText(aviso,868,73);
      if(m.fase==='tira-li'){
        ctx.textAlign='right';ctx.font='bold 36px monospace';
        ctx.fillStyle=Math.floor(game.elapsed*3)%2?'#f7e3a7':'#fff9dc';
        ctx.shadowColor='#644a28';ctx.shadowBlur=6;
        rotulo('TIRA-LI! →',865,235,'#4d392e');
        ctx.shadowBlur=0;
      }
    }
    if(game.defeated){
      ctx.fillStyle='#321b22e8';ctx.fillRect(209,154,482,150);
      ctx.textAlign='center';ctx.fillStyle='#ffe2a4';
      ctx.font='bold 28px system-ui';
      ctx.fillText('ELS PÈSOLS T’HAN TOMBAT!',450,215);
      ctx.font='17px system-ui';ctx.fillStyle='#fff1cf';
      ctx.fillText('Pulsa «Volver a empezar» para reintentarlo',450,257);
    }else if(game.collected){
      ctx.fillStyle='#183d36dd';ctx.fillRect(235,150,430,125);
      ctx.textAlign='center';ctx.fillStyle='#f8dc95';ctx.font='bold 31px system-ui';
      ctx.fillText('TRAM 1.1 COMPLET!',450,203);
      ctx.fillStyle='#fff4d2';ctx.font='17px system-ui';
      ctx.fillText('Cap a l’Església de Sales...',450,241);
    }
  }
    let last=0;
  function loop(timestamp){
    const delta=Math.min((timestamp-last)/1000||0,.05);
    last=timestamp;update(delta);render();requestAnimationFrame(loop);
  }
  reset();requestAnimationFrame(loop);
})();
