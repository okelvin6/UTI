import { PHOTOS } from './photos.js';
import { PROCEDURES } from './procedures.js';
import { CADERNO, PILARES } from './caderno.js';
// Guias de consulta rápida (texto próprio, resumido). RASCUNHO PARA ESTUDO: revisar com preceptor e protocolos locais.
// Cada guia: id, titulo, grupo, ref, secoes [{h, html}] ; procedimentos têm material[] (checklist), passos[], complicacoes.

export const GUIDES = [
  // =================== VENTILAÇÃO MECÂNICA ===================
  {
    id: 'vm-inicial', grupo: 'Ventilação mecânica', titulo: 'Ajuste inicial do ventilador (pós-IOT)',
    ref: 'Diretrizes Brasileiras de Ventilação Mecânica, AMIB/SBPT 2013; ARDSNet 2000; ESICM 2023 (SDRA).',
    secoes: [
      { h: 'Antes de programar', html: `<ul><li>Calcule o <b>peso predito</b> pela altura e sexo (calculadora em VM). Nunca use o peso real para o volume corrente.</li>
        <li>Confirme a posição do tubo: capnografia, ausculta, RX (ponta 3–5 cm acima da carina). Anote a rima labial (geralmente 21 cm em mulheres e 23 cm em homens).</li>
        <li>Pressão do cuff entre 20 e 30 cmH2O.</li></ul>` },
      { h: 'Parâmetros de partida (adulto, sem doença obstrutiva)', html: `<table><tr><th>Parâmetro</th><th>Início sugerido</th></tr>
        <tr><td>Modo</td><td>VCV ou PCV assistido-controlado</td></tr>
        <tr><td>Volume corrente</td><td>6 mL/kg de peso predito (até 8 se pulmão normal)</td></tr>
        <tr><td>PCV: pressão controlada</td><td>Ajustar para atingir o VC alvo (em geral 10–15 acima da PEEP)</td></tr>
        <tr><td>Frequência respiratória</td><td>14–20 irpm, ajustar pelo pH/PaCO2</td></tr>
        <tr><td>PEEP</td><td>5–8 cmH2O (mais alta na SDRA moderada/grave)</td></tr>
        <tr><td>FiO2</td><td>Começar alto (60–100%) e reduzir rápido para SpO2 92–96%</td></tr>
        <tr><td>Fluxo (VCV)</td><td>40–60 L/min, onda descendente ou quadrada</td></tr>
        <tr><td>Tempo inspiratório (PCV)</td><td>0,8–1,2 s; relação I:E 1:2 a 1:3</td></tr>
        <tr><td>Sensibilidade</td><td>Fluxo 1–3 L/min ou pressão −1 a −2 cmH2O</td></tr></table>` },
      { h: 'Metas e limites de segurança', html: `<ul><li>Pressão de platô ≤ 30 cmH2O.</li><li>Driving pressure (platô − PEEP) ≤ 15 cmH2O.</li>
        <li>SpO2 92–96% (88–92% no DPOC retentor). PaO2 60–80 mmHg.</li><li>pH ≥ 7,25 a 7,30 (hipercapnia permissiva aceitável se não houver HIC).</li>
        <li>Colher gasometria 20–30 min após o ajuste.</li></ul>` },
      { h: 'Como corrigir pela gasometria', html: `<ul><li><b>PaCO2 alta / pH baixo:</b> aumentar FR (vigiando auto-PEEP) ou, se a mecânica permitir, o VC.</li>
        <li><b>PaCO2 baixa:</b> reduzir FR.</li><li><b>Hipoxemia:</b> aumentar FiO2 e PEEP (tabela PEEP/FiO2), checar tubo, secreção, pneumotórax, atelectasia, posição.</li>
        <li><b>Hiperóxia:</b> reduzir FiO2 primeiro, depois PEEP.</li></ul>` },
      { h: 'Situações especiais', html: `<ul><li><b>Asma/DPOC:</b> VC 6–8 mL/kg, FR baixa (10–14), fluxo alto (60–80 L/min), I:E ≥ 1:3 a 1:4 para esvaziar. Medir auto-PEEP (pausa expiratória).</li>
        <li><b>HIC/TCE:</b> PaCO2 35–40 mmHg (hiperventilação só como resgate breve), evitar hipoxemia, cabeceira 30°.</li>
        <li><b>Acidose metabólica grave:</b> manter a FR do paciente antes da IOT para não piorar o pH.</li></ul>` },
    ],
  },
  {
    id: 'vm-modos', grupo: 'Ventilação mecânica', titulo: 'Modos ventilatórios e curvas',
    ref: 'Diretrizes Brasileiras de Ventilação Mecânica, AMIB/SBPT 2013.',
    secoes: [
      { h: 'Conceitos', html: `<p>Todo ciclo tem <b>disparo</b> (quem inicia: tempo ou paciente), <b>limite</b> (o que fica fixo durante a inspiração) e <b>ciclagem</b> (o que encerra a inspiração).</p>` },
      { h: 'Comparação', html: `<table><tr><th>Modo</th><th>Você define</th><th>Varia</th><th>Cicla por</th><th>Uso</th></tr>
        <tr><td>VCV</td><td>VC, fluxo, FR</td><td>Pressões</td><td>Volume/tempo</td><td>Garantir VC, medir mecânica (platô)</td></tr>
        <tr><td>PCV</td><td>Pressão, Ti, FR</td><td>Volume corrente</td><td>Tempo</td><td>Limitar pressão, fluxo livre e confortável</td></tr>
        <tr><td>PSV</td><td>Pressão de suporte, PEEP</td><td>VC e FR (do paciente)</td><td>Fluxo (25% do pico)</td><td>Paciente com drive, desmame</td></tr>
        <tr><td>SIMV</td><td>Ciclos mandatórios + PSV</td><td>Misto</td><td>Misto</td><td>Pouco usado hoje</td></tr></table>` },
      { h: 'Na prática', html: `<ul><li>Em <b>VCV</b>, se a pressão de pico subir: separe resistência (pico − platô alto: secreção, broncoespasmo, tubo dobrado) de complacência (platô alto: SDRA, pneumotórax, intubação seletiva, distensão abdominal).</li>
        <li>Em <b>PCV</b>, a queda do VC com a mesma pressão indica piora da mecânica ou obstrução.</li>
        <li>Em <b>PSV</b>, FR > 30–35 ou uso de musculatura acessória sugere suporte insuficiente.</li></ul>` },
      { h: 'Assincronias comuns', html: `<ul><li><b>Disparo ineficaz:</b> esforço sem ciclo (auto-PEEP, sensibilidade ruim). Reduzir auto-PEEP, ajustar sensibilidade.</li>
        <li><b>Duplo disparo:</b> Ti curto ou VC baixo para a demanda. Aumentar Ti/VC ou sedar se SDRA grave.</li>
        <li><b>Autodisparo:</b> ciclos sem esforço (vazamento, água no circuito, sensibilidade alta).</li>
        <li><b>Fome de fluxo (VCV):</b> curva de pressão côncava. Aumentar fluxo ou mudar para PCV.</li></ul>` },
    ],
  },
  {
    id: 'vm-sdra', grupo: 'Ventilação mecânica', titulo: 'SDRA: ventilação protetora e resgate',
    ref: 'Berlim, JAMA 2012; Definição global de SDRA 2023 (AJRCCM 2024); ESICM 2023; PROSEVA, NEJM 2013.',
    secoes: [
      { h: 'Diagnóstico', html: `<ul><li>Início em até 1 semana de um insulto conhecido.</li><li>Opacidades bilaterais não explicadas por derrame, atelectasia ou nódulos.</li>
        <li>Não explicada só por insuficiência cardíaca ou hipervolemia.</li><li>P/F ≤ 300 com PEEP ≥ 5: leve 201–300, moderada 101–200, grave ≤ 100.</li></ul>` },
      { h: 'Pilares', html: `<ul><li>VC 4–6 mL/kg peso predito; platô ≤ 30; driving ≤ 15.</li><li>PEEP guiada por tabela PEEP/FiO2 (alta na moderada/grave) ou por mecânica.</li>
        <li><b>Prona</b> 16 h/dia ou mais se P/F < 150 apesar de otimização (benefício de mortalidade).</li>
        <li>Bloqueador neuromuscular: considerar nas primeiras 48 h na SDRA grave com assincronia.</li>
        <li>Balanço hídrico conservador após estabilização hemodinâmica.</li>
        <li>Refratária: avaliar ECMO VV em centro de referência.</li><li>Evitar manobras de recrutamento prolongadas (ART, JAMA 2017).</li></ul>` },
    ],
  },
  {
    id: 'vm-desmame', grupo: 'Ventilação mecânica', titulo: 'Desmame e extubação',
    ref: 'Diretrizes Brasileiras de Ventilação Mecânica, AMIB/SBPT 2013; ATS/ACCP 2017 (liberação da VM).',
    secoes: [
      { h: 'Critérios para o TRE (todos os dias)', html: `<ul><li>Causa da IOT resolvida ou melhorando.</li><li>Estável sem DVA ou com dose baixa e estável.</li>
        <li>P/F > 150–200 com PEEP ≤ 8 e FiO2 ≤ 40%.</li><li>Drive respiratório presente, despertar adequado (RASS 0 a −1), tosse eficaz.</li><li>pH ≥ 7,30, sem acidose importante.</li></ul>` },
      { h: 'Teste de respiração espontânea (TRE)', html: `<ul><li>PSV 5–8 cmH2O com PEEP 5 ou tubo T, por 30 a 120 min.</li>
        <li><b>Falha:</b> FR > 35, SpO2 < 90%, FC > 140 ou variação > 20%, PAS > 180 ou < 90, agitação, sudorese, uso de musculatura acessória.</li>
        <li>Índice de respiração rápida e superficial (FR/VC em litros) < 105 sugere sucesso.</li></ul>` },
      { h: 'Antes de extubar', html: `<ul><li>Nível de consciência, tosse e volume de secreção.</li><li>Teste de vazamento do cuff se IOT prolongada ou via aérea difícil.</li>
        <li>Alto risco de falha (> 65 anos, IC, DPOC, hipercapnia): extubar para VNI ou CNAF profilática.</li>
        <li>Jejum, cabeceira elevada, material de reintubação à mão.</li></ul>` },
    ],
  },
  {
    id: 'vni', grupo: 'Ventilação mecânica', titulo: 'VNI e cateter nasal de alto fluxo',
    ref: 'ERS/ATS 2017 (VNI); Diretrizes AMIB/SBPT 2013.',
    secoes: [
      { h: 'Boas indicações', html: `<ul><li>DPOC exacerbado com acidose respiratória (pH 7,25–7,35).</li><li>Edema agudo de pulmão cardiogênico (CPAP ou BiPAP).</li>
        <li>Pós-extubação em alto risco.</li><li>Imunossuprimido com IRpA leve (com cautela).</li></ul>` },
      { h: 'Contraindicações', html: `<ul><li>PCR, rebaixamento sem proteção de via aérea, vômitos, HDA.</li><li>Instabilidade hemodinâmica grave, trauma/cirurgia de face, obstrução de via aérea superior.</li><li>Incapacidade de cooperar.</li></ul>` },
      { h: 'Ajuste e reavaliação', html: `<ul><li>BiPAP: IPAP 10–12 e EPAP 5, subir IPAP de 2 em 2 para VC 6–8 mL/kg e FR < 25.</li>
        <li>Reavaliar em 1–2 h com gasometria. Sem melhora: <b>não atrasar a IOT</b>.</li>
        <li>CNAF: fluxo 40–60 L/min, FiO2 titulada. Índice ROX (SpO2/FiO2 ÷ FR) < 3,85 em 12 h sugere falha.</li></ul>` },
    ],
  },

  ...CADERNO,
  ...PROCEDURES.map(p => ({ ...p, grupo: 'Procedimentos' })),
];

