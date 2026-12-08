import * as db from './db.js';
import { MEDS } from './meds-data.js';
import { renderCalcList, renderCalc, catButtons, CATS, catOf } from './calc.js';
import { renderGuideList, renderGuide } from './guides.js';
import { ICONS } from './icons.js';

const NAV = [
  ['#/', 'home', 'home', 'Hoje'], ['#/pacientes', 'pacientes', 'bed', 'Pacientes'], ['#/agenda', 'agenda', 'calendar', 'Agenda'],
  ...CATS.map(c => [`#/calc?c=${c.id}`, c.id, c.icon, c.curto]),
  ['#/procedimentos', 'proc', 'clipboard', 'Procedimentos'], ['#/medicamentos', 'meds', 'pill', 'Remédios'], ['#/estudo', 'estudo', 'book', 'Guias'], ['#/ajustes', 'ajustes', 'shield', 'Backup'],
];
document.getElementById('nav').innerHTML = NAV.map(([h, r, i, l]) => `<a href="${h}" data-r="${r}"><span class="ic">${ICONS[i]}</span>${l}</a>`).join('');

const $ = s => document.querySelector(s);
const main = () => $('#main');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const norm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const today = () => { const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); };
const fmtDate = iso => { if (!iso) return ''; const [y, m, d] = iso.split('-'); return `${d}/${m}/${y}`; };
const WEEK = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
const MONTHS = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];

// ---------- Modelo de evolução ----------
// Modelo "Evolução Integrada UTI" no formato do Tasy (estrutura apenas, sem dados de pacientes).
// starter: texto inicial do campo. tasy:false = campo só do app (não entra no texto copiado).
const MED_SECTION = 'Medicações em uso';
const DEFAULT_TEMPLATE = [
  { t: 'Turno da Evolução', starter: 'Evolução UTI Dia 12h', rows: 1, hint: 'Admissão UTI · Evolução UTI Dia 12h · Evolução UTI Noite 12h' },
  { t: 'DX - Lista de Problemas (diagnósticos) com Datas', starter: 'Admissão hospitalar: \nAdmissão UTI: \n\nP0 \nP1 ', rows: 5 },
  { t: 'Resumo do caso / Relato cronológico / Principais Eventos', starter: '\n\nHMP: \nMUC: \nHCV: \nAlergias: \nCirurgias: ', rows: 6 },
  { t: 'S-Subjetivo', rows: 2, hint: 'Queixas, RASS se sedado' },
  { t: '1. Sist. Neurológico / Sedação / Analgesia', rows: 3, hint: 'RASS/Glasgow, sedação e analgesia (mL/h), pupilas, déficits, sinais meníngeos' },
  { t: '2. Sist. Cardiovascular / Hemodinâmica / DVA', starter: 'PA  x  mmHg · FC  bpm\nDVA: \nAC: \nTEC: ', rows: 4 },
  { t: '3. Sist. Respiratório / VM / Gasometria / PaO2/FiO2', starter: 'SatO2 %\nVentilação: \nAP: \nGaso arterial: ', rows: 4, hint: 'Modo, PEEP, FiO2, Pcontrole/VC, FR, P/F' },
  { t: '4. Sist. Gastrointest. /Glicemias / Nutrição', starter: 'ABD: \nEvacuação: \nDieta: \nGlicemias: ', rows: 4 },
  { t: '5. Sist. Renal / Diurese / BH / Eletrólitos', starter: 'Diurese:  mL/12h\nBH:  mL/12h\nCr  / Ur  / Na  / K  / Ca  / Mg ', rows: 3 },
  { t: '6. Infecioso / Febre /  Leucócitos / PCR', starter: 'Tmax: \nLeuco: \nPCR: \nATB: ', rows: 3 },
  { t: '7. Sist. Hematológico/ Hb/ plaquetas / Coagulação', starter: 'Hb  / Ht \nPlaquetas: \nProfilaxia TEV: ', rows: 3 },
  { t: 'Análise da evolução clínica do paciente', rows: 4 },
  { t: 'Plano Terapêutico / Antibioticoterapia', rows: 2 },
  { t: 'Condutas tomadas por sistema', starter: 'SNC: \nSCV: \nSR: \nSGI: \nSGU: \nINFECCIOSO: \nHEMATO: \nOUTROS: ', rows: 8 },
  { t: 'Dispositivos Invasivos / Datas', rows: 2, hint: 'ex.: AVC (data), TOT (data), SVD (data), SNE (data)' },
  { t: 'Data Culturas / Resultados', rows: 2 },
  { t: 'PESQUISA COVID', rows: 1 },
  { t: MED_SECTION, rows: 4, tasy: false, hint: 'Só no app: uma medicação por linha. Alimenta a sua lista de remédios.' },
];
const sectionDefs = list => list.map(x => typeof x === 'string' ? { t: x, rows: 2 } : x);
async function getTemplate() {
  const s = await db.get('settings', 'template');
  return s?.sections?.length ? sectionDefs(s.sections) : DEFAULT_TEMPLATE;
}

