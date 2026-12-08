import { ICONS } from './icons.js';
// Calculadoras de UTI (adulto). Fórmulas com referência. Conferir antes de decisão clínica.
const n = v => (v === '' || v == null || isNaN(+v)) ? null : +v;
const r = (x, d = 1) => x == null || !isFinite(x) ? '–' : (+x).toLocaleString('pt-BR', { maximumFractionDigits: d, minimumFractionDigits: 0 });
const out = (label, value, note = '', cls = '') => `<div class="res ${cls}"><span>${label}</span><b>${value}</b>${note ? `<small>${note}</small>` : ''}</div>`;
const need = '<p class="muted">Preencha os campos.</p>';
const sexo = { id: 'sexo', label: 'Sexo', type: 'select', options: [['M', 'Masculino'], ['F', 'Feminino']], def: 'M' };
const peso = { id: 'peso', label: 'Peso', unit: 'kg', shared: true };
const pbw = (s, alt) => (s === 'F' ? 45.5 : 50) + 0.91 * (alt - 152.4);

// Diluições usuais (editáveis na tela). massa em mcg (ou UI), volume em mL.
const DVA = {
  nora: { nome: 'Noradrenalina', massa: 16000, vol: 250, un: 'mcg/kg/min', dil: '4 amp (16 mg) + 234 mL SG5% = 250 mL' },
  adre: { nome: 'Adrenalina', massa: 16000, vol: 250, un: 'mcg/kg/min', dil: '16 mg em 250 mL' },
  vaso: { nome: 'Vasopressina', massa: 20, vol: 100, un: 'UI/min', dil: '1 amp (20 UI) + 100 mL SF' },
  dopa: { nome: 'Dopamina', massa: 250000, vol: 250, un: 'mcg/kg/min', dil: '5 amp (250 mg) + 200 mL SG5% = 250 mL' },
  dobuta: { nome: 'Dobutamina', massa: 250000, vol: 250, un: 'mcg/kg/min', dil: '1 amp (250 mg) + 230 mL SF/SG = 250 mL' },
  nipride: { nome: 'Nipride (nitroprussiato)', massa: 50000, vol: 250, un: 'mcg/kg/min', dil: '1 fr (50 mg) + 248 mL SG5%' },
  tridil: { nome: 'Tridil (nitroglicerina)', massa: 50000, vol: 250, un: 'mcg/min', dil: '1 amp (50 mg) + 240 mL SG5%' },
  fenta: { nome: 'Fentanil', massa: 2500, vol: 50, un: 'mcg/kg/h', dil: 'puro 50 mcg/mL (ex.: 50 mL)' },
  mida: { nome: 'Midazolam', massa: 150000, vol: 150, un: 'mg/kg/h', dil: '150 mg em 150 mL (1 mg/mL)' },
  propofol: { nome: 'Propofol 1%', massa: 10000, vol: 1, un: 'mg/kg/h', dil: 'puro 10 mg/mL' },
  dexmed: { nome: 'Dexmedetomidina', massa: 200, vol: 50, un: 'mcg/kg/h', dil: '200 mcg + 48 mL SF = 4 mcg/mL' },
};

