const MAX_CAMPO = 80;
const MAX_SUGESTAO = 240;
const TIMEOUT_WEBHOOK_MS = 3000;

function limparTexto(valor, max) {
  if (typeof valor !== 'string') return '';
  return valor
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max);
}

function extrairCorpo(req) {
  if (!req || req.body == null) return null;
  if (typeof req.body === 'object' && !Array.isArray(req.body)) {
    return req.body;
  }
  if (typeof req.body === 'string') {
    try {
      const parsed = JSON.parse(req.body);
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : null;
    } catch {
      return null;
    }
  }
  return null;
}

async function enviarWebhook(url, registro) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_WEBHOOK_MS);
  try {
    const linhas = [
      '**Novo perfil anonimo na Bancada**',
      `Nivel: ${registro.nivel}`,
      `Faculdade/curso: ${registro.faculdade}`,
      `Estagio/trabalho: ${registro.estagio}`,
      `Foco: ${registro.foco}`,
    ];
    if (registro.sugestao) {
      linhas.push(`Sugestao: ${registro.sugestao}`);
    }

    const payload = {
      content: linhas.join('\n'),
      ...registro,
    };

    await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
  } catch {
    // Falha no webhook externo nunca deve interromper a resposta ao aluno.
  } finally {
    clearTimeout(timer);
  }
}

export default async function handler(req, res) {
  if (req.method === 'OPTIONS') {
    res.setHeader('Allow', 'POST, OPTIONS');
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST, OPTIONS');
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  const body = extrairCorpo(req);
  if (!body) {
    return res.status(400).json({ ok: false, error: 'Invalid JSON payload' });
  }

  const nivel = limparTexto(body.nivel, MAX_CAMPO);
  const faculdade = limparTexto(body.faculdade, MAX_CAMPO);
  const estagio = limparTexto(body.estagio, MAX_CAMPO);
  const foco = limparTexto(body.foco, MAX_CAMPO);
  const sugestao = limparTexto(body.sugestao, MAX_SUGESTAO);

  if (!nivel || !faculdade || !estagio || !foco) {
    return res.status(400).json({ ok: false, error: 'Missing required profile fields' });
  }

  const registro = {
    ts: new Date().toISOString(),
    nivel,
    faculdade,
    estagio,
    foco,
  };

  if (sugestao) {
    registro.sugestao = sugestao;
  }

  console.log('[PERFIL_ALUNO]', JSON.stringify(registro));

  const webhookUrl = typeof process.env.PERFIL_WEBHOOK_URL === 'string'
    ? process.env.PERFIL_WEBHOOK_URL.trim()
    : '';

  if (webhookUrl) {
    await enviarWebhook(webhookUrl, registro);
  }

  return res.status(200).json({ ok: true });
}