// ---------- Detecção de medicamentos ----------
const MED_INDEX = MEDS.map(m => ({
  med: m,
  terms: [m.nome, ...m.aliases].map(norm).filter(t => t.length >= 3),
}));
function findMeds(text) {
  const t = ' ' + norm(text).replace(/[^a-z0-9%,+\- ]+/g, ' ') + ' ';
  const found = new Set();
  for (const { med, terms } of MED_INDEX) {
    if (terms.some(term => new RegExp(`(^|[^a-z0-9])${term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}([^a-z0-9]|$)`).test(t))) found.add(med.nome);
  }
  return [...found];
}
// Linhas da seção "Medicações em uso" que não batem com a base viram itens "a catalogar".
function unknownMedLines(text) {
  return String(text || '').split(/\n|;/).map(l => l.trim()).filter(Boolean)
    .filter(l => findMeds(l).length === 0)
    .map(l => l.replace(/^[-•*\d.)\s]+/, '').split(/\s+\d/)[0].trim())
    .filter(l => l.length >= 3 && l.length <= 60);
}
async function registerMeds(evo) {
  const medsSection = evo.sections?.[MED_SECTION] || '';
  const fullText = Object.values(evo.sections || {}).join('\n') + '\n' + (evo.freeText || '');
  const names = findMeds(fullText);
  const unknown = unknownMedLines(medsSection);
  const mine = await db.all('myMeds');
  const byKey = Object.fromEntries(mine.map(m => [m.key, m]));
  for (const [name, known] of [...names.map(n => [n, true]), ...unknown.map(n => [n, false])]) {
    const key = norm(name);
    const cur = byKey[key];
    if (cur) {
      if (!cur.evoIds?.includes(evo.id)) { cur.evoIds = [...(cur.evoIds || []), evo.id]; cur.lastSeen = evo.date; cur.deleted = false; await db.put('myMeds', cur); }
    } else {
      const item = { id: 'med-' + key.replace(/[^a-z0-9]+/g, '-'), key, nome: name, known, firstSeen: evo.date, lastSeen: evo.date, evoIds: [evo.id] };
      byKey[key] = item;
      await db.put('myMeds', item);
    }
  }
  return { names, unknown };
}

// ---------- Utilidades de UI ----------
function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('show'), 2600);
}
async function copyText(text) {
  try { await navigator.clipboard.writeText(text); toast('Copiado. Cole no Tasy.'); }
  catch {
    const ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select();
    document.execCommand('copy'); ta.remove(); toast('Copiado.');
  }
}
function setTitle(t) { $('#title').textContent = t; document.title = t + ' · INTENSIVA'; }
function activeNav(r) { document.querySelectorAll('nav a').forEach(a => a.classList.toggle('on', a.dataset.r === r)); }
const LEITO_HINT = 'Use só leito e iniciais. Nunca nome, prontuário, CPF ou data de nascimento.';