export const CALCS = [
  // ---------------- Escores ----------------
  {
    id: 'sofa2', nome: 'SOFA-2 (2025)', grupo: 'Escores',
    ref: 'Ranzani OT et al. Development and Validation of the SOFA-2 Score. JAMA 2025;334(23):2090-2103. Substitui o SOFA de 1996.',
    fields: [
      { id: 'gcs', label: 'Glasgow (se sedado: o último antes da sedação)', def: 15 },
      { id: 'delir', label: 'Em uso de medicação para delirium', type: 'select', options: [['0', 'Não'], ['1', 'Sim']] },
      { id: 'pf', label: 'PaO2/FiO2', unit: 'mmHg' },
      { id: 'sf', label: 'SpO2/FiO2 (só se sem gaso e SpO2 < 98%)' },
      { id: 'resp', label: 'Suporte ventilatório avançado (CNAF, CPAP, VNI, VM)', type: 'select', options: [['0', 'Não'], ['1', 'Sim'], ['2', 'ECMO']] },
      { id: 'pam', label: 'PAM', unit: 'mmHg' },
      { id: 'ne', label: 'Noradrenalina + adrenalina (soma)', unit: 'mcg/kg/min', def: 0 },
      { id: 'outra', label: 'Outro vasopressor/inotrópico (vasopressina, dobutamina...)', type: 'select', options: [['0', 'Não'], ['1', 'Sim']] },
      { id: 'mec', label: 'Suporte circulatório mecânico (BIA, ECMO VA, DAV)', type: 'select', options: [['0', 'Não'], ['1', 'Sim']] },
      { id: 'bili', label: 'Bilirrubina total', unit: 'mg/dL' },
      { id: 'cr', label: 'Creatinina', unit: 'mg/dL' },
      { id: 'diu', label: 'Diurese', type: 'select', options: [['0', 'Normal'], ['1', '< 0,5 mL/kg/h por 6–12 h'], ['2', '< 0,5 mL/kg/h por ≥ 12 h'], ['3', '< 0,3 mL/kg/h por ≥ 24 h ou anúria ≥ 12 h']] },
      { id: 'trs', label: 'Terapia renal substitutiva (ou critério para TRS)', type: 'select', options: [['0', 'Não'], ['1', 'Sim']] },
      { id: 'plq', label: 'Plaquetas', unit: 'x10³/µL' },
    ],
    compute(v) {
      const gcs = n(v.gcs);
      let neuro = gcs == null ? 0 : gcs >= 15 ? 0 : gcs >= 13 ? 1 : gcs >= 9 ? 2 : gcs >= 6 ? 3 : 4;
      if (v.delir === '1' && neuro < 1) neuro = 1;
      const adv = v.resp !== '0' && v.resp != null;
      let resp = 0;
      const pf = n(v.pf), sf = n(v.sf);
      if (v.resp === '2') resp = 4;
      else if (pf != null) resp = pf > 300 ? 0 : pf > 225 ? 1 : (pf > 150 || !adv) ? 2 : (pf > 75) ? 3 : 4;
      else if (sf != null) resp = sf > 300 ? 0 : sf > 250 ? 1 : (sf > 200 || !adv) ? 2 : (sf > 120) ? 3 : 4;
      const ne = n(v.ne) || 0, outra = v.outra === '1', pam = n(v.pam);
      let cv;
      if (v.mec === '1') cv = 4;
      else if (ne > 0.4) cv = 4;
      else if (ne > 0.2) cv = outra ? 4 : 3;
      else if (ne > 0) cv = outra ? 3 : 2;
      else if (outra) cv = 2;
      else cv = pam != null && pam < 70 ? 1 : 0;
      const b = n(v.bili);
      const liver = b == null ? 0 : b <= 1.2 ? 0 : b <= 3 ? 1 : b <= 6 ? 2 : b <= 12 ? 3 : 4;
      const cr = n(v.cr);
      let kid = cr == null ? 0 : cr <= 1.2 ? 0 : cr <= 2 ? 1 : cr <= 3.5 ? 2 : 3;
      kid = Math.max(kid, +(v.diu || 0));
      if (v.trs === '1') kid = 4;
      const p = n(v.plq);
      const hem = p == null ? 0 : p > 150 ? 0 : p > 100 ? 1 : p > 80 ? 2 : p > 50 ? 3 : 4;
      const tot = neuro + resp + cv + liver + kid + hem;
      return out('SOFA-2 total', tot + ' / 24', 'Aumento agudo ≥ 2 pontos + infecção = sepse (Sepsis-3).', tot >= 8 ? 'bad' : tot >= 2 ? 'warn' : '') +
        `<p class="muted">Cérebro ${neuro} · Respiratório ${resp} · Cardiovascular ${cv} · Fígado ${liver} · Rim ${kid} · Hemostasia ${hem}</p>
        <p class="muted">Campo vazio conta 0. Vasopressor só conta em infusão contínua por ≥ 1 h. Dopamina isolada: 20 mcg/kg/min = 2, > 20–40 = 3, > 40 = 4.</p>`;
    },
  },
  {
    id: 'glasgow', nome: 'Escala de coma de Glasgow (com pupilas)', grupo: 'Escores',
    ref: 'Teasdale G, Jennett B. Lancet 1974; Brennan PM et al. GCS-P. J Neurosurg 2018.',
    fields: [
      { id: 'o', label: 'Abertura ocular', type: 'select', options: [['4', '4 Espontânea'], ['3', '3 Ao som'], ['2', '2 À pressão'], ['1', '1 Ausente'], ['NT', 'NT (não testável)']], def: '4' },
      { id: 'v', label: 'Resposta verbal', type: 'select', options: [['5', '5 Orientado'], ['4', '4 Confuso'], ['3', '3 Palavras'], ['2', '2 Sons'], ['1', '1 Ausente'], ['NT', 'NT (intubado)']], def: '5' },
      { id: 'm', label: 'Resposta motora', type: 'select', options: [['6', '6 Obedece comandos'], ['5', '5 Localiza'], ['4', '4 Flexão normal'], ['3', '3 Flexão anormal (decorticação)'], ['2', '2 Extensão (descerebração)'], ['1', '1 Ausente']], def: '6' },
      { id: 'p', label: 'Reatividade pupilar', type: 'select', options: [['0', 'Ambas reagem'], ['1', 'Uma não reage'], ['2', 'Nenhuma reage']], def: '0' },
    ],
    compute(v) {
      if (v.o === 'NT' || v.v === 'NT') return out('Glasgow', `AO ${v.o} RV ${v.v} RM ${v.m}`, 'Com item não testável, registre por componentes (ex.: RV NT/T).');
      const g = +v.o + +v.v + +v.m, gp = g - +v.p;
      return out('Glasgow', `${g} (AO ${v.o} RV ${v.v} RM ${v.m})`, g <= 8 ? 'TCE grave / considerar proteção de via aérea' : g <= 12 ? 'TCE moderado' : 'TCE leve', g <= 8 ? 'bad' : g <= 12 ? 'warn' : '') +
        out('GCS-P', gp, 'Glasgow menos a pontuação pupilar (1 a 15).');
    },
  },
  {
    id: 'rass', nome: 'RASS (agitação e sedação)', grupo: 'Escores',
    ref: 'Sessler CN et al. Am J Respir Crit Care Med 2002. Alvo habitual: RASS 0 a -2 (PADIS 2018).',
    fields: [{ id: 'x', label: 'Observação', type: 'select', def: '0', options: [
      ['4', '+4 Combativo, violento, risco para a equipe'], ['3', '+3 Muito agitado, puxa tubos e cateteres'], ['2', '+2 Agitado, movimentos sem propósito, briga com o ventilador'],
      ['1', '+1 Inquieto, ansioso, sem agressividade'], ['0', '0 Alerta e calmo'], ['-1', '-1 Sonolento, acorda à voz e mantém olhos abertos > 10 s'],
      ['-2', '-2 Sedação leve, acorda à voz < 10 s'], ['-3', '-3 Sedação moderada, movimento ou abertura ocular à voz, sem contato visual'],
      ['-4', '-4 Sedação profunda, sem resposta à voz, responde ao estímulo físico'], ['-5', '-5 Não desperta, sem resposta à voz ou estímulo físico']] }],
    compute: v => out('RASS', (+v.x > 0 ? '+' : '') + v.x, +v.x <= -3 ? 'Sedação profunda: avaliar despertar diário se não houver contraindicação.' : +v.x >= 2 ? 'Agitação: buscar causa (dor, delirium, hipoxemia, abstinência).' : 'Dentro do alvo habitual (0 a -2).', Math.abs(+v.x) >= 3 ? 'warn' : ''),
  },

  // ---------------- Hemodinâmica ----------------
  {
    id: 'dva', nome: 'Drogas em BIC: mL/h ⇄ dose', grupo: 'Drogas em infusão contínua',
    ref: 'Dose = vazão (mL/h) × concentração ÷ (peso × 60). Diluições padrão variam: confira a da sua UTI e edite massa/volume.',
    fields: [
      { id: 'd', label: 'Droga', type: 'select', options: Object.entries(DVA).map(([k, d]) => [k, d.nome]), def: 'nora' },
      peso,
      { id: 'massa', label: 'Quantidade total na solução (mcg ou UI)', placeholder: 'padrão da droga' },
      { id: 'vol', label: 'Volume total da solução', unit: 'mL', placeholder: 'padrão da droga' },
      { id: 'mlh', label: 'Vazão', unit: 'mL/h' },
      { id: 'dose', label: 'ou dose desejada (para calcular a vazão)' },
    ],
    compute(v) {
      const d = DVA[v.d]; const massa = n(v.massa) ?? d.massa, vol = n(v.vol) ?? d.vol, kg = n(v.peso);
      const c = massa / vol; // por mL
      const perKg = d.un.includes('/kg'), perH = d.un.endsWith('/h'), mg = d.un.startsWith('mg');
      const conv = x => mg ? x / 1000 : x; // mcg -> mg
      const unit = d.un.split('/')[0];
      let html = `<p class="muted">Diluição padrão: ${d.dil}. Concentração: ${r(conv(c), 3)} ${unit}/mL.</p>`;
      if (perKg && !kg) return html + need;
      const fator = (perKg ? kg : 1) * (perH ? 1 : 60);
      const mlh = n(v.mlh), dose = n(v.dose);
      if (mlh != null) html += out('Dose', `${r(conv(mlh * c / fator), 3)} ${d.un}`);
      if (dose != null) html += out('Vazão para a dose', `${r((mg ? dose * 1000 : dose) * fator / c, 1)} mL/h`);
      return mlh == null && dose == null ? html + need : html;
    },
  },
  {
    id: 'pam', nome: 'PAM (pressão arterial média)', grupo: 'Hemodinâmica', ref: 'PAM ≈ (PAS + 2 × PAD) / 3. Alvo inicial no choque séptico: ≥ 65 mmHg (SSC 2021).',
    fields: [{ id: 's', label: 'PAS', unit: 'mmHg' }, { id: 'd', label: 'PAD', unit: 'mmHg' }],
    compute: v => n(v.s) && n(v.d) ? out('PAM', r((+v.s + 2 * +v.d) / 3, 0) + ' mmHg', '', (+v.s + 2 * +v.d) / 3 < 65 ? 'warn' : '') : need,
  },

  // ---------------- Ventilação ----------------
  {
    id: 'pbw', nome: 'Peso predito e volume corrente', grupo: 'Ventilação mecânica',
    ref: 'ARDSNet, NEJM 2000. Diretrizes Brasileiras de Ventilação Mecânica (AMIB/SBPT 2013): VC 6 mL/kg de peso predito na SDRA.',
    fields: [sexo, { id: 'alt', label: 'Altura', unit: 'cm', shared: true }],
    compute(v) {
      const a = n(v.alt); if (!a) return need;
      const p = pbw(v.sexo, a);
      return out('Peso predito', r(p, 1) + ' kg') + out('VC 4 mL/kg', r(p * 4, 0) + ' mL') + out('VC 6 mL/kg', r(p * 6, 0) + ' mL', 'Alvo na SDRA / proteção pulmonar') + out('VC 8 mL/kg', r(p * 8, 0) + ' mL');
    },
  },
  {
    id: 'mecanica', nome: 'Mecânica: driving pressure, complacência, resistência', grupo: 'Ventilação mecânica',
    ref: 'Amato MBP et al. NEJM 2015 (driving pressure). Medir Pplat com pausa inspiratória em VCV, paciente sem esforço.',
    fields: [{ id: 'vc', label: 'Volume corrente', unit: 'mL' }, { id: 'ppico', label: 'Pressão de pico', unit: 'cmH2O' }, { id: 'pplat', label: 'Pressão de platô', unit: 'cmH2O' },
      { id: 'peep', label: 'PEEP total', unit: 'cmH2O' }, { id: 'fluxo', label: 'Fluxo (onda quadrada)', unit: 'L/min' }],
    compute(v) {
      const vc = n(v.vc), pk = n(v.ppico), pl = n(v.pplat), pe = n(v.peep), fl = n(v.fluxo);
      if (pl == null || pe == null) return need;
      const dp = pl - pe; let h = out('Driving pressure', r(dp, 0) + ' cmH2O', dp > 15 ? 'Acima de 15: reduzir VC ou ajustar PEEP' : 'Alvo ≤ 15', dp > 15 ? 'bad' : '');
      h += out('Pressão de platô', pl + ' cmH2O', pl > 30 ? 'Acima de 30: risco de lesão' : 'Alvo ≤ 30', pl > 30 ? 'bad' : '');
      if (vc) h += out('Complacência estática', r(vc / dp, 0) + ' mL/cmH2O', 'Normal ≈ 50–100 em ventilado');
      if (pk != null && fl) h += out('Resistência de vias aéreas', r((pk - pl) / (fl / 60), 1) + ' cmH2O/L/s', 'Normal < 10–15 em intubado');
      return h;
    },
  },
  {
    id: 'pf', nome: 'P/F e oxigenação', grupo: 'Ventilação mecânica',
    ref: 'Definição de Berlim, JAMA 2012 (com PEEP ≥ 5). Definição global de SDRA 2023 aceita SpO2/FiO2 ≤ 315 com SpO2 ≤ 97%.',
    fields: [{ id: 'pao2', label: 'PaO2', unit: 'mmHg' }, { id: 'fio2', label: 'FiO2', unit: '%' }, { id: 'spo2', label: 'SpO2 (opcional)', unit: '%' }, { id: 'paw', label: 'Pressão média de vias aéreas (opcional)', unit: 'cmH2O' }],
    compute(v) {
      const f = n(v.fio2) / 100, pa = n(v.pao2), sp = n(v.spo2);
      if (!f) return need; let h = '';
      if (pa) { const pf = pa / f; h += out('PaO2/FiO2', r(pf, 0), pf <= 100 ? 'SDRA grave (se critérios de Berlim)' : pf <= 200 ? 'SDRA moderada' : pf <= 300 ? 'SDRA leve' : 'Sem critério de SDRA', pf <= 100 ? 'bad' : pf <= 300 ? 'warn' : ''); }
      if (sp) h += out('SpO2/FiO2', r(sp / f, 0), sp > 97 ? 'Válido só com SpO2 ≤ 97%' : '');
      if (pa && n(v.paw)) h += out('Índice de oxigenação', r(n(v.paw) * f * 100 / pa, 1), 'IO = Pmédia × FiO2 × 100 / PaO2');
      return h || need;
    },
  },

  // ---------------- Ácido-base e eletrólitos ----------------
  {
    id: 'ag', nome: 'Gasometria: ânion gap, Winter, delta-delta', grupo: 'Ácido-base e eletrólitos',
    ref: 'Ânion gap corrigido: AG + 2,5 × (4 − albumina). Winter: PaCO2 esperada = 1,5 × HCO3 + 8 ± 2.',
    fields: [{ id: 'ph', label: 'pH' }, { id: 'pco2', label: 'PaCO2', unit: 'mmHg' }, { id: 'hco3', label: 'HCO3', unit: 'mEq/L' }, { id: 'na', label: 'Na', unit: 'mEq/L' }, { id: 'cl', label: 'Cl', unit: 'mEq/L' }, { id: 'alb', label: 'Albumina', unit: 'g/dL' }],
    compute(v) {
      const ph = n(v.ph), pc = n(v.pco2), hc = n(v.hco3), na = n(v.na), cl = n(v.cl), alb = n(v.alb);
      let h = '';
      if (ph && pc && hc) {
        let dist = ph < 7.35 ? (hc < 22 ? 'Acidose metabólica' : pc > 45 ? 'Acidose respiratória' : 'Acidemia') : ph > 7.45 ? (hc > 26 ? 'Alcalose metabólica' : pc < 35 ? 'Alcalose respiratória' : 'Alcalemia') : 'pH normal (ver distúrbio misto)';
        h += out('Distúrbio primário provável', dist);
        if (hc < 22) { const e = 1.5 * hc + 8; h += out('PaCO2 esperada (Winter)', `${r(e - 2, 0)} a ${r(e + 2, 0)} mmHg`, pc > e + 2 ? 'PaCO2 acima: acidose respiratória associada' : pc < e - 2 ? 'PaCO2 abaixo: alcalose respiratória associada' : 'Compensação adequada'); }
        if (hc > 26) { const e = 0.7 * (hc - 24) + 40; h += out('PaCO2 esperada', `${r(e - 2, 0)} a ${r(e + 2, 0)} mmHg`, 'Alcalose metabólica: 0,7 × ΔHCO3 + 40'); }
      }
      if (na && cl && hc) {
        const ag = na - cl - hc, agc = alb ? ag + 2.5 * (4 - alb) : null, agu = agc ?? ag;
        h += out('Ânion gap', r(ag, 1) + ' mEq/L', 'Referência ≈ 8–12');
        if (agc != null) h += out('AG corrigido pela albumina', r(agc, 1) + ' mEq/L', '', agc > 12 ? 'warn' : '');
        if (agu > 12) { const dd = (agu - 12) / (24 - hc); h += out('Delta-delta (ΔAG/ΔHCO3)', r(dd, 2), dd < 1 ? '< 1: acidose hiperclorêmica associada' : dd > 2 ? '> 2: alcalose metabólica associada' : '1–2: acidose com AG elevado pura'); }
      }
      return h || need;
    },
  },
  {
    id: 'na', nome: 'Sódio: correção, déficit de água, Adrogué-Madias', grupo: 'Ácido-base e eletrólitos',
    ref: 'Adrogué HJ, Madias NE. NEJM 2000. Correção pela glicemia: Hillier 1999 (2,4 por 100 mg/dL). Limite de correção: 8–10 mEq/L em 24 h (6–8 se alto risco de desmielinização).',
    fields: [sexo, { id: 'idade', label: 'Idade', unit: 'anos' }, peso, { id: 'na', label: 'Na sérico', unit: 'mEq/L' }, { id: 'gli', label: 'Glicemia (opcional)', unit: 'mg/dL' },
      { id: 'inf', label: 'Solução', type: 'select', options: [['513', 'NaCl 3% (513 mEq/L)'], ['154', 'SF 0,9% (154)'], ['130', 'Ringer lactato (130)'], ['77', 'NaCl 0,45% (77)'], ['0', 'SG 5% / água livre (0)']], def: '513' }],
    compute(v) {
      const na = n(v.na), kg = n(v.peso), id = n(v.idade); if (!na) return need;
      let h = '';
      if (n(v.gli) > 100) h += out('Na corrigido pela glicemia', r(na + 2.4 * (n(v.gli) - 100) / 100, 1) + ' mEq/L', 'Fator 2,4 (Hillier). Com 1,6 (Katz): ' + r(na + 1.6 * (n(v.gli) - 100) / 100, 1));
      if (kg) {
        const f = (v.sexo === 'F' ? 0.5 : 0.6) - (id >= 65 ? 0.05 : 0); const act = f * kg;
        h += out('Água corporal total', r(act, 1) + ' L');
        if (na > 145) h += out('Déficit de água livre', r(act * (na / 140 - 1), 1) + ' L');
        const d = (+v.inf - na) / (act + 1);
        h += out('Variação do Na por 1 L da solução', (d > 0 ? '+' : '') + r(d, 1) + ' mEq/L', 'Adrogué-Madias (sem contar K da solução). Reavaliar Na a cada 2–4 h.');
      }
      return h || need;
    },
  },
  {
    id: 'ca', nome: 'Cálcio corrigido pela albumina', grupo: 'Ácido-base e eletrólitos', ref: 'Ca corrigido = Ca + 0,8 × (4 − albumina). Prefira cálcio iônico no paciente grave.',
    fields: [{ id: 'ca', label: 'Cálcio total', unit: 'mg/dL' }, { id: 'alb', label: 'Albumina', unit: 'g/dL' }],
    compute: v => n(v.ca) && n(v.alb) ? out('Ca corrigido', r(+v.ca + 0.8 * (4 - +v.alb), 1) + ' mg/dL', 'Referência ≈ 8,5–10,5') : need,
  },
  {
    id: 'osm', nome: 'Osmolaridade sérica e gap osmolar', grupo: 'Ácido-base e eletrólitos', ref: 'Osm = 2 × Na + glicose/18 + ureia/6 (ureia em mg/dL; equivale a BUN/2,8).',
    fields: [{ id: 'na', label: 'Na', unit: 'mEq/L' }, { id: 'gli', label: 'Glicose', unit: 'mg/dL' }, { id: 'ur', label: 'Ureia', unit: 'mg/dL' }, { id: 'med', label: 'Osmolalidade medida (opcional)', unit: 'mOsm/kg' }],
    compute(v) {
      if (!n(v.na) || !n(v.gli) || !n(v.ur)) return need;
      const o = 2 * +v.na + +v.gli / 18 + +v.ur / 6; let h = out('Osmolaridade calculada', r(o, 0) + ' mOsm/L', 'Referência ≈ 275–295');
      h += out('Osmolaridade efetiva (tonicidade)', r(2 * +v.na + +v.gli / 18, 0) + ' mOsm/L', 'Usada no estado hiperosmolar (> 320)');
      if (n(v.med)) { const g = +v.med - o; h += out('Gap osmolar', r(g, 0), g > 10 ? '> 10: pensar em metanol, etilenoglicol, etanol, manitol' : '', g > 10 ? 'warn' : ''); }
      return h;
    },
  },

  // ---------------- Renal ----------------
  {
    id: 'tfg', nome: 'TFG e estágio da DRC (CKD-EPI 2021, Cockcroft-Gault, KDIGO)', grupo: 'Função renal',
    ref: 'Inker LA et al. NEJM 2021 (CKD-EPI sem raça). KDIGO 2024 Clinical Practice Guideline for CKD (Kidney Int 2024). KDIGO 2012 AKI. Cockcroft DW, Gault MH 1976. Fórmulas pressupõem creatinina estável: na LRA superestimam a função.',
    fields: [sexo, { id: 'idade', label: 'Idade', unit: 'anos' }, peso, { id: 'cr', label: 'Creatinina', unit: 'mg/dL' },
      { id: 'rac', label: 'Albuminúria: relação albumina/creatinina (opcional)', unit: 'mg/g' },
      { id: 'crb', label: 'Creatinina basal, para checar LRA (opcional)', unit: 'mg/dL' }],
    compute(v) {
      const cr = n(v.cr), id = n(v.idade), kg = n(v.peso), rac = n(v.rac), crb = n(v.crb); if (!cr || !id) return need;
      const F = v.sexo === 'F', k = F ? 0.7 : 0.9, a = F ? -0.241 : -0.302;
      const e = 142 * Math.pow(Math.min(cr / k, 1), a) * Math.pow(Math.max(cr / k, 1), -1.2) * Math.pow(0.9938, id) * (F ? 1.012 : 1);
      const G = e >= 90 ? ['G1', 'Normal ou alta'] : e >= 60 ? ['G2', 'Levemente diminuída'] : e >= 45 ? ['G3a', 'Leve a moderadamente diminuída'] : e >= 30 ? ['G3b', 'Moderada a gravemente diminuída'] : e >= 15 ? ['G4', 'Gravemente diminuída'] : ['G5', 'Falência renal'];
      const gi = ['G1', 'G2', 'G3a', 'G3b', 'G4', 'G5'].indexOf(G[0]);
      let h = out('TFG (CKD-EPI 2021)', r(e, 0) + ' mL/min/1,73m²', `Categoria ${G[0]}: ${G[1]}` + (gi >= 4 ? '. Ajustar doses de fármacos de eliminação renal.' : ''), gi >= 4 ? 'bad' : gi >= 2 ? 'warn' : '');
      if (rac != null) {
        const A = rac < 30 ? 0 : rac <= 300 ? 1 : 2;
        const risco = [[0, 1, 2], [0, 1, 2], [1, 2, 3], [2, 3, 3], [3, 3, 3], [3, 3, 3]][gi][A];
        const rn = ['Baixo', 'Moderado', 'Alto', 'Muito alto'][risco];
        h += out('Estágio KDIGO', `${G[0]}A${A + 1}`, `A${A + 1} = ${['normal a levemente aumentada (< 30 mg/g)', 'moderadamente aumentada (30–300 mg/g)', 'gravemente aumentada (> 300 mg/g)'][A]}. Risco de progressão e eventos: ${rn}.`, risco >= 3 ? 'bad' : risco >= 1 ? 'warn' : '');
      }
      if (gi <= 1 && rac == null) h += `<p class="muted">G1 e G2 só são DRC se houver marcador de lesão renal (albuminúria, sedimento, imagem, biópsia) por mais de 3 meses.</p>`;
      if (kg) h += out('ClCr (Cockcroft-Gault)', r((140 - id) * kg / (72 * cr) * (F ? 0.85 : 1), 0) + ' mL/min', 'Muitas bulas usam esta para ajuste de dose');
      if (crb) {
        const x = cr / crb, d = cr - crb;
        const st = (x >= 3 || cr >= 4) ? 3 : x >= 2 ? 2 : (x >= 1.5 || d >= 0.3) ? 1 : 0;
        h += out('LRA pela creatinina (KDIGO)', st ? 'Estágio ' + st : 'Sem critério', `Creatinina ${r(x, 1)}× a basal (${d >= 0 ? '+' : ''}${r(d, 2)} mg/dL). Diurese e TRS também estadiam.`, st >= 2 ? 'bad' : st ? 'warn' : '');
        if (st) h += `<p class="muted">Com LRA a creatinina não está estável e a TFG estimada acima superestima a função real.</p>`;
      }
      return h;
    },
  },

  // ---------------- Nutrição ----------------
  {
    id: 'nutri', nome: 'Meta calórica e proteica', grupo: 'Nutrição',
    ref: 'ASPEN 2022 (paciente crítico): 12–25 kcal/kg/dia nos primeiros 7–10 dias; proteína 1,2–2,0 g/kg/dia. Obesos: usar peso ajustado/ideal conforme diretriz. Conferir com a nutrição.',
    fields: [peso, { id: 'dieta', label: 'Densidade da dieta (opcional)', unit: 'kcal/mL' }],
    compute(v) {
      const kg = n(v.peso); if (!kg) return need;
      let h = out('Calorias (fase aguda)', `${r(12 * kg, 0)} a ${r(25 * kg, 0)} kcal/dia`) + out('Proteína', `${r(1.2 * kg, 0)} a ${r(2 * kg, 0)} g/dia`);
      if (n(v.dieta)) h += out('Vazão para 25 kcal/kg em 24 h', r(25 * kg / +v.dieta / 24, 0) + ' mL/h', 'Progressão gradual conforme tolerância');
      return h;
    },
  },

  // ---------------- Drogas: outras ----------------
  {
    id: 'dose', nome: 'Dose por peso → volume a aspirar', grupo: 'Doses e diluições',
    ref: 'Volume = dose total ÷ concentração da apresentação. Conferir apresentação disponível na farmácia.',
    fields: [peso, { id: 'dkg', label: 'Dose prescrita', unit: 'mg/kg' }, { id: 'max', label: 'Dose máxima (opcional)', unit: 'mg' },
      { id: 'conc', label: 'Concentração da apresentação', unit: 'mg/mL' }],
    compute(v) {
      const kg = n(v.peso), d = n(v.dkg), c = n(v.conc), mx = n(v.max); if (!kg || !d) return need;
      let tot = kg * d, capped = mx && tot > mx; if (capped) tot = mx;
      let h = out('Dose total', r(tot, 1) + ' mg', capped ? 'Limitada pela dose máxima' : '', capped ? 'warn' : '');
      if (c) h += out('Volume', r(tot / c, 2) + ' mL');
      return h;
    },
  },
  {
    id: 'gotas', nome: 'Gotejamento e tempo de infusão', grupo: 'Doses e diluições',
    ref: 'Macrogotas: 1 mL = 20 gotas → gotas/min = volume ÷ (horas × 3). Microgotas: 1 mL = 60 microgotas → microgotas/min = mL/h.',
    fields: [{ id: 'vol', label: 'Volume', unit: 'mL' }, { id: 'h', label: 'Tempo', unit: 'horas' }],
    compute(v) {
      const vol = n(v.vol), h = n(v.h); if (!vol || !h) return need;
      return out('Vazão em bomba', r(vol / h, 1) + ' mL/h') + out('Macrogotas', r(vol / (h * 3), 0) + ' gotas/min') + out('Microgotas', r(vol / h, 0) + ' microgotas/min');
    },
  },

  // ---------------- Balanço hídrico ----------------
  {
    id: 'bh', nome: 'Balanço hídrico e diurese', grupo: 'Balanço hídrico',
    ref: 'Perdas insensíveis estimadas em ~0,5 mL/kg/h (≈ 12 mL/kg/dia) no adulto; aumentam com febre, taquipneia e queimaduras. Oligúria: < 0,5 mL/kg/h (KDIGO).',
    fields: [peso, { id: 'h', label: 'Período', unit: 'horas', def: 12 },
      { id: 'soro', label: 'Entradas: soros e hidratação', unit: 'mL' }, { id: 'dieta', label: 'Entradas: dieta (enteral/oral/parenteral)', unit: 'mL' },
      { id: 'drogas', label: 'Entradas: drogas e diluições', unit: 'mL' }, { id: 'outE', label: 'Entradas: outros (sangue, água livre...)', unit: 'mL' },
      { id: 'diu', label: 'Saídas: diurese', unit: 'mL' }, { id: 'dren', label: 'Saídas: drenos', unit: 'mL' },
      { id: 'sng', label: 'Saídas: SNG / vômitos / estase', unit: 'mL' }, { id: 'outS', label: 'Saídas: evacuações, UF, outros', unit: 'mL' },
      { id: 'pi', label: 'Incluir perdas insensíveis estimadas', type: 'select', options: [['1', 'Sim'], ['0', 'Não']], def: '1' }],
    compute(v) {
      const s = k => n(v[k]) || 0, h = n(v.h) || 24, kg = n(v.peso);
      const ent = s('soro') + s('dieta') + s('drogas') + s('outE'), sai = s('diu') + s('dren') + s('sng') + s('outS');
      if (!ent && !sai) return need;
      const pi = v.pi === '1' && kg ? 0.5 * kg * h : 0;
      const bh = ent - sai - pi;
      let html = out('Entradas', r(ent, 0) + ' mL') + out('Saídas', r(sai, 0) + ' mL') + (pi ? out('Perdas insensíveis (estimadas)', r(pi, 0) + ' mL') : '');
      html += out(`Balanço em ${h} h`, (bh > 0 ? '+' : '') + r(bh, 0) + ' mL', '', Math.abs(bh) > 1000 ? 'warn' : '');
      if (kg && s('diu')) { const d = s('diu') / kg / h; html += out('Diurese', r(d, 2) + ' mL/kg/h', d < 0.5 ? 'Oligúria (< 0,5 mL/kg/h)' : '', d < 0.5 ? 'warn' : ''); }
      return html;
    },
  },
];


