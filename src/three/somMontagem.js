// Motor de audio sintetico Web Audio (cliques mecanicos, chave Phillips, cabo e bipe de POST)
export function criarAudioPcbs() {
  let ctx = null;
  let ativo = true;
  const getCtx = () => {
    if (!ativo) return null;
    try {
      if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
      if (ctx.state === 'suspended') ctx.resume();
      return ctx;
    } catch { return null; }
  };
  const tom = (freq, dur, tipo = 'sine', ganho = 0.08, delay = 0) => {
    const c = getCtx(); if (!c) return;
    const o = c.createOscillator(), g = c.createGain();
    o.type = tipo; o.frequency.setValueAtTime(freq, c.currentTime + delay);
    g.gain.setValueAtTime(0.0001, c.currentTime + delay);
    g.gain.exponentialRampToValueAtTime(ganho, c.currentTime + delay + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + delay + dur);
    o.connect(g); g.connect(c.destination);
    o.start(c.currentTime + delay); o.stop(c.currentTime + delay + dur + 0.02);
  };
  return {
    get ativo() { return ativo; },
    setAtivo(v) { ativo = Boolean(v); },
    snap() { tom(680, 0.045, 'triangle', 0.06); },
    clique() { tom(220, 0.06, 'square', 0.07); tom(480, 0.05, 'triangle', 0.06, 0.035); },
    parafuso() {
      for (let i = 0; i < 4; i++) tom(310 + i * 45, 0.045, 'sawtooth', 0.035, i * 0.065);
    },
    cabo() { tom(380, 0.05, 'sine', 0.06); tom(560, 0.07, 'triangle', 0.07, 0.045); },
    bipe() { tom(2100, 0.12, 'square', 0.03); },
    post() { tom(1000, 0.16, 'square', 0.07, 0.15); tom(520, 0.25, 'sine', 0.04, 0.35); },
  };
}