// ---------- Telas ----------
const routes = {
  async '' () {
    setTitle('Hoje'); activeNav('home');
    const d = today();
    const patients = (await db.live('patients')).filter(p => p.active !== false).sort((a, b) => String(a.leito).localeCompare(String(b.leito), 'pt', { numeric: true }));
    const notes = await db.live('notes');
    const shifts = (await db.live('shifts')).filter(s => s.date === d);
    const evolvedToday = new Set(notes.filter(n => n.date === d).map(n => n.patientId));
    main().innerHTML = `
      <section class="card">
        <h2>${WEEK[new Date(d + 'T12:00').getDay()]}, ${fmtDate(d)}</h2>
        <p class="muted">${evolvedToday.size} de ${patients.length} pacientes evoluídos hoje.</p>
        <div class="row"><a class="btn" href="#/pacientes/novo">+ Paciente</a><a class="btn ghost" href="#/plantao/novo?date=${d}">+ Plantão de hoje</a></div>
      </section>
      <section class="card"><h3>Pacientes ativos</h3>
        ${patients.length ? `<ul class="list">${patients.map(p => `
          <li><a href="#/paciente/${p.id}"><b>Leito ${esc(p.leito)}</b> · ${esc(p.iniciais)} <span class="muted">${esc(p.hd || '')}</span></a>
          ${evolvedToday.has(p.id) ? '<span class="tag ok">evoluído</span>' : `<a class="tag warn" href="#/evolucao/nova?p=${p.id}">evoluir</a>`}</li>`).join('')}</ul>`
        : '<p class="muted">Nenhum paciente ativo. Adicione com "+ Paciente".</p>'}
      </section>
      <section class="card"><h3>Plantão de hoje</h3>
        ${shifts.length ? shifts.map(shiftSummary).join('') : '<p class="muted">Nenhum plantão registrado hoje.</p>'}
      </section>`;
  },

  async pacientes() {
    setTitle('Pacientes'); activeNav('pacientes');
    const all = (await db.live('patients')).sort((a, b) => (b.active !== false) - (a.active !== false) || String(a.leito).localeCompare(String(b.leito), 'pt', { numeric: true }));
    main().innerHTML = `
      <div class="row"><a class="btn" href="#/pacientes/novo">+ Paciente</a></div>
      <ul class="list card">${all.map(p => `<li><a href="#/paciente/${p.id}"><b>Leito ${esc(p.leito)}</b> · ${esc(p.iniciais)} <span class="muted">${esc(p.hd || '')}</span></a>
        <span class="tag ${p.active === false ? '' : 'ok'}">${p.active === false ? 'alta/saída' : 'ativo'}</span></li>`).join('') || '<li class="muted">Nenhum paciente ainda.</li>'}</ul>`;
  },

  async 'pacientes/novo'() { return patientForm({ active: true, admissao: today() }); },
  async 'paciente/editar'(id) { return patientForm(await db.get('patients', id)); },

  async paciente(id) {
    const p = await db.get('patients', id); if (!p) return notFound();
    setTitle(`Leito ${p.leito} · ${p.iniciais}`); activeNav('pacientes');
    const notes = (await db.live('notes')).filter(n => n.patientId === id).sort((a, b) => b.date.localeCompare(a.date) || b.updatedAt - a.updatedAt);
    main().innerHTML = `
      <section class="card">
        <p><b>HD:</b> ${esc(p.hd || '-')}</p>
        <p class="muted">Idade: ${esc(p.idade || '-')} · Admissão UTI: ${fmtDate(p.admissao)} ${p.admissao ? `(D${daysBetween(p.admissao, today()) + 1})` : ''}</p>
        ${p.obs ? `<p>${esc(p.obs)}</p>` : ''}
        <div class="row"><a class="btn" href="#/evolucao/nova?p=${id}">+ Evolução</a><a class="btn ghost" href="#/paciente/editar/${id}">Editar</a></div>
      </section>
      <section class="card"><h3>Evoluções</h3>
        <ul class="list">${notes.map(n => `<li><a href="#/evolucao/${n.id}"><b>${fmtDate(n.date)}</b> <span class="muted">${esc(firstLine(n))}</span></a></li>`).join('') || '<li class="muted">Nenhuma evolução.</li>'}</ul>
      </section>`;
  },

  async 'evolucao/nova'() {
    const pid = new URLSearchParams(location.hash.split('?')[1]).get('p');
    const p = await db.get('patients', pid); if (!p) return notFound();
    const prev = (await db.live('notes')).filter(n => n.patientId === pid).sort((a, b) => b.date.localeCompare(a.date))[0];
    // Começa da evolução anterior (exceto intercorrências), como na prática do dia a dia.
    let sections;
    if (prev) sections = { ...prev.sections };
    else {
      sections = Object.fromEntries((await getTemplate()).filter(d => d.starter).map(d => [d.t, d.starter]));
      sections['Turno da Evolução'] = 'Admissão UTI';
      if (p.hd) sections['DX - Lista de Problemas (diagnósticos) com Datas'] = `Admissão UTI: ${fmtDate(p.admissao)}\n\nP1 ${p.hd}`;
    }
    return evoForm({ patientId: pid, date: today(), sections, mode: 'template' }, p, !!prev);
  },
  async evolucao(id) {
    const n = await db.get('notes', id); if (!n) return notFound();
    return evoForm(n, await db.get('patients', n.patientId));
  },

  async agenda() {
    setTitle('Agenda'); activeNav('agenda');
    const q = new URLSearchParams(location.hash.split('?')[1]);
    const ym = q.get('m') || today().slice(0, 7);
    const [y, m] = ym.split('-').map(Number);
    const first = new Date(y, m - 1, 1), days = new Date(y, m, 0).getDate();
    const notes = await db.live('notes'), shifts = await db.live('shifts');
    const cnt = {}, sh = {};
    notes.forEach(n => { if (n.date.startsWith(ym)) (cnt[n.date] ||= new Set()).add(n.patientId); });
    shifts.forEach(s => { if (s.date.startsWith(ym)) (sh[s.date] ||= []).push(s); });
    const prevM = new Date(y, m - 2, 1), nextM = new Date(y, m, 1);
    const ymStr = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    let cells = '';
    for (let i = 0; i < first.getDay(); i++) cells += '<div></div>';
    for (let d = 1; d <= days; d++) {
      const iso = `${ym}-${String(d).padStart(2, '0')}`;
      cells += `<a class="day ${iso === today() ? 'today' : ''}" href="#/dia/${iso}"><span>${d}</span>
        ${cnt[iso] ? `<small class="dot p">${cnt[iso].size} pac</small>` : ''}${sh[iso] ? `<small class="dot s">plantão</small>` : ''}</a>`;
    }
    main().innerHTML = `
      <div class="row between"><a class="btn ghost" href="#/agenda?m=${ymStr(prevM)}">‹</a><h2>${MONTHS[m - 1]} ${y}</h2><a class="btn ghost" href="#/agenda?m=${ymStr(nextM)}">›</a></div>
      <div class="cal">${WEEK.map(w => `<div class="wd">${w}</div>`).join('')}${cells}</div>
      <p class="muted">Toque num dia para ver os pacientes evoluídos e os plantões.</p>`;
  },

  async dia(iso) {
    setTitle(fmtDate(iso)); activeNav('agenda');
    const notes = (await db.live('notes')).filter(n => n.date === iso);
    const pats = Object.fromEntries((await db.all('patients')).map(p => [p.id, p]));
    const shifts = (await db.live('shifts')).filter(s => s.date === iso);
    main().innerHTML = `
      <section class="card"><h3>Pacientes acompanhados</h3>
        <ul class="list">${notes.map(n => { const p = pats[n.patientId] || {}; return `<li><a href="#/evolucao/${n.id}"><b>Leito ${esc(p.leito)}</b> · ${esc(p.iniciais)} <span class="muted">${esc(p.hd || '')}</span></a></li>`; }).join('') || '<li class="muted">Nenhuma evolução neste dia.</li>'}</ul>
      </section>
      <section class="card"><h3>Plantões</h3>
        ${shifts.map(shiftSummary).join('') || '<p class="muted">Nenhum plantão.</p>'}
        <a class="btn" href="#/plantao/novo?date=${iso}">+ Plantão</a>
      </section>`;
  },

  async 'plantao/novo'() {
    const date = new URLSearchParams(location.hash.split('?')[1]).get('date') || today();
    return shiftForm({ date, turno: 'Diurno 12h', local: 'UTI', tasks: [], procedimentos: '', notas: '' });
  },
  async plantao(id) { const s = await db.get('shifts', id); return s ? shiftForm(s) : notFound(); },

  async medicamentos() {
    setTitle('Medicamentos'); activeNav('meds');
    const q = new URLSearchParams(location.hash.split('?')[1]);
    const tab = q.get('t') || 'meus';
    const mine = (await db.live('myMeds')).sort((a, b) => a.nome.localeCompare(b.nome, 'pt'));
    const groups = {};
    const list = tab === 'meus'
      ? mine.map(mm => ({ ...(MEDS.find(m => norm(m.nome) === mm.key) || { nome: mm.nome, grupo: 'A catalogar', classe: 'Ainda sem ficha' }), count: mm.evoIds?.length || 0 }))
      : tab === 'inj' ? MEDS.filter(m => m.injetavel) : MEDS;
    list.forEach(m => (groups[m.grupo] ||= []).push(m));
    main().innerHTML = `
      <div class="tabs"><a class="${tab === 'meus' ? 'on' : ''}" href="#/medicamentos?t=meus">Dos meus pacientes (${mine.length})</a>
        <a class="${tab === 'inj' ? 'on' : ''}" href="#/medicamentos?t=inj">Injetáveis</a>
        <a class="${tab === 'todos' ? 'on' : ''}" href="#/medicamentos?t=todos">Todos</a></div>
      <input id="medq" class="search" placeholder="Buscar medicamento, classe ou indicação">
      <p class="warnbox">Rascunho para estudo. Confira dose e diluição com a bula, a farmácia e o protocolo do hospital.</p>
      <div id="medlist">${Object.keys(groups).sort((a, b) => a.localeCompare(b, 'pt')).map(g => `
        <section class="card grp"><h3>${esc(g)}</h3><ul class="list">${groups[g].map(m => `
          <li data-s="${esc(norm([m.nome, m.classe, m.indicacao, ...(m.aliases || [])].join(' ')))}"><a href="#/med/${encodeURIComponent(m.nome)}"><b>${esc(m.nome)}</b> <span class="muted">${esc(m.classe)}</span></a>${m.count ? `<span class="tag">${m.count} evol.</span>` : ''}</li>`).join('')}</ul></section>`).join('')
        || '<p class="muted">Os medicamentos aparecem aqui sozinhos quando você salva uma evolução que os cita.</p>'}</div>`;
    $('#medq').oninput = e => {
      const v = norm(e.target.value);
      document.querySelectorAll('#medlist li').forEach(li => li.hidden = v && !li.dataset.s.includes(v));
      document.querySelectorAll('#medlist .grp').forEach(s => s.hidden = ![...s.querySelectorAll('li')].some(li => !li.hidden));
    };
  },

  async med(name) {
    name = decodeURIComponent(name);
    activeNav('meds'); setTitle(name);
    const m = MEDS.find(x => x.nome === name);
    const mine = (await db.live('myMeds')).find(x => x.key === norm(name));
    main().innerHTML = m ? `
      <section class="card">
        <p class="muted">${esc(m.classe)} · ${esc(m.grupo)}</p>
        <dl><dt>Função</dt><dd>${esc(m.funcao)}</dd><dt>Indicação</dt><dd>${esc(m.indicacao)}</dd>
        <dt>Apresentação</dt><dd>${esc(m.apresentacao)}</dd><dt>Posologia / dose</dt><dd>${esc(m.posologia)}</dd>
        ${m.diluicao ? `<dt>Diluição usual</dt><dd>${esc(m.diluicao)}</dd>` : ''}
        ${m.aliases.length ? `<dt>Outros nomes</dt><dd>${esc(m.aliases.join(', '))}</dd>` : ''}</dl>
        <p class="warnbox">Rascunho para estudo. Confira com a bula e o protocolo do hospital.</p>
      </section>` : `<section class="card"><p>Este medicamento apareceu nas suas evoluções mas ainda não tem ficha. Ele entra na próxima atualização do conteúdo.</p></section>`;
    if (mine) main().innerHTML += `<section class="card"><p class="muted">Apareceu em ${mine.evoIds.length} evolução(ões). Primeira vez: ${fmtDate(mine.firstSeen)}.</p></section>`;
  },

  async calc(id) {
    if (!id) {
      const c = new URLSearchParams(location.hash.split('?')[1]).get('c');
      const cat = CATS.find(x => x.id === c);
      activeNav(cat ? cat.id : '');
      setTitle(cat ? cat.nome : 'Calculadoras'); renderCalcList(main(), esc, c);
      return;
    }
    activeNav(catOf(id)?.id);
    const c = renderCalc(main(), esc, id); setTitle(c ? c.nome : 'Calculadora');
  },

  async estudo() {
    setTitle('Guias'); activeNav('estudo'); renderGuideList(main(), esc);
  },
  async guia(id) {
    const g = renderGuide(main(), esc, id); activeNav(g?.isProc ? 'proc' : 'estudo'); setTitle(g ? g.titulo : 'Guia');
  },
  async procedimentos() {
    setTitle('Procedimentos'); activeNav('proc'); renderGuideList(main(), esc, true);
  },

  async ajustes() {
    setTitle('Backup e ajustes'); activeNav('ajustes');
    const tpl = await getTemplate();
    const persisted = navigator.storage?.persisted ? await navigator.storage.persisted() : false;
    const last = (await db.get('settings', 'lastBackup'))?.at;
    main().innerHTML = `
      <section class="card"><h3>Backup e sincronização</h3>
        <p>Seus pacientes ficam só neste aparelho. Para levar ao outro aparelho, exporte aqui e importe lá. A importação junta os dados e mantém a versão mais recente de cada item.</p>
        <p class="muted">Último backup exportado: ${last ? new Date(last).toLocaleString('pt-BR') : 'nunca'}. Armazenamento persistente: ${persisted ? 'sim' : 'não confirmado'}.</p>
        <label>Senha do backup<input id="pw" type="password" autocomplete="new-password" placeholder="mínimo 8 caracteres"></label>
        <div class="row"><button class="btn" id="exp">Exportar backup</button>
        <label class="btn ghost">Importar backup<input id="imp" type="file" accept=".intensiva,application/json,text/plain" hidden></label></div>
      </section>
      <section class="card"><h3>Modelo de evolução</h3>
        <p class="muted">Uma seção por linha. O padrão segue a Evolução Integrada UTI do Tasy. Mantenha "Medicações em uso" para a lista de remédios se atualizar sozinha.</p>
        <textarea id="tpl" rows="12">${esc(tpl.map(d => d.t).join('\n'))}</textarea>
        <div class="row"><button class="btn" id="savetpl">Salvar modelo</button><button class="btn ghost" id="resettpl">Voltar ao padrão</button></div>
      </section>`;
    $('#exp').onclick = async () => {
      const pw = $('#pw').value; if (pw.length < 8) return toast('Use uma senha com pelo menos 8 caracteres.');
      const data = await db.exportBackup(pw);
      const blob = new Blob([data], { type: 'application/octet-stream' });
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `intensiva-${today()}.intensiva`; a.click();
      await db.put('settings', { id: 'lastBackup', at: Date.now() });
      toast('Backup exportado.');
    };
    $('#imp').onchange = async e => {
      const f = e.target.files[0]; if (!f) return;
      try { const r = await db.importBackup(await f.text(), $('#pw').value); toast(`Importado: ${r.added} novos, ${r.updated} atualizados.`); }
      catch (err) { toast(err.message); }
      e.target.value = '';
    };
    $('#savetpl').onclick = async () => { await db.put('settings', { id: 'template', sections: $('#tpl').value.split('\n').map(s => s.trim()).filter(Boolean) }); toast('Modelo salvo.'); };
    $('#resettpl').onclick = async () => { await db.put('settings', { id: 'template', sections: [] }); routes.ajustes(); };
  },
};