// ---------- Textos "Sobre" (o que é, como usar, como interpretar) ----------
const INFO = {
  sofa2: `<p><b>O que é.</b> Escore de disfunção orgânica. O SOFA-2 (2025) atualiza o SOFA de 1996: seis sistemas (cérebro, respiratório, cardiovascular, fígado, rim e hemostasia), cada um de 0 a 4, total de 0 a 24. Mudou nomes, cortes e passou a contar CNAF/VNI, ECMO, TRS e medicação para delirium.</p>
  <p><b>Como pontuar.</b> Use o pior valor de cada sistema nas últimas 24 h. No paciente sedado, use o último Glasgow antes da sedação. Sem disfunção crônica conhecida, assume-se basal 0.</p>
  <p><b>Interpretação.</b></p><ul>
  <li>Infecção suspeita + aumento agudo de 2 ou mais pontos em relação à basal = <b>sepse</b> (Sepsis-3).</li>
  <li>Quanto maior o escore, maior a mortalidade. O mais útil é a tendência: escore que sobe nas primeiras 48–72 h indica pior prognóstico do que escore que cai.</li>
  <li>Serve para descrever gravidade e acompanhar evolução. Não deve ser usado sozinho para decidir limitação de suporte.</li></ul>`,
  glasgow: `<p><b>O que é.</b> Avalia o nível de consciência por três respostas: abertura ocular (1–4), verbal (1–5) e motora (1–6). Total de 3 a 15.</p>
  <p><b>Como aplicar.</b> Observe primeiro o espontâneo. Depois estimule com a voz e, se preciso, com pressão (leito ungueal, trapézio ou incisura supraorbital). Vale a <b>melhor</b> resposta motora. Registre por componentes (ex.: AO3 RV4 RM6 = 13). Intubado ou com edema palpebral: marque NT no item e não some.</p>
  <p><b>Interpretação no TCE.</b></p><ul><li>13–15: leve</li><li>9–12: moderado</li><li>3–8: grave; considerar proteção de via aérea</li></ul>
  <p><b>GCS-P.</b> Subtrai a reatividade pupilar (0 = ambas reagem, 1 = uma, 2 = nenhuma). Vai de 1 a 15 e melhora a estimativa de prognóstico no TCE.</p>
  <p><b>Cuidado.</b> Sedação, intoxicação, hipoglicemia, afasia e choque baixam o escore sem lesão estrutural. Queda de 2 ou mais pontos é sinal de alarme.</p>`,
  rass: `<p><b>O que é.</b> Escala de agitação e sedação, de +4 (combativo) a −5 (não desperta).</p>
  <p><b>Como aplicar (menos de 1 minuto).</b></p><ol><li>Observe por 30 s. Se alerta e calmo = 0; se agitado, pontue de +1 a +4.</li>
  <li>Se não está alerta, chame pelo nome e peça para abrir os olhos e olhar para você: −1 (mantém > 10 s), −2 (< 10 s), −3 (se mexe, sem contato visual).</li>
  <li>Sem resposta à voz, estimule fisicamente (sacudir o ombro, pressão esternal): −4 se responde, −5 se não responde.</li></ol>
  <p><b>Interpretação.</b> Alvo habitual: sedação leve, RASS 0 a −2 (PADIS 2018), salvo indicação de sedação profunda (SDRA grave com bloqueio, hipertensão intracraniana, estado de mal). RASS −4 ou −5 não permite avaliar delirium; de −3 para cima, aplicar o CAM-ICU.</p>`,
  pam: `<p><b>O que é.</b> Pressão média que perfunde os órgãos durante o ciclo cardíaco. Estimativa: (PAS + 2 × PAD) ÷ 3. A PAI mede diretamente e é preferível no paciente em vasopressor.</p>
  <p><b>Interpretação.</b></p><ul><li>Normal: cerca de 70–100 mmHg.</li>
  <li>Choque séptico: alvo inicial ≥ 65 mmHg (SSC 2021). Metas maiores não reduziram mortalidade (SEPSISPAM); no idoso, 60–65 foi seguro (estudo 65).</li>
  <li>Sempre junto com perfusão: lactato, tempo de enchimento capilar, diurese, nível de consciência.</li>
  <li>Neurocrítico: pressão de perfusão cerebral = PAM − PIC; alvo de 60–70 mmHg no TCE grave (Brain Trauma Foundation).</li></ul>`,
  tfg: `<p><b>O que é.</b> Estimativa da taxa de filtração glomerular a partir da creatinina. A CKD-EPI 2021 (sem variável de raça) é a recomendada pelo KDIGO 2024 e pela SBN. A Cockcroft-Gault estima o clearance de creatinina em mL/min, sem normalizar pela superfície corporal, e ainda aparece em muitas bulas.</p>
  <p><b>Definição de DRC (KDIGO 2024).</b> Alteração de estrutura ou função renal por <b>mais de 3 meses</b>: TFG &lt; 60 ou marcador de lesão (albuminúria ≥ 30 mg/g, alteração de sedimento, distúrbio tubular, alteração de imagem ou biópsia, transplante).</p>
  <p><b>Categorias de TFG (mL/min/1,73m²).</b></p>
  <table class="tbl"><thead><tr><th>Estágio</th><th>TFG</th><th>Descrição</th></tr></thead><tbody>
  <tr><td>G1</td><td>≥ 90</td><td>Normal ou alta (DRC só com marcador de lesão)</td></tr>
  <tr><td>G2</td><td>60–89</td><td>Levemente diminuída (idem)</td></tr>
  <tr><td>G3a</td><td>45–59</td><td>Leve a moderadamente diminuída</td></tr>
  <tr><td>G3b</td><td>30–44</td><td>Moderada a gravemente diminuída</td></tr>
  <tr><td>G4</td><td>15–29</td><td>Gravemente diminuída; preparar terapia renal</td></tr>
  <tr><td>G5</td><td>&lt; 15</td><td>Falência renal (com ou sem diálise)</td></tr></tbody></table>
  <p><b>Albuminúria (relação albumina/creatinina urinária).</b> A1 &lt; 30 mg/g; A2 30–300; A3 &gt; 300. O estágio completo junta os dois (ex.: G3aA2). O risco de progressão e de eventos cardiovasculares sobe com os dois eixos: baixo (G1–G2 A1), moderado, alto, muito alto (G4–G5 ou G3b com A2–A3).</p>
  <p><b>Na UTI.</b> As fórmulas exigem creatinina estável. Na lesão renal aguda superestimam a função; use a diurese e o estadiamento KDIGO de LRA (preencha a creatinina basal). Massa muscular baixa (idoso, amputado, desnutrido, internação longa) também superestima. Cistatina C ajuda nesses casos. Para ajuste de dose, siga a bula ou a farmácia clínica.</p>
  <p><b>LRA (KDIGO 2012).</b> Estágio 1: creatinina 1,5–1,9× a basal ou aumento ≥ 0,3 mg/dL em 48 h, ou diurese &lt; 0,5 mL/kg/h por 6–12 h. Estágio 2: 2,0–2,9×, ou &lt; 0,5 mL/kg/h por ≥ 12 h. Estágio 3: ≥ 3×, creatinina ≥ 4,0, início de TRS, ou &lt; 0,3 mL/kg/h por ≥ 24 h ou anúria ≥ 12 h.</p>`,
  bh: `<p><b>O que é.</b> Diferença entre tudo que entrou e tudo que saiu no período (geralmente 6, 12 ou 24 h). Some também as drogas em bomba e diluições de antibióticos, que somam muito no fim do dia.</p>
  <p><b>Perdas insensíveis.</b> Pele e respiração, cerca de 0,5 mL/kg/h no adulto. Aumentam com febre (cerca de 10–15% por °C acima de 37), taquipneia, queimadura e ferida aberta. Em VM com umidificação aquecida a perda respiratória é menor.</p>
  <p><b>Interpretação.</b></p><ul>
  <li>Olhe o <b>balanço acumulado</b> desde a admissão, não só o do dia.</li>
  <li>Sobrecarga hídrica acima de 10% do peso de admissão está associada a mais mortalidade, mais tempo de VM e mais LRA.</li>
  <li>Fases da fluidoterapia: ressuscitação, otimização, estabilização e desressuscitação. Passada a fase aguda, buscar balanço neutro ou negativo se houver congestão.</li>
  <li>Diurese &lt; 0,5 mL/kg/h por 6 h já é critério de LRA (KDIGO).</li>
  <li>O balanço é uma estimativa com muitas fontes de erro; peso diário e exame clínico ajudam a conferir.</li></ul>`,
  nutri: `<p><b>O que é.</b> Estimativa das metas de energia e proteína no paciente crítico.</p>
  <p><b>Como usar.</b></p><ul>
  <li>Iniciar dieta enteral em 24–48 h se estável hemodinamicamente, progredindo ao longo de 3–7 dias.</li>
  <li>Fase aguda (primeiros 7–10 dias): 12–25 kcal/kg/dia (ASPEN/SCCM 2022). A ESPEN 2023 sugere até 70% do gasto na fase inicial e 80–100% depois do 3º dia.</li>
  <li>Proteína: 1,2–2,0 g/kg/dia, de forma progressiva.</li>
  <li>Obesos: usar peso ajustado ou ideal conforme a diretriz (ASPEN/SCCM: IMC 30–50, 11–14 kcal/kg de peso atual; proteína 2,0 g/kg de peso ideal).</li>
  <li>Risco de síndrome de realimentação (desnutrido, jejum prolongado, etilista): começar devagar e dosar fósforo, potássio e magnésio.</li>
  <li>Calorimetria indireta, quando disponível, é o padrão-ouro. Conferir sempre com a equipe de nutrição.</li></ul>`,
};
CALCS.forEach(c => { if (INFO[c.id]) c.info = INFO[c.id]; });

