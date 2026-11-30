(function () {
  'use strict';
  const Q = window.QUESTIONS, TH = window.THEMES, LESSONS = window.LESSONS;
  const EXAM_SIZE = 40, EXAM_PASS = 35, EXAM_TIME = 20, TRAIN_SIZE = 20;
  const $app = document.getElementById('app');
  const LETTERS = 'ABCD';

  /* ---------- Stockage ---------- */
  const KEY = 'codeRoute.v1';
  const blank = () => ({ q: {}, exams: [], sessions: [] });
  let db;
  try { db = JSON.parse(localStorage.getItem(KEY)) || blank(); } catch (e) { db = blank(); }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) { /* mode privé */ } };

  function record(q, ok) {
    const s = db.q[q.id] || { seen: 0, ok: 0, last: null };
    s.seen++; if (ok) s.ok++; s.last = ok;
    db.q[q.id] = s;
  }
  const errors = () => Q.filter(q => db.q[q.id] && db.q[q.id].last === false);
  function themeStats(t) {
    const qs = Q.filter(q => q.t === t);
    let seen = 0, mastered = 0, ok = 0, tot = 0;
    qs.forEach(q => { const s = db.q[q.id]; if (s) { seen++; ok += s.ok; tot += s.seen; if (s.last) mastered++; } });
    return { total: qs.length, seen, mastered, rate: tot ? Math.round(ok / tot * 100) : null };
  }

  /* ---------- Utilitaires ---------- */
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const sameSet = (a, b) => a.length === b.length && a.every(x => b.includes(x));
  const fmtDate = d => new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
  const fmtDur = s => `${Math.floor(s / 60)} min ${String(s % 60).padStart(2, '0')} s`;
  const signs = html => html.replace(/\{sign:(\w+)\}/g, (_, k) => window.renderSign(k));

  function buildExam() {
    const keys = Object.keys(TH), per = Math.floor(EXAM_SIZE / keys.length);
    let pick = [];
    keys.forEach(k => { pick = pick.concat(shuffle(Q.filter(q => q.t === k)).slice(0, per)); });
    const rest = shuffle(Q.filter(q => !pick.includes(q)));
    while (pick.length < EXAM_SIZE) pick.push(rest.pop());
    return shuffle(pick);
  }

  /* ---------- Navigation ---------- */
  let timer = null;
  const stopTimer = () => { if (timer) { clearInterval(timer); timer = null; } };
  function setActiveNav(route) {
    document.querySelectorAll('.nav a').forEach(a => a.classList.toggle('active', a.dataset.r === route));
  }
  function router() {
    stopTimer();
    const [, route = '', arg] = location.hash.replace(/^#/, '').split('/');
    setActiveNav(route || 'home');
    window.scrollTo(0, 0);
    switch (route) {
      case 'themes': return viewThemes();
      case 'theme': return TH[arg] ? viewTheme(arg) : viewThemes();
      case 'cours': return TH[arg] ? viewCours(arg) : viewThemes();
      case 'train': return startQuiz('train', arg);
      case 'examen': return viewExamIntro();
      case 'exam-start': return startQuiz('exam');
      case 'erreurs': return viewErrors();
      case 'stats': return viewStats();
      case 'panneaux': return viewSigns();
      default: return viewHome();
    }
  }
  window.addEventListener('hashchange', router);

  /* ---------- Vues ---------- */
  function progressRing(pct, size = 64) {
    const r = 26, c = 2 * Math.PI * r, off = c * (1 - (pct || 0) / 100);
    return `<svg class="ring" width="${size}" height="${size}" viewBox="0 0 64 64"><circle cx="32" cy="32" r="${r}" class="ring-bg"/><circle cx="32" cy="32" r="${r}" class="ring-fg" stroke-dasharray="${c}" stroke-dashoffset="${off}" transform="rotate(-90 32 32)"/><text x="32" y="37" text-anchor="middle">${pct == null ? '–' : pct + '%'}</text></svg>`;
  }

  function viewHome() {
    const seen = Object.keys(db.q).length;
    const lastExams = db.exams.slice(-5);
    const best = db.exams.reduce((m, e) => Math.max(m, e.score), 0);
    const passed = db.exams.filter(e => e.score >= EXAM_PASS).length;
    const avg = lastExams.length ? Math.round(lastExams.reduce((s, e) => s + e.score, 0) / lastExams.length * 10) / 10 : null;
    const ready = lastExams.length >= 3 && lastExams.every(e => e.score >= EXAM_PASS);
    $app.innerHTML = `
    <section class="hero">
      <div>
        <h1>Révise ton code,<br><span>réussis ton examen.</span></h1>
        <p>${Q.length} questions conformes aux 10 thèmes officiels de l'ETG, des examens blancs chronométrés et des fiches de cours illustrées.</p>
        <div class="hero-cta">
          <a class="btn btn-primary btn-lg" href="#/examen">🎯 Lancer un examen blanc</a>
          <a class="btn btn-ghost btn-lg" href="#/themes">📚 S'entraîner par thème</a>
        </div>
      </div>
      <div class="hero-signs">${['stop', 'cedez', 'prioritaire', 'limite50', 'sensInterdit', 'obligationDroite'].map(window.renderSign).join('')}</div>
    </section>
    <section class="kpis">
      <div class="kpi"><b>${seen}<small>/${Q.length}</small></b><span>questions vues</span></div>
      <div class="kpi"><b>${db.exams.length}</b><span>examens blancs</span></div>
      <div class="kpi"><b>${best ? best + '<small>/40</small>' : '–'}</b><span>meilleur score</span></div>
      <div class="kpi"><b>${avg ?? '–'}</b><span>moyenne (5 derniers)</span></div>
    </section>
    <section class="card readiness ${ready ? 'ok' : ''}">
      <div class="readiness-icon">${ready ? '✅' : '🚗'}</div>
      <div><h3>${ready ? 'Tu sembles prêt pour l\'examen !' : 'Objectif : 3 examens blancs réussis d\'affilée'}</h3>
      <p>${ready ? 'Tes 3 derniers examens blancs dépassent 35/40. Continue à t\'entraîner jusqu\'au jour J.' : `L'examen officiel se réussit avec <b>35 bonnes réponses sur 40</b>. Examens réussis : ${passed}.`}</p></div>
      ${errors().length ? `<a class="btn btn-warn" href="#/erreurs">Revoir mes ${errors().length} erreurs</a>` : ''}
    </section>
    <h2 class="section-title">Les 10 thèmes officiels</h2>
    <div class="themes-grid">${Object.keys(TH).map(themeCard).join('')}</div>`;
  }

  function themeCard(k) {
    const t = TH[k], s = themeStats(k);
    const pct = Math.round(s.mastered / s.total * 100);
    return `<a class="theme-card" href="#/theme/${k}">
      <div class="theme-icon">${t.icon}</div>
      <div class="theme-body"><h3>${t.name}</h3><p>${t.desc}</p>
      <div class="bar"><i style="width:${pct}%"></i></div><small>${s.mastered}/${s.total} maîtrisées${s.rate != null ? ` · ${s.rate}% de réussite` : ''}</small></div></a>`;
  }

  function viewThemes() {
    $app.innerHTML = `<h1 class="page-title">Entraînement par thème</h1>
    <p class="lead">Choisis un thème : lis la fiche de cours, puis entraîne-toi avec correction immédiate.</p>
    <div class="themes-grid">${Object.keys(TH).map(themeCard).join('')}</div>`;
  }

  function viewTheme(k) {
    const t = TH[k], s = themeStats(k);
    const errs = errors().filter(q => q.t === k).length;
    $app.innerHTML = `<a class="back" href="#/themes">← Tous les thèmes</a>
    <div class="theme-head card"><div class="theme-icon big">${t.icon}</div>
      <div><h1>${t.name}</h1><p>${t.desc}</p></div>${progressRing(s.rate)}</div>
    <div class="actions-grid">
      <a class="action card" href="#/cours/${k}"><span>📖</span><h3>Fiche de cours</h3><p>${LESSONS[k].length} leçons illustrées</p></a>
      <a class="action card" href="#/train/${k}"><span>✏️</span><h3>Série d'entraînement</h3><p>${Math.min(TRAIN_SIZE, s.total)} questions avec correction</p></a>
      <a class="action card ${errs ? '' : 'disabled'}" href="${errs ? '#/train/err-' + k : '#/theme/' + k}"><span>🔁</span><h3>Mes erreurs</h3><p>${errs} question(s) à revoir</p></a>
    </div>
    <div class="card"><h3>Progression</h3>
      <div class="mini-stats"><div><b>${s.seen}/${s.total}</b><span>vues</span></div><div><b>${s.mastered}</b><span>maîtrisées</span></div><div><b>${s.rate ?? '–'}${s.rate != null ? '%' : ''}</b><span>taux de réussite</span></div></div></div>`;
  }

  function viewCours(k) {
    const t = TH[k];
    $app.innerHTML = `<a class="back" href="#/theme/${k}">← ${t.name}</a>
    <h1 class="page-title">${t.icon} ${t.name} — Cours</h1>
    <nav class="toc">${LESSONS[k].map((l, i) => `<a href="#l${i}" data-anchor="l${i}">${i + 1}. ${l.title}</a>`).join('')}</nav>
    ${LESSONS[k].map((l, i) => `<article class="card lesson" id="l${i}"><h2>${i + 1}. ${l.title}</h2>${signs(l.body)}</article>`).join('')}
    <div class="center"><a class="btn btn-primary btn-lg" href="#/train/${k}">✏️ Je m'entraîne sur ce thème</a></div>`;
    $app.querySelectorAll('[data-anchor]').forEach(a => a.addEventListener('click', e => {
      e.preventDefault(); document.getElementById(a.dataset.anchor).scrollIntoView({ behavior: 'smooth' });
    }));
  }

  function viewSigns() {
    const groups = {
      'Danger': ['danger', 'virageDroite', 'virageGauche', 'chaussee_glissante', 'retrecissement', 'descente', 'cassis', 'pietons', 'enfants', 'animaux', 'feux', 'rondPoint', 'passageNiveau', 'passageNiveauSansBarriere'],
      'Intersection et priorité': ['stop', 'cedez', 'intersectionPrioriteDroite', 'priorite', 'prioritaire', 'finPrioritaire'],
      'Interdiction': ['sensInterdit', 'interditCirculer', 'limite30', 'limite50', 'limite70', 'limite90', 'limite110', 'limite130', 'interditDepasser', 'interditTournerGauche', 'interditDemiTour', 'stationnementInterdit', 'arretInterdit', 'interditKlaxon', 'interditPoidsLourds'],
      'Fin d\'interdiction': ['finLimite', 'finInterdictions'],
      'Obligation': ['obligationDroite', 'obligationToutDroit', 'obligationContourner', 'sensGiratoire', 'pisteCyclable', 'vitesseMinimale', 'chainesNeige'],
      'Indication': ['parking', 'autoroute', 'finAutoroute', 'sensUnique', 'impasse', 'passagePietonIndication', 'hopital', 'zone30', 'zoneRencontre', 'voieVerte', 'agglo', 'finAgglo'],
      'Voyants du tableau de bord': ['feuxCroisement', 'feuxRoute', 'antibrouillardArriere', 'voyantHuile', 'voyantTemperature', 'voyantBatterie', 'voyantFrein'],
    };
    const names = { danger: 'Autres dangers', virageDroite: 'Virage à droite', virageGauche: 'Virage à gauche', chaussee_glissante: 'Chaussée glissante', retrecissement: 'Chaussée rétrécie', descente: 'Descente dangereuse', cassis: 'Cassis / dos-d\'âne', pietons: 'Passage piéton', enfants: 'Enfants', animaux: 'Animaux domestiques', feux: 'Feux tricolores', rondPoint: 'Carrefour giratoire', passageNiveau: 'Passage à niveau avec barrières', passageNiveauSansBarriere: 'Passage à niveau sans barrière', stop: 'Stop', cedez: 'Cédez le passage', intersectionPrioriteDroite: 'Priorité à droite', priorite: 'Intersection prioritaire', prioritaire: 'Route prioritaire', finPrioritaire: 'Fin de route prioritaire', sensInterdit: 'Sens interdit', interditCirculer: 'Circulation interdite', limite30: '30 km/h', limite50: '50 km/h', limite70: '70 km/h', limite90: '90 km/h', limite110: '110 km/h', limite130: '130 km/h', interditDepasser: 'Interdiction de dépasser', interditTournerGauche: 'Interdit de tourner à gauche', interditDemiTour: 'Demi-tour interdit', stationnementInterdit: 'Stationnement interdit', arretInterdit: 'Arrêt et stationnement interdits', interditKlaxon: 'Signaux sonores interdits', interditPoidsLourds: 'Interdit aux poids lourds', finLimite: 'Fin de limitation', finInterdictions: 'Fin de toutes les interdictions', obligationDroite: 'Obligation de tourner à droite', obligationToutDroit: 'Direction obligatoire tout droit', obligationContourner: 'Contournement obligatoire', sensGiratoire: 'Sens giratoire obligatoire', pisteCyclable: 'Piste cyclable obligatoire', vitesseMinimale: 'Vitesse minimale', chainesNeige: 'Chaînes à neige obligatoires', parking: 'Parking', autoroute: 'Autoroute', finAutoroute: 'Fin d\'autoroute', sensUnique: 'Sens unique', impasse: 'Impasse', passagePietonIndication: 'Passage piéton', hopital: 'Hôpital', zone30: 'Zone 30', zoneRencontre: 'Zone de rencontre', voieVerte: 'Voie verte', agglo: 'Entrée d\'agglomération', finAgglo: 'Sortie d\'agglomération', feuxCroisement: 'Feux de croisement', feuxRoute: 'Feux de route', antibrouillardArriere: 'Antibrouillard arrière', voyantHuile: 'Pression d\'huile', voyantTemperature: 'Température moteur', voyantBatterie: 'Charge batterie', voyantFrein: 'Freinage' };
    $app.innerHTML = `<h1 class="page-title">Les panneaux</h1><p class="lead">Mémorise les familles de panneaux : touche un panneau pour masquer/afficher son nom et te tester.</p>
      <label class="switch"><input type="checkbox" id="hideNames"> Mode quiz (masquer les noms)</label>
      ${Object.entries(groups).map(([g, ks]) => `<h2 class="section-title">${g}</h2><div class="sign-gallery">${ks.map(k => `<figure class="flip">${window.renderSign(k)}<figcaption>${names[k]}</figcaption></figure>`).join('')}</div>`).join('')}`;
    $app.querySelector('#hideNames').addEventListener('change', e => $app.classList.toggle('hide-names', e.target.checked));
    $app.querySelectorAll('.flip').forEach(f => f.addEventListener('click', () => f.classList.toggle('reveal')));
  }

  function viewExamIntro() {
    $app.innerHTML = `<div class="card exam-intro">
      <h1>🎯 Examen blanc</h1>
      <p>Mise en conditions réelles de l'Épreuve Théorique Générale :</p>
      <ul class="checks"><li><b>${EXAM_SIZE} questions</b> couvrant les 10 thèmes</li><li><b>${EXAM_TIME} secondes</b> par question</li><li>Une ou plusieurs bonnes réponses possibles</li><li>Pas de correction pendant l'épreuve</li><li>Réussite à partir de <b>${EXAM_PASS}/40</b></li></ul>
      <p class="muted">Astuce clavier : touches A, B, C, D pour cocher, Entrée pour valider.</p>
      <a class="btn btn-primary btn-lg" href="#/exam-start">Commencer l'examen</a></div>
      ${db.exams.length ? historyTable(db.exams.slice(-5).reverse(), 'Derniers examens') : ''}`;
  }

  function historyTable(list, title) {
    return `<div class="card"><h3>${title}</h3><table class="tbl"><thead><tr><th>Date</th><th>Score</th><th>Durée</th><th>Résultat</th></tr></thead><tbody>
    ${list.map(e => `<tr><td>${fmtDate(e.date)}</td><td><b>${e.score}</b>/40</td><td>${fmtDur(e.dur)}</td><td>${e.score >= EXAM_PASS ? '<span class="pill ok">Réussi</span>' : '<span class="pill ko">Échoué</span>'}</td></tr>`).join('')}</tbody></table></div>`;
  }

  function viewErrors() {
    const errs = errors();
    $app.innerHTML = `<h1 class="page-title">🔁 Mes erreurs</h1>
    ${errs.length ? `<p class="lead">${errs.length} question(s) à retravailler. Une question disparaît de cette liste dès que tu y réponds correctement.</p>
      <div class="center"><a class="btn btn-primary btn-lg" href="#/train/err">Réviser mes erreurs</a></div>
      <div class="err-list">${errs.map(q => `<details class="card"><summary><span class="tag">${TH[q.t].icon} ${TH[q.t].name}</span> ${esc(q.q)}</summary>
      ${q.s ? `<div class="q-sign small">${window.renderSign(q.s)}</div>` : ''}
      <ul class="sol">${q.c.map((c, i) => `<li class="${q.a.includes(i) ? 'good' : ''}">${LETTERS[i]}. ${esc(c)}</li>`).join('')}</ul><p class="expl">${esc(q.e)}</p></details>`).join('')}</div>`
      : `<div class="card empty"><div class="big-emoji">🎉</div><h3>Aucune erreur à revoir</h3><p>Lance une série ou un examen blanc pour continuer.</p><a class="btn btn-primary" href="#/examen">Examen blanc</a></div>`}`;
  }

  function viewStats() {
    const ex = db.exams;
    const chart = ex.length ? (() => {
      const last = ex.slice(-20), w = 600, h = 200, pad = 28, step = last.length > 1 ? (w - pad * 2) / (last.length - 1) : 0;
      const y = v => h - pad - (v / 40) * (h - pad * 2);
      const pts = last.map((e, i) => `${pad + i * step},${y(e.score)}`).join(' ');
      return `<svg class="chart" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">
        ${[0, 10, 20, 30, 40].map(v => `<line x1="${pad}" x2="${w - pad}" y1="${y(v)}" y2="${y(v)}" class="grid"/><text x="4" y="${y(v) + 4}" class="axis">${v}</text>`).join('')}
        <line x1="${pad}" x2="${w - pad}" y1="${y(EXAM_PASS)}" y2="${y(EXAM_PASS)}" class="pass"/>
        <text x="${w - pad}" y="${y(EXAM_PASS) - 6}" text-anchor="end" class="axis pass-label">seuil 35</text>
        <polyline points="${pts}" class="line"/>
        ${last.map((e, i) => `<circle cx="${pad + i * step}" cy="${y(e.score)}" r="5" class="${e.score >= EXAM_PASS ? 'dot ok' : 'dot ko'}"><title>${e.score}/40 — ${fmtDate(e.date)}</title></circle>`).join('')}
      </svg>`;
    })() : '<p class="muted">Passe un examen blanc pour voir ta courbe de progression.</p>';
    const totalSeen = Object.values(db.q).reduce((s, x) => s + x.seen, 0);
    const totalOk = Object.values(db.q).reduce((s, x) => s + x.ok, 0);
    $app.innerHTML = `<h1 class="page-title">📊 Statistiques</h1>
    <section class="kpis">
      <div class="kpi"><b>${totalSeen}</b><span>réponses données</span></div>
      <div class="kpi"><b>${totalSeen ? Math.round(totalOk / totalSeen * 100) + '%' : '–'}</b><span>taux de réussite global</span></div>
      <div class="kpi"><b>${ex.filter(e => e.score >= EXAM_PASS).length}/${ex.length}</b><span>examens réussis</span></div>
      <div class="kpi"><b>${errors().length}</b><span>erreurs à revoir</span></div>
    </section>
    <div class="card"><h3>Progression aux examens blancs</h3>${chart}</div>
    <div class="card"><h3>Réussite par thème</h3><div class="theme-bars">
      ${Object.keys(TH).map(k => { const s = themeStats(k); const r = s.rate ?? 0; return `<a href="#/theme/${k}" class="tb-row"><span>${TH[k].icon} ${TH[k].name}</span><div class="bar ${r >= 87 ? 'good' : r >= 60 ? 'mid' : 'low'}"><i style="width:${r}%"></i></div><b>${s.rate == null ? '–' : r + '%'}</b></a>`; }).join('')}
    </div><p class="muted">Vert ≥ 87 % (niveau examen : 35/40) · Orange ≥ 60 % · Rouge en dessous.</p></div>
    ${ex.length ? historyTable(ex.slice().reverse(), 'Historique des examens') : ''}
    <div class="center"><button class="btn btn-ghost" id="reset">Réinitialiser ma progression</button></div>`;
    document.getElementById('reset').onclick = () => {
      if (confirm('Effacer toute ta progression ? Cette action est irréversible.')) { db = blank(); save(); router(); }
    };
  }

  /* ---------- Moteur de quiz ---------- */
  function startQuiz(mode, arg) {
    let list, title, back;
    if (mode === 'exam') { list = buildExam(); title = 'Examen blanc'; back = '#/examen'; }
    else if (arg === 'err' || (arg && arg.startsWith('err-'))) {
      const t = arg.split('-')[1];
      list = shuffle(errors().filter(q => !t || q.t === t)).slice(0, 40);
      title = 'Révision des erreurs'; back = t ? '#/theme/' + t : '#/erreurs';
      if (!list.length) { location.hash = back; return; }
    } else if (TH[arg]) {
      // Priorité aux questions jamais vues ou ratées
      const qs = Q.filter(q => q.t === arg);
      const score = q => { const s = db.q[q.id]; return !s ? 0 : s.last === false ? 1 : 2; };
      list = shuffle(qs).sort((a, b) => score(a) - score(b)).slice(0, TRAIN_SIZE);
      list = shuffle(list);
      title = TH[arg].name; back = '#/theme/' + arg;
    } else { location.hash = '#/themes'; return; }

    const st = { mode, list, i: 0, answers: [], sel: [], validated: false, t0: Date.now(), left: EXAM_TIME, order: list.map(q => shuffle(q.c.map((_, i) => i))) };

    function render() {
      stopTimer();
      const q = st.list[st.i], ord = st.order[st.i];
      const multi = q.a.length > 1;
      $app.innerHTML = `<div class="quiz">
        <div class="quiz-top"><a class="back" href="${back}" id="quit">✕ Quitter</a><span class="quiz-title">${title}</span>
          <span class="counter">${st.i + 1}/${st.list.length}</span></div>
        <div class="bar thin"><i style="width:${(st.i) / st.list.length * 100}%"></i></div>
        ${mode === 'exam' ? `<div class="timer"><div class="timer-bar"><i id="tb"></i></div><span id="tl">${EXAM_TIME}s</span></div>` : ''}
        <div class="card qcard">
          <span class="tag">${TH[q.t].icon} ${TH[q.t].name}</span>
          ${q.s ? `<div class="q-sign">${window.renderSign(q.s)}</div>` : ''}
          <h2 class="q-text">${esc(q.q)}</h2>
          ${mode === 'train' ? `<p class="hint">${multi ? 'Plusieurs bonnes réponses' : 'Une seule bonne réponse'}</p>` : '<p class="hint">Une ou plusieurs bonnes réponses</p>'}
          <div class="choices">${ord.map((ci, pos) => `<button class="choice" data-ci="${ci}"><span class="letter">${LETTERS[pos]}</span><span>${esc(q.c[ci])}</span></button>`).join('')}</div>
          <div id="feedback"></div>
          <div class="quiz-actions"><button class="btn btn-primary btn-lg" id="validate" ${mode === 'train' ? 'disabled' : ''}>Valider</button></div>
        </div></div>`;
      $app.querySelectorAll('.choice').forEach(b => b.onclick = () => toggle(+b.dataset.ci));
      document.getElementById('validate').onclick = onValidate;
      document.getElementById('quit').onclick = e => { if (!confirm('Quitter la série en cours ?')) e.preventDefault(); };
      if (mode === 'exam') {
        st.left = EXAM_TIME; tick();
        timer = setInterval(() => { st.left--; tick(); if (st.left <= 0) { stopTimer(); onValidate(); } }, 1000);
      }
    }
    function tick() {
      const tb = document.getElementById('tb'), tl = document.getElementById('tl');
      if (!tb) return;
      tb.style.width = (st.left / EXAM_TIME * 100) + '%';
      tb.classList.toggle('urgent', st.left <= 5);
      tl.textContent = st.left + 's';
    }
    function toggle(ci) {
      if (st.validated) return;
      const k = st.sel.indexOf(ci);
      k >= 0 ? st.sel.splice(k, 1) : st.sel.push(ci);
      $app.querySelectorAll('.choice').forEach(b => b.classList.toggle('selected', st.sel.includes(+b.dataset.ci)));
      document.getElementById('validate').disabled = !st.sel.length && mode === 'train';
      if (mode === 'exam') document.getElementById('validate').disabled = false;
    }
    function onValidate() {
      const q = st.list[st.i];
      if (mode === 'train' && st.validated) return next();
      const ok = sameSet(st.sel, q.a);
      st.answers.push({ q, sel: st.sel.slice(), ok });
      record(q, ok);
      if (mode === 'exam') return next();
      st.validated = true;
      $app.querySelectorAll('.choice').forEach(b => {
        const ci = +b.dataset.ci;
        if (q.a.includes(ci)) b.classList.add('correct');
        else if (st.sel.includes(ci)) b.classList.add('wrong');
        b.disabled = true;
      });
      document.getElementById('feedback').innerHTML = `<div class="feedback ${ok ? 'ok' : 'ko'}"><b>${ok ? '✅ Bonne réponse !' : '❌ Mauvaise réponse'}</b><p>${esc(q.e)}</p></div>`;
      const v = document.getElementById('validate');
      v.textContent = st.i + 1 < st.list.length ? 'Question suivante →' : 'Voir le résultat';
      v.disabled = false; v.focus();
      save();
    }
    function next() {
      st.i++; st.sel = []; st.validated = false;
      if (st.i < st.list.length) render(); else finish();
    }
    function finish() {
      stopTimer();
      document.removeEventListener('keydown', onKey);
      const score = st.answers.filter(a => a.ok).length, total = st.list.length;
      const dur = Math.round((Date.now() - st.t0) / 1000);
      if (mode === 'exam') db.exams.push({ date: Date.now(), score, dur });
      else db.sessions.push({ date: Date.now(), score, total, theme: arg });
      save();
      const passed = mode === 'exam' ? score >= EXAM_PASS : score / total >= .875;
      $app.innerHTML = `<div class="card result ${passed ? 'ok' : 'ko'}">
        <div class="score-big">${score}<small>/${total}</small></div>
        <h1>${mode === 'exam' ? (passed ? 'Examen réussi ! 🎉' : 'Examen échoué') : (passed ? 'Excellent ! 🎉' : 'Continue tes efforts 💪')}</h1>
        <p>${mode === 'exam' ? `Il faut ${EXAM_PASS} bonnes réponses pour réussir. ` : ''}Durée : ${fmtDur(dur)} · ${total - score} erreur(s)</p>
        <div class="hero-cta center">
          <a class="btn btn-primary" href="${mode === 'exam' ? '#/exam-start' : location.hash}" id="again">Recommencer</a>
          <a class="btn btn-ghost" href="#/">Accueil</a></div></div>
        ${mode === 'exam' ? `<div class="card"><h3>Résultats par thème</h3><div class="theme-bars">${Object.keys(TH).map(k => {
          const as = st.answers.filter(a => a.q.t === k); if (!as.length) return '';
          const g = as.filter(a => a.ok).length; const r = Math.round(g / as.length * 100);
          return `<div class="tb-row"><span>${TH[k].icon} ${TH[k].name}</span><div class="bar ${r >= 87 ? 'good' : r >= 60 ? 'mid' : 'low'}"><i style="width:${r}%"></i></div><b>${g}/${as.length}</b></div>`; }).join('')}</div></div>` : ''}
        <h2 class="section-title">Correction détaillée</h2>
        <div class="filter"><button class="chip active" data-f="all">Toutes (${total})</button><button class="chip" data-f="ko">Erreurs (${total - score})</button></div>
        <div class="review">${st.answers.map((a, n) => `<div class="card rv ${a.ok ? 'ok' : 'ko'}" data-ok="${a.ok}">
          <div class="rv-head"><span class="num">${n + 1}</span><span class="tag">${TH[a.q.t].icon} ${TH[a.q.t].name}</span><span class="pill ${a.ok ? 'ok' : 'ko'}">${a.ok ? 'Juste' : 'Faux'}</span></div>
          <div class="rv-body">${a.q.s ? `<div class="q-sign small">${window.renderSign(a.q.s)}</div>` : ''}<div><h4>${esc(a.q.q)}</h4>
          <ul class="sol">${a.q.c.map((c, i) => `<li class="${a.q.a.includes(i) ? 'good' : a.sel.includes(i) ? 'bad' : ''}">${a.sel.includes(i) ? '☑' : '☐'} ${esc(c)}</li>`).join('')}</ul>
          ${!a.sel.length ? '<p class="muted">Aucune réponse donnée (temps écoulé).</p>' : ''}<p class="expl">💡 ${esc(a.q.e)}</p></div></div></div>`).join('')}</div>`;
      $app.querySelectorAll('.chip').forEach(c => c.onclick = () => {
        $app.querySelectorAll('.chip').forEach(x => x.classList.toggle('active', x === c));
        $app.querySelectorAll('.rv').forEach(r => r.style.display = c.dataset.f === 'ko' && r.dataset.ok === 'true' ? 'none' : '');
      });
      document.getElementById('again').onclick = e => { if (mode !== 'exam') { e.preventDefault(); router(); } };
    }
    function onKey(e) {
      if (!document.querySelector('.quiz')) { document.removeEventListener('keydown', onKey); return; }
      const k = e.key.toUpperCase(), pos = LETTERS.indexOf(k);
      if (pos >= 0 && k.length === 1) { const b = $app.querySelectorAll('.choice')[pos]; if (b) b.click(); }
      if (e.key === 'Enter') { e.preventDefault(); const v = document.getElementById('validate'); if (v && !v.disabled) v.click(); }
    }
    document.addEventListener('keydown', onKey);
    window.addEventListener('hashchange', () => document.removeEventListener('keydown', onKey), { once: true });
    render();
  }

  /* ---------- Thème clair/sombre ---------- */
  const themeBtn = document.getElementById('themeToggle');
  try { const t = localStorage.getItem('codeRoute.theme'); if (t) document.documentElement.dataset.theme = t; } catch (e) {}
  if (themeBtn) themeBtn.onclick = () => {
    const cur = document.documentElement.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    const n = cur === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = n;
    try { localStorage.setItem('codeRoute.theme', n); } catch (e) {}
  };
  const menuBtn = document.getElementById('menuToggle');
  if (menuBtn) menuBtn.onclick = () => document.body.classList.toggle('menu-open');
  router();
  document.querySelectorAll('.nav a').forEach(a => a.addEventListener('click', () => document.body.classList.remove('menu-open')));
})();