// ---------- Formulários ----------
function patientForm(p) {
  setTitle(p.id ? 'Editar paciente' : 'Novo paciente'); activeNav('pacientes');
  main().innerHTML = `<form class="card" id="f">
    <p class="warnbox">${LEITO_HINT}</p>
    <div class="grid2"><label>Leito<input name="leito" required value="${esc(p.leito)}"></label>
    <label>Iniciais<input name="iniciais" required maxlength="6" pattern="[A-Za-zÀ-ú. ]{1,6}" value="${esc(p.iniciais)}" placeholder="ex.: J.S.M."></label>
    <label>Idade<input name="idade" inputmode="numeric" value="${esc(p.idade)}"></label>
    <label>Admissão na UTI<input name="admissao" type="date" value="${esc(p.admissao)}"></label></div>
    <label>Hipótese diagnóstica / diagnósticos<input name="hd" value="${esc(p.hd)}"></label>
    <label>Observações<textarea name="obs" rows="3">${esc(p.obs)}</textarea></label>
    <label class="check"><input type="checkbox" name="active" ${p.active !== false ? 'checked' : ''}> Ainda internado na UTI</label>
    <div class="row"><button class="btn">Salvar</button>${p.id ? '<button type="button" class="btn danger" id="del">Apagar</button>' : ''}</div></form>`;
  $('#f').onsubmit = async e => {
    e.preventDefault();
    const fd = new FormData(e.target);
    Object.assign(p, Object.fromEntries(fd), { active: fd.get('active') === 'on' });
    await db.put('patients', p); location.hash = '#/paciente/' + p.id;
  };
  if (p.id) $('#del').onclick = async () => { if (confirm('Apagar este paciente?')) { await db.del('patients', p.id); location.hash = '#/pacientes'; } };
}