// ---------- Categorias (botões) ----------
export const CATS = [
  { id: 'escores', icon: 'gauge', curto: 'Escores', nome: 'Índices, escores e TFG', ids: ['sofa2', 'glasgow', 'rass', 'pam', 'tfg', 'bh', 'nutri'] },
  { id: 'drogas', icon: 'syringe', curto: 'Drogas', nome: 'Drogas e diluições', ids: ['dva', 'dose', 'gotas'] },
  { id: 'vm', icon: 'lungs', curto: 'VM e gaso', nome: 'VM, gasometria, balanço hídrico e eletrólitos', ids: ['pbw', 'mecanica', 'pf', 'ag', 'bh', 'na', 'ca', 'osm'] },
];
export const catOf = id => CATS.find(c => c.ids.includes(id));

// ---------- Interface ----------
const KEY = 'calc-shared';
const shared = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };

export const catButtons = esc => `<div class="catbtns">${CATS.map(c => `<a class="catbtn" href="#/calc?c=${c.id}"><span class="ic">${ICONS[c.icon]}</span>${esc(c.nome)}</a>`).join('')}</div>`;

export function renderCalcList(main, esc, catId) {
  const cat = CATS.find(c => c.id === catId);
  if (!cat) { main.innerHTML = catButtons(esc); return null; }
  const groups = {};
  cat.ids.map(id => CALCS.find(c => c.id === id)).forEach(c => (groups[c.grupo] ||= []).push(c));
  main.innerHTML = `<p class="warnbox">Ferramentas de estudo. Confira valores e condutas com a equipe e os protocolos do hospital.</p>` +
    Object.entries(groups).map(([g, cs]) => `<section class="card"><h3>${esc(g)}</h3><ul class="list">${cs.map(c => `<li><a href="#/calc/${c.id}"><b>${esc(c.nome)}</b></a></li>`).join('')}</ul></section>`).join('');
}