// ---------- Interface ----------
const KEY = id => 'proc-check-' + id;
export function renderGuideList(main, esc, proc) {
  const groups = {};
  GUIDES.filter(g => (g.grupo === 'Procedimentos') === !!proc).forEach(g => (groups[g.grupo] ||= []).push(g));
  main.innerHTML = `<p class="warnbox">Resumos para estudo, revisados contra as referências citadas. Sempre siga o protocolo do serviço e o preceptor.</p>` +
    Object.entries(groups).map(([g, list]) => `<section class="card"><h3>${esc(g)}</h3><ul class="list">${list.map(x => `<li><a href="#/guia/${x.id}"><b>${esc(x.titulo)}</b></a></li>`).join('')}</ul></section>`).join('') +
    (proc ? '' : `<section class="card"><h3>Caderno: próximos capítulos</h3>${PILARES.map(p => { const feitos = new Set(CADERNO.filter(c => c.grupo === p.grupo).map(c => c.titulo.toLowerCase()));
      const falta = p.temas.filter(t => !feitos.has(t.toLowerCase())); return falta.length ? `<p><b>${esc(p.grupo)}</b><br><span class="muted">${falta.map(esc).join(' · ')}</span></p>` : ''; }).join('')}</section>`);
}
export function renderGuide(main, esc, id) {
  const g = GUIDES.find(x => x.id === id); if (!g) { main.innerHTML = '<p class="card">Não encontrado.</p>'; return null; }
  const saved = JSON.parse(localStorage.getItem(KEY(id)) || '[]');
  const isProc = g.grupo === 'Procedimentos';
  let html = isProc ? `<a class="back" href="#/procedimentos">‹ Procedimentos</a>` : `<a class="back" href="#/estudo">‹ Guias</a>`;
  const li = arr => arr.map(x => `<li>${esc(x)}</li>`).join('');
  const sec = (t, body, cls = '') => `<section class="card ${cls}"><h3>${t}</h3>${body}</section>`;
  if (g.indicacoes) html += `<div class="grid2">` + sec('Indicações', `<ul class="bul">${li(g.indicacoes)}</ul>`, 'ind') +
    (g.contraindicacoes ? sec('Contraindicações / cuidados', `<ul class="bul">${li(g.contraindicacoes)}</ul>`, 'contra') : '') + `</div>`;
  if (g.material) html += `<section class="card"><div class="row between"><h3>Checklist de material</h3><button class="mini" id="reset">limpar</button></div>
    <ul class="checklist">${g.material.map((m, i) => `<li><label class="check"><input type="checkbox" data-i="${i}" ${saved.includes(i) ? 'checked' : ''}> ${esc(m)}</label></li>`).join('')}</ul></section>`;
  if (g.preparo) html += sec('Preparo', `<ul class="bul">${li(g.preparo)}</ul>`);
  const ph = PHOTOS[id];
  if (ph) html += `<section class="card"><h3>Imagens</h3><div class="photos">${ph.map(p => `<figure class="photo"><img src="${p.src}" alt="${esc(p.leg)}" loading="lazy"><figcaption>${esc(p.leg)}<small><a href="${p.page}" target="_blank" rel="noopener">${esc(p.autor)}</a>, ${esc(p.lic)}, via Wikimedia Commons</small></figcaption></figure>`).join('')}</div></section>`;
  if (g.fases) { let n = 0;
    html += `<section class="card"><h3>Técnica passo a passo</h3>${g.fases.map((f, k) => `<div class="fase"><h4><span class="fn">${k + 1}</span>${esc(f.fase)}</h4><ol class="steps" start="${n + 1}">${f.itens.map(x => { n++; return `<li>${esc(x)}</li>`; }).join('')}</ol></div>`).join('')}</section>`; }
  if (g.passos) html += `<section class="card"><h3>Passo a passo</h3><ol class="steps">${g.passos.map(p => `<li>${esc(p)}</li>`).join('')}</ol></section>`;
  if (g.pos) html += sec('Depois do procedimento', `<ul class="bul">${li(g.pos)}</ul>`);
  if (g.erros) html += sec('Erros comuns', `<ul class="bul">${li(g.erros)}</ul>`, 'erros');
  if (Array.isArray(g.complicacoes)) html += sec('Complicações e conduta', `<table class="tbl"><thead><tr><th>Complicação</th><th>Conduta</th></tr></thead><tbody>${g.complicacoes.map(c => `<tr><td>${esc(c.c)}</td><td>${esc(c.conduta)}</td></tr>`).join('')}</tbody></table>`);
  else if (g.complicacoes) html += `<section class="card"><h3>Complicações e cuidados</h3><p>${esc(g.complicacoes)}</p></section>`;
  if (isProc) html += `<p class="warnbox">Rascunho de estudo: revise com o preceptor e siga o protocolo do serviço.</p>`;
  if (g.secoes) html += g.secoes.map(s => `<section class="card guide"><h3>${esc(s.h)}</h3>${s.html}</section>`).join('');
  html += `<p class="muted small">${g.atualizado ? `Atualizado em ${esc(g.atualizado)}. ` : ''}Referências: ${esc(g.ref)}</p>`;
  main.innerHTML = html;
  main.querySelectorAll('.checklist input').forEach(cb => cb.onchange = () => {
    const on = [...main.querySelectorAll('.checklist input:checked')].map(x => +x.dataset.i);
    localStorage.setItem(KEY(id), JSON.stringify(on));
  });
  main.querySelectorAll('.photo img').forEach(img => img.onclick = () => {
    const o = document.createElement('div'); o.className = 'lightbox'; o.innerHTML = `<img src="${img.src}" alt="">`; o.onclick = () => o.remove(); document.body.appendChild(o);
  });
  const rs = main.querySelector('#reset'); if (rs) rs.onclick = () => { localStorage.removeItem(KEY(id)); renderGuide(main, esc, id); };
  return { ...g, isProc };
}