async function evoForm(n, p, fromPrev) {
  setTitle(`Evolução · Leito ${p?.leito ?? ''}`); activeNav('pacientes');
  const tpl = await getTemplate();
  const extra = Object.keys(n.sections || {}).filter(k => !tpl.some(d => d.t === k) && n.sections[k]).map(t => ({ t, rows: 2 }));
  const secs = [...tpl, ...extra];
  main().innerHTML = `<form class="card" id="f">
    <div class="row between"><label>Data<input type="date" name="date" value="${esc(n.date)}"></label>
      <div class="tabs small"><a href="#" data-m="template" class="${n.mode !== 'free' ? 'on' : ''}">Por sistemas</a><a href="#" data-m="free" class="${n.mode === 'free' ? 'on' : ''}">Colar texto</a></div></div>
    ${fromPrev ? '<p class="muted">Copiei a evolução anterior. Atualize o que mudou.</p>' : ''}
    <p class="warnbox">${LEITO_HINT}</p>
    <div id="tplbox" ${n.mode === 'free' ? 'hidden' : ''}>${secs.map((d, i) => `<div class="sec"><div class="sechead"><span>${esc(d.t)}${d.tasy === false ? ' <small class="muted">(só no app)</small>' : ''}</span>${d.tasy === false ? '' : `<button type="button" class="mini" data-copy="${i}">copiar</button>`}</div>
      <textarea data-s="${esc(d.t)}" rows="${d.rows || 2}" placeholder="${esc(d.hint || '')}">${esc(n.sections?.[d.t] || '')}</textarea></div>`).join('')}</div>
    <div id="freebox" ${n.mode === 'free' ? '' : 'hidden'}><label>Evolução (cole aqui)<textarea name="freeText" rows="18">${esc(n.freeText || '')}</textarea></label></div>
    <div class="row sticky"><button class="btn">Salvar</button><button type="button" class="btn ghost" id="copy">Copiar tudo</button>${n.id ? '<button type="button" class="btn danger" id="del">Apagar</button>' : ''}</div>
    <div id="found" class="muted"></div></form>`;
  let mode = n.mode || 'template';
  document.querySelectorAll('[data-m]').forEach(a => a.onclick = e => {
    e.preventDefault(); mode = a.dataset.m;
    document.querySelectorAll('[data-m]').forEach(x => x.classList.toggle('on', x === a));
    $('#tplbox').hidden = mode === 'free'; $('#freebox').hidden = mode !== 'free';
  });
  const collect = () => {
    const sections = {};
    document.querySelectorAll('#tplbox textarea').forEach(t => { if (t.value.trim()) sections[t.dataset.s] = t.value.trim(); });
    return { ...n, date: $('[name=date]').value, mode, sections, freeText: $('[name=freeText]').value };
  };
  const asText = o => o.mode === 'free' ? o.freeText
    : 'EVOLUÇÃO INTEGRADA UTI\n\n' + secs.filter(d => d.tasy !== false && o.sections[d.t]).map(d => `${d.t} :\n${o.sections[d.t]}`).join('\n\n');
  $('#copy').onclick = () => copyText(asText(collect()));
  // Cópia campo a campo, para colar em cada campo do formulário do Tasy.
  document.querySelectorAll('[data-copy]').forEach(b => b.onclick = () => copyText(document.querySelectorAll('#tplbox textarea')[+b.dataset.copy].value));
  $('#f').onsubmit = async e => {
    e.preventDefault();
    const o = await db.put('notes', collect());
    const r = await registerMeds(o);
    toast(`Salvo. ${r.names.length} medicamento(s) reconhecido(s)${r.unknown.length ? `, ${r.unknown.length} a catalogar` : ''}.`);
    location.hash = '#/paciente/' + o.patientId;
  };
  if (n.id) $('#del').onclick = async () => { if (confirm('Apagar esta evolução?')) { await db.del('notes', n.id); location.hash = '#/paciente/' + n.patientId; } };
}