export function renderCalc(main, esc, id) {
  const c = CALCS.find(x => x.id === id); if (!c) { main.innerHTML = '<p class="card">Calculadora não encontrada.</p>'; return c; }
  const sh = shared();
  const field = f => {
    const val = f.shared ? (sh[f.id] ?? '') : (f.def ?? '');
    if (f.type === 'select') return `<label>${esc(f.label)}<select name="${f.id}">${f.options.map(([k, l]) => `<option value="${esc(k)}" ${String(val) === k ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select></label>`;
    return `<label>${esc(f.label)}${f.unit ? ` <small>(${esc(f.unit)})</small>` : ''}<input name="${f.id}" inputmode="decimal" value="${esc(val)}" placeholder="${esc(f.placeholder || '')}"></label>`;
  };
  const cat = catOf(id);
  main.innerHTML = `${cat ? `<a class="back" href="#/calc?c=${cat.id}">‹ ${esc(cat.nome)}</a>` : ''}<form class="card" id="cf"><div class="grid2">${c.fields.map(field).join('')}</div></form>
    <section class="card" id="cres"></section>
    ${c.info ? `<section class="card guide info"><h3>Sobre ${esc(c.nome)}</h3>${c.info}</section>` : ''}
    <p class="muted small">Referência: ${esc(c.ref)}</p>`;
  const form = main.querySelector('#cf');
  const run = () => {
    const v = {};
    for (const f of c.fields) { const el = form.elements[f.id]; v[f.id] = f.type === 'select' ? el.value : el.value.replace(',', '.').trim(); }
    const s = shared(); c.fields.filter(f => f.shared).forEach(f => { if (v[f.id]) s[f.id] = v[f.id]; }); localStorage.setItem(KEY, JSON.stringify(s));
    try { main.querySelector('#cres').innerHTML = c.compute(v); } catch (e) { main.querySelector('#cres').innerHTML = 'Erro: ' + esc(e.message); }
  };
  form.addEventListener('input', run); form.addEventListener('change', run); form.onsubmit = e => e.preventDefault();
  run();
  return c;
}
