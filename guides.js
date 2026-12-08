import { FIGS } from './figs.js';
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

  // =================== PROCEDIMENTOS ===================
  {
    id: 'proc-iot', grupo: 'Procedimentos', titulo: 'Intubação orotraqueal (sequência rápida)',
    figuras: [{ k: 'iotPosicao', leg: 'Posição olfativa ("sniffing"): o meato acústico externo fica na mesma altura da fúrcula esternal. No obeso, use rampa até alinhar.' },
      { k: 'iotLaringe', leg: 'O que você deve ver na laringoscopia: epiglote em cima, pregas vocais brancas em "V" e aritenoides atrás. O tubo passa pelo meio do V.' }],
    ref: 'Diretriz de Via Aérea no Paciente Crítico (Difficult Airway Society, 2018); ABRAMEDE/AMIB.',
    material: ['Monitor (ECG, PA, SpO2) e capnógrafo', 'Oxigênio, bolsa-válvula-máscara com reservatório e PEEP', 'Aspirador ligado com sonda rígida (Yankauer)',
      'Laringoscópio testado: lâminas curvas 3 e 4 (ou videolaringoscópio)', 'Tubos 7,0 / 7,5 / 8,0 (e um menor), cuff testado', 'Fio-guia e bougie',
      'Seringa 10 mL', 'Cânula de Guedel e máscara laríngea (resgate)', 'Fixador de tubo', 'Drogas aspiradas e identificadas (indutor, BNM, vasopressor em push-dose)',
      'Dois acessos venosos pérvios', 'Ventilador montado e testado', 'Kit de cricotireoidostomia disponível'],
    passos: ['Avaliar via aérea difícil (LEMON, história, anatomia) e plano A/B/C com a equipe.', 'Pré-oxigenar 3–5 min (máscara com reservatório, VNI ou CNAF); cabeceira 20–30°.',
      'Otimizar hemodinâmica: volume e/ou vasopressor antes da indução se hipotenso.', 'Posicionar: "sniffing position" (orelha alinhada ao esterno).',
      'Indução: etomidato 0,3 mg/kg ou cetamina 1–2 mg/kg (ou propofol se estável).', 'Bloqueio: rocurônio 1,2 mg/kg ou succinilcolina 1,5 mg/kg.',
      'Laringoscopia após 45–60 s; visualizar cordas e passar o tubo até o cuff ultrapassar as cordas.', 'Insuflar cuff, confirmar com capnografia (padrão-ouro), ausculta e expansão.',
      'Fixar e anotar a rima labial; conectar ao ventilador com ajuste protetor.', 'Iniciar sedoanalgesia contínua; solicitar RX de tórax.'],
    complicacoes: 'Hipoxemia, hipotensão pós-intubação, intubação esofágica ou seletiva, aspiração, trauma dentário/de via aérea, PCR. Falhou duas vezes: ventilar com bolsa ou máscara laríngea e chamar ajuda.',
  },
  {
    id: 'proc-cvc', grupo: 'Procedimentos', titulo: 'Acesso venoso central guiado por ultrassom',
    figuras: [{ k: 'cvcSedillot', leg: 'Referência anatômica da jugular interna D: ápice do triângulo entre as cabeças do ECM e a clavícula, lateral ao pulso carotídeo. Com US, a referência é a imagem.' },
      { k: 'cvcUS', leg: 'No US, a veia é oval, de parede fina e colaba com leve compressão. A artéria é redonda, de parede espessa, pulsátil e não colaba. Marcador do probe voltado para a direita do paciente (lado esquerdo da tela).' },
      { k: 'seldinger', leg: 'Técnica de Seldinger: nunca solte o fio-guia, e dilate só o trajeto até a veia.' }],
    ref: 'ANVISA: Medidas de Prevenção de Infecção Relacionada à Assistência à Saúde (2017); ASA 2020 (acesso venoso central).',
    material: ['Ultrassom com transdutor linear e capa estéril com gel estéril', 'Kit de cateter (duplo ou triplo lúmen) com fio-guia e dilatador', 'Clorexidina alcoólica 0,5–2%',
      'Gorro, máscara, avental estéril e luvas estéreis', 'Campos estéreis grandes (barreira máxima)', 'Lidocaína 1–2% sem vasoconstritor, agulha e seringa',
      'Soro fisiológico para preencher as vias', 'Gaze estéril, bisturi lâmina 11', 'Fio de sutura (nylon 3-0) e porta-agulha', 'Curativo transparente estéril', 'Monitor cardíaco'],
    passos: ['Indicação e consentimento; checar coagulação e plaquetas se possível.', 'Escolher sítio: jugular interna ou subclávia (menor infecção na subclávia); evitar femoral se possível.',
      'Higiene das mãos, paramentação completa e antissepsia ampla com clorexidina (deixar secar).', 'Posicionar: Trendelenburg para jugular/subclávia; cabeça levemente rodada.',
      'Identificar veia (compressível, sem pulsação) e artéria ao US; anestesiar a pele.', 'Puncionar sob visão do US com aspiração contínua até refluxo venoso escuro e não pulsátil.',
      'Passar o fio-guia (Seldinger) sem resistência, vigiando arritmias; confirmar fio na veia ao US.', 'Pequena incisão, dilatar só o subcutâneo, passar o cateter sobre o fio e retirar o fio (nunca soltar o fio).',
      'Aspirar e lavar todas as vias; fixar com sutura e curativo transparente.', 'Confirmar posição: RX (ponta na junção cavoatrial) e excluir pneumotórax antes de usar para drogas.'],
    complicacoes: 'Punção arterial, pneumotórax, hematoma, arritmia, embolia gasosa, fio-guia perdido, infecção de corrente sanguínea, trombose. Bundle de inserção e revisão diária da necessidade do cateter.',
  },
  {
    id: 'proc-svd', grupo: 'Procedimentos', titulo: 'Sondagem vesical de demora',
    ref: 'ANVISA 2017 (prevenção de ITU associada a cateter); CDC/HICPAC CAUTI 2009 (atualizado).',
    material: ['Sonda Foley 2 vias (14–16 Fr adulto)', 'Sistema coletor fechado estéril', 'Kit de cateterismo (cuba, pinça, gazes)', 'Luvas estéreis e campo fenestrado',
      'Antisséptico (clorexidina aquosa ou PVPI tópico)', 'Lidocaína gel 2% estéril', 'Seringa 10–20 mL com água destilada', 'Fixador ou esparadrapo'],
    passos: ['Confirmar indicação (débito urinário em instável, retenção, cirurgia) e explicar ao paciente.', 'Higiene íntima com água e sabão; higiene das mãos.',
      'Abrir material com técnica asséptica; calçar luvas estéreis; testar o balonete.', 'Antissepsia do meato (no homem retrair prepúcio; na mulher afastar os lábios).',
      'Homem: lidocaína gel na uretra, pênis a 90°; mulher: lubrificar a sonda.', 'Introduzir até a bifurcação (homem) ou até refluxo de urina e mais 2–3 cm (mulher).',
      'Insuflar o balonete com água destilada (volume indicado na sonda) só após refluxo de urina.', 'Tracionar suavemente, conectar ao coletor fechado e reposicionar o prepúcio.',
      'Fixar na coxa (mulher) ou hipogástrio (homem); bolsa sempre abaixo da bexiga.', 'Registrar data, calibre e volume; reavaliar a necessidade todos os dias.'],
    complicacoes: 'Trauma uretral/falso trajeto (nunca insuflar o balão na uretra), ITU, parafimose (reposicionar prepúcio), hematúria, obstrução.',
  },
  {
    id: 'proc-gaso', grupo: 'Procedimentos', titulo: 'Coleta de gasometria arterial',
    ref: 'CLSI GP43; prática padrão. Teste de Allen tem valor limitado, mas ainda é usado em muitos serviços.',
    material: ['Seringa de gasometria heparinizada (ou 1–3 mL com heparina líquida, desprezando o excesso)', 'Agulha 22–25G', 'Algodão com álcool 70% ou clorexidina',
      'Luvas de procedimento', 'Gaze e esparadrapo para compressão', 'Tampa para a seringa', 'Etiqueta e gelo se não for processar em 15–30 min'],
    passos: ['Anotar FiO2/parâmetros de VM e temperatura.', 'Escolher a artéria radial (1ª), braquial ou femoral; palpar o pulso.',
      'Opcional: teste de Allen modificado para a radial.', 'Punho em leve extensão; antissepsia.', 'Puncionar com bisel para cima, 30–45° (radial), em direção ao pulso.',
      'O sangue arterial enche a seringa pela pressão; colher 1 mL.', 'Retirar, comprimir 5 min (10 min se anticoagulado).', 'Remover bolhas, tampar, homogeneizar e enviar imediatamente.'],
    complicacoes: 'Hematoma, vasoespasmo, trombose, lesão nervosa. Amostra com bolha ou atrasada altera PaO2 e PaCO2.',
  },
  {
    id: 'proc-avp', grupo: 'Procedimentos', titulo: 'Acesso venoso periférico',
    ref: 'ANVISA 2017; INS Standards of Practice 2021.',
    material: ['Cateter sobre agulha (18G a 22G conforme uso)', 'Garrote', 'Álcool 70% ou clorexidina alcoólica', 'Luvas de procedimento',
      'Extensor/torneirinha preenchidos com SF', 'Seringa com SF 10 mL', 'Curativo estéril transparente', 'Gaze'],
    passos: ['Escolher veia calibrosa do membro superior, distal para proximal; evitar articulações e membro com fístula ou esvaziamento linfático.',
      'Garrotear 7–10 cm acima; antissepsia e deixar secar (não palpar depois).', 'Tracionar a pele e puncionar com bisel para cima a 15–30°.',
      'Ao ver refluxo na câmara, avançar 1–2 mm, depois o cateter, retirando a agulha.', 'Soltar o garrote, conectar o extensor e lavar com SF (sem dor ou edema).',
      'Fixar com curativo transparente, datar e registrar.'],
    complicacoes: 'Infiltração/extravasamento (atenção a vasopressores e KCl), flebite, hematoma, infecção. Considerar US se acesso difícil.',
  },
  {
    id: 'proc-tqt', grupo: 'Procedimentos', titulo: 'Traqueostomia (percutânea à beira do leito)',
    ref: 'Consenso sobre traqueostomia (Brasil, AMIB/ABORL); Diretrizes de traqueostomia percutânea (Rajendran, Crit Care 2018). Procedimento do especialista: o interno auxilia.',
    material: ['Kit de traqueostomia percutânea (dilatador único ou progressivo)', 'Cânula de traqueostomia com cuff (7,0–8,0) e cânula reserva menor', 'Broncoscópio (guia) e/ou ultrassom',
      'Paramentação e campos estéreis, clorexidina', 'Lidocaína com vasoconstritor', 'Bisturi, pinças, gazes', 'Material de IOT/reintubação pronto',
      'Sedação, analgesia e bloqueador neuromuscular', 'Cadarço de fixação e seringa para cuff'],
    passos: ['Indicação (VM prolongada, proteção de via aérea), consentimento e checagem de coagulação.', 'FiO2 100%, sedoanalgesia e bloqueio; hiperextensão cervical com coxim.',
      'US cervical para vasos e anéis; marcar entre 1º–2º ou 2º–3º anel.', 'Broncoscopista recua o tubo até a ponta ficar logo abaixo das cordas, sob visão.',
      'Punção traqueal na linha média com visão broncoscópica; passar o fio-guia.', 'Dilatar sobre o fio e inserir a cânula.',
      'Insuflar cuff, confirmar com capnografia e broncoscopia; retirar o tubo orotraqueal.', 'Fixar a cânula com cadarço; RX de controle.'],
    complicacoes: 'Sangramento, perda da via aérea, falso trajeto, pneumotórax, enfisema subcutâneo, lesão de parede posterior. Decanulação acidental antes de 7 dias: reintubar por via oral, não tentar reinserir às cegas.',
  },
];