function shiftForm(s) {
  setTitle('Plantão ' + fmtDate(s.date)); activeNav('agenda');
  const taskRow = (t, i) => `<li><label class="check"><input type="checkbox" data-i="${i}" ${t.done ? 'checked' : ''}> <input class="inline" data-t="${i}" value="${esc(t.text)}"></label></li>`;
  main().innerHTML = `<form class="card" id="f">
    <div class="grid2"><label>Data<input type="date" name="date" value="${esc(s.date)}"></label>
    <label>Turno<select name="turno">${['Manhã', 'Tarde', 'Noite', 'Diurno 12h', 'Noturno 12h', '24h'].map(t => `<option ${t === s.turno ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
    <label>Local<input name="local" value="${esc(s.local)}"></label>
    <label>Preceptor / equipe<input name="equipe" value="${esc(s.equipe)}"></label></div>
    <h3>Tarefas</h3><ul class="list" id="tasks">${(s.tasks || []).map(taskRow).join('')}</ul>
    <div class="row"><input id="newtask" placeholder="Nova tarefa (ex.: coletar gaso leito 5)"><button type="button" class="btn ghost" id="addtask">Adicionar</button></div>
    <label>Procedimentos realizados<textarea name="procedimentos" rows="3" placeholder="ex.: AVC jugular D guiado por US (supervisionado)">${esc(s.procedimentos)}</textarea></label>
    <label>Notas / aprendizados do dia<textarea name="notas" rows="4">${esc(s.notas)}</textarea></label>
    <div class="row"><button class="btn">Salvar</button>${s.id ? '<button type="button" class="btn danger" id="del">Apagar</button>' : ''}</div></form>`;
  const sync = () => {
    s.tasks = [...document.querySelectorAll('#tasks li')].map(li => ({ text: li.querySelector('[data-t]').value, done: li.querySelector('[type=checkbox]').checked })).filter(t => t.text.trim());
  };
  const add = () => { const v = $('#newtask').value.trim(); if (!v) return; sync(); s.tasks.push({ text: v, done: false }); $('#tasks').innerHTML = s.tasks.map(taskRow).join(''); $('#newtask').value = ''; };
  $('#addtask').onclick = add;
  $('#newtask').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); add(); } };
  $('#f').onsubmit = async e => {
    e.preventDefault(); sync();
    Object.assign(s, Object.fromEntries(new FormData(e.target)));
    await db.put('shifts', s); toast('Plantão salvo.'); location.hash = '#/dia/' + s.date;
  };
  if (s.id) $('#del').onclick = async () => { if (confirm('Apagar este plantão?')) { await db.del('shifts', s.id); location.hash = '#/agenda'; } };
}

function shiftSummary(s) {
  const done = (s.tasks || []).filter(t => t.done).length;
  return `<a class="shift" href="#/plantao/${s.id}"><b>${esc(s.turno)}</b> · ${esc(s.local || '')} <span class="muted">${done}/${(s.tasks || []).length} tarefas</span>
    ${s.procedimentos ? `<br><small>${esc(s.procedimentos.split('\n')[0])}</small>` : ''}</a>`;
}
function firstLine(n) {
  const t = n.mode === 'free' ? n.freeText : (n.sections?.['Impressão'] || n.sections?.['Plano'] || n.sections?.['Diagnósticos / HD'] || '');
  return String(t || '').split('\n')[0].slice(0, 90);
}
function daysBetween(a, b) { return Math.round((new Date(b) - new Date(a)) / 864e5); }
function notFound() { main().innerHTML = '<p class="card">Não encontrado.</p>'; }

// ---------- Roteador ----------
async function route() {
  const path = location.hash.replace(/^#\/?/, '').split('?')[0];
  const parts = path.split('/');
  let fn, arg;
  for (let i = parts.length; i >= 0; i--) {
    const key = parts.slice(0, i).join('/');
    if (routes[key]) { fn = routes[key]; arg = parts.slice(i).join('/'); break; }
  }
  window.scrollTo(0, 0);
  try { await (fn || notFound)(arg); } catch (e) { console.error(e); main().innerHTML = `<p class="card">Erro: ${esc(e.message)}</p>`; }
}
window.addEventListener('hashchange', route);
route();

if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('./sw.js');
if (navigator.storage?.persist) navigator.storage.persist();
