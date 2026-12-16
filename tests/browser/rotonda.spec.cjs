const {test, expect} = require('./juego.cjs');

test('el arroz cruza la rotonda y se puede llegar a Sales con el teclado', async ({page, browserName}, info) => {
  test.skip(browserName !== 'chromium', 'Recorrido completo en Chromium');
  // Reloj manual para recorrer el nivel con el bucle y el render originales.
  await page.addInitScript(() => {
    window.requestAnimationFrame = fn => { window.siguienteCuadro = fn; };
  });
  await page.goto('/');
  const datos = await page.evaluate(() => {
    let m, p;
    const motor = window.Mision;
    window.Mision = {...motor, avanzar(mision, jugador, ...args) {
      m = mision;
      p = jugador;
      motor.avanzar(m, p, ...args);
    }};
    const tecla = (key, pulsar) => window.dispatchEvent(
      new KeyboardEvent(pulsar ? 'keydown' : 'keyup', {key}));
    const disparos = new Set();
    const fotos = {};
    let anterior;
    for (let i = 1; i < 1400; i++) {
      window.siguienteCuadro(i * 40);
      if (m.fase === 'final' || !p.hp) break;
      const vivos = m.enemigos.filter(e => e.hp > 0);
      const objetivo = vivos.sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x))[0];
      if (vivos.some(e => e.groc && e.state === 'PRE_ATTACK' && e.stateTime > .4) && !fotos['aviso'+m.indice])
        fotos['aviso'+m.indice] = document.querySelector('#game').toDataURL('image/webp', .94);
      const grano = m.granos[0];
      if (grano) {
        disparos.add(m.indice);
        if (!fotos[m.indice] && grano.restante < 465)
          fotos[m.indice] = document.querySelector('#game').toDataURL('image/webp', .94);
      }
      const dx = objetivo ? objetivo.x - p.x : 999;
      const dy = objetivo ? objetivo.y - p.y : 0;
      const frente = dx < 0 ? 'ArrowLeft' : 'ArrowRight';
      let accion = frente;
      if (Math.abs(dx) < 121 && Math.abs(dy) > 40) accion = dy < 0 ? 'ArrowUp' : 'ArrowDown';
      else if (Math.abs(dx) < 121 && dx * p.facing >= 0) accion = 'j';
      if (anterior) tecla(anterior, false);
      tecla(accion, true);
      anterior = accion;
    }
    return {fotos, disparos:[...disparos], vida:p.hp, fase:m.fase, completados:m.completados};
  });
  for (const [indice, foto] of Object.entries(datos.fotos)) {
    await info.attach('arròs-' + indice, {
      body: Buffer.from(foto.split(',')[1], 'base64'), contentType: 'image/webp',
    });
  }
  expect(Object.keys(datos.fotos).sort()).toEqual(['2', '3', 'aviso2', 'aviso3']);
  expect(datos.disparos).toEqual([2, 3]);
  expect(datos.vida).toBeGreaterThan(0);
  expect(datos.completados).toBe(4);
  expect(datos.fase).toBe('final');
});