// ---------- Interface ----------
const KEY = id => 'proc-check-' + id;
export function renderGuideList(main, esc, proc) {
  const groups = {};
  GUIDES.filter(g => (g.grupo === 'Procedimentos') === !!proc).forEach(g => (groups[g.grupo] ||= []).push(g));
  main.innerHTML = `<p class="warnbox">Resumos para estudo, revisados contra as referências citadas. Sempre siga o protocolo do serviço e o preceptor.</p>` +
    Object.entries(groups).map(([g, list]) => `<section class="card"><h3>${esc(g)}</h3><ul class="list">${list.map(x => `<li><a href="#/guia/${x.id}"><b>${esc(x.titulo)}</b></a></li>`).join('')}</ul></section>`).join('') +
    (proc ? '' : `<section class="card"><h3>Em breve</h3><p class="muted">Caderno de estudos, exames por hipótese, laboratório, RX, TC, ultrassom e POCUS.</p></section>`);
}
export function renderGuide(main, esc, id) {
  const g = GUIDES.find(x => x.id === id); if (!g) { main.innerHTML = '<p class="card">Não encontrado.</p>'; return null; }
  const saved = JSON.parse(localStorage.getItem(KEY(id)) || '[]');
  const isProc = g.grupo === 'Procedimentos';
  let html = isProc ? `<a class="back" href="#/procedimentos">‹ Procedimentos</a>` : `<a class="back" href="#/estudo">‹ Guias</a>`;
  if (g.material) html += `<section class="card"><div class="row between"><h3>Checklist de material</h3><button class="mini" id="reset">limpar</button></div>
    <ul class="checklist">${g.material.map((m, i) => `<li><label class="check"><input type="checkbox" data-i="${i}" ${saved.includes(i) ? 'checked' : ''}> ${esc(m)}</label></li>`).join('')}</ul></section>`;
  if (g.figuras) html += `<section class="card"><h3>Ilustrações</h3>${g.figuras.map(f => `<figure class="fig">${FIGS[f.k] || ''}<figcaption>${esc(f.leg)}</figcaption></figure>`).join('')}<p class="muted small">Ilustrações esquemáticas do app, fora de escala.</p></section>`;
  if (g.passos) html += `<section class="card"><h3>Passo a passo</h3><ol class="steps">${g.passos.map(p => `<li>${esc(p)}</li>`).join('')}</ol></section>`;
  if (g.complicacoes) html += `<section class="card"><h3>Complicações e cuidados</h3><p>${esc(g.complicacoes)}</p></section>`;
  if (g.secoes) html += g.secoes.map(s => `<section class="card guide"><h3>${esc(s.h)}</h3>${s.html}</section>`).join('');
  html += `<p class="muted small">Referências: ${esc(g.ref)}</p>`;
  main.innerHTML = html;
  main.querySelectorAll('.checklist input').forEach(cb => cb.onchange = () => {
    const on = [...main.querySelectorAll('.checklist input:checked')].map(x => +x.dataset.i);
    localStorage.setItem(KEY(id), JSON.stringify(on));
  });
  const rs = main.querySelector('#reset'); if (rs) rs.onclick = () => { localStorage.removeItem(KEY(id)); renderGuide(main, esc, id); };
  return { ...g, isProc };
}
