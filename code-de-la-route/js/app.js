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
  db.situ = db.situ || {}; db.plan = db.plan || { start: null, exam: null, done: {} };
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
  let timer = null, player = null;
  const stopTimer = () => { if (timer) { clearInterval(timer); timer = null; } if (player) { player.destroy(); player = null; } };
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
      case 'situations': return viewSituations();
      case 'situation': return viewSituation(arg);
      case 'programme': return viewPlan();
      case 'memo': return viewMemo();
      case 'amendes': return viewFines();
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
          <a class="btn btn-ghost btn-lg" href="#/situations">🎬 Mises en situation</a>
          <a class="btn btn-ghost btn-lg" href="#/programme">📅 Mon programme 4 semaines</a>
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
      'Danger': ['danger', 'virageDroite', 'virageGauche', 'chaussee_glissante', 'retrecissement', 'descente', 'cassis', 'pietons', 'enfants', 'animaux', 'feux', 'rondPoint', 'passageNiveau', 'passageNiveauSansBarriere', 'travaux', 'tramway', 'ventLateral', 'chuteePierres'],
      'Intersection et priorité': ['stop', 'cedez', 'intersectionPrioriteDroite', 'priorite', 'prioritaire', 'finPrioritaire'],
      'Interdiction': ['sensInterdit', 'interditCirculer', 'limite30', 'limite50', 'limite70', 'limite90', 'limite110', 'limite130', 'interditDepasser', 'interditTournerGauche', 'interditDemiTour', 'stationnementInterdit', 'arretInterdit', 'interditKlaxon', 'interditPoidsLourds', 'hauteurLimitee', 'poidsLimite'],
      'Fin d\'interdiction': ['finLimite', 'finInterdictions'],
      'Obligation': ['obligationDroite', 'obligationToutDroit', 'obligationContourner', 'sensGiratoire', 'pisteCyclable', 'vitesseMinimale', 'chainesNeige'],
      'Indication': ['parking', 'autoroute', 'finAutoroute', 'sensUnique', 'impasse', 'passagePietonIndication', 'hopital', 'zone30', 'zoneRencontre', 'voieVerte', 'agglo', 'finAgglo', 'tunnel', 'voieBus', 'zoneBleue', 'peage', 'vitesseConseillee', 'cedezCycliste'],
      'Voyants du tableau de bord': ['feuxCroisement', 'feuxRoute', 'antibrouillardArriere', 'voyantHuile', 'voyantTemperature', 'voyantBatterie', 'voyantFrein', 'voyantMoteur', 'voyantAirbag', 'voyantPression', 'feuxDetresse'],
    };
    const names = { danger: 'Autres dangers', virageDroite: 'Virage à droite', virageGauche: 'Virage à gauche', chaussee_glissante: 'Chaussée glissante', retrecissement: 'Chaussée rétrécie', descente: 'Descente dangereuse', cassis: 'Cassis / dos-d\'âne', pietons: 'Passage piéton', enfants: 'Enfants', animaux: 'Animaux domestiques', feux: 'Feux tricolores', rondPoint: 'Carrefour giratoire', passageNiveau: 'Passage à niveau avec barrières', passageNiveauSansBarriere: 'Passage à niveau sans barrière', stop: 'Stop', cedez: 'Cédez le passage', intersectionPrioriteDroite: 'Priorité à droite', priorite: 'Intersection prioritaire', prioritaire: 'Route prioritaire', finPrioritaire: 'Fin de route prioritaire', sensInterdit: 'Sens interdit', interditCirculer: 'Circulation interdite', limite30: '30 km/h', limite50: '50 km/h', limite70: '70 km/h', limite90: '90 km/h', limite110: '110 km/h', limite130: '130 km/h', interditDepasser: 'Interdiction de dépasser', interditTournerGauche: 'Interdit de tourner à gauche', interditDemiTour: 'Demi-tour interdit', stationnementInterdit: 'Stationnement interdit', arretInterdit: 'Arrêt et stationnement interdits', interditKlaxon: 'Signaux sonores interdits', interditPoidsLourds: 'Interdit aux poids lourds', finLimite: 'Fin de limitation', finInterdictions: 'Fin de toutes les interdictions', obligationDroite: 'Obligation de tourner à droite', obligationToutDroit: 'Direction obligatoire tout droit', obligationContourner: 'Contournement obligatoire', sensGiratoire: 'Sens giratoire obligatoire', pisteCyclable: 'Piste cyclable obligatoire', vitesseMinimale: 'Vitesse minimale', chainesNeige: 'Chaînes à neige obligatoires', parking: 'Parking', autoroute: 'Autoroute', finAutoroute: 'Fin d\'autoroute', sensUnique: 'Sens unique', impasse: 'Impasse', passagePietonIndication: 'Passage piéton', hopital: 'Hôpital', zone30: 'Zone 30', zoneRencontre: 'Zone de rencontre', voieVerte: 'Voie verte', agglo: 'Entrée d\'agglomération', finAgglo: 'Sortie d\'agglomération', feuxCroisement: 'Feux de croisement', feuxRoute: 'Feux de route', antibrouillardArriere: 'Antibrouillard arrière', voyantHuile: 'Pression d\'huile', voyantTemperature: 'Température moteur', voyantBatterie: 'Charge batterie', voyantFrein: 'Freinage', travaux: 'Travaux', tramway: 'Traversée de tramway', ventLateral: 'Vent latéral', chuteePierres: 'Chute de pierres', hauteurLimitee: 'Hauteur limitée', poidsLimite: 'Poids limité', tunnel: 'Tunnel', voieBus: 'Voie réservée bus', zoneBleue: 'Zone bleue', peage: 'Péage', vitesseConseillee: 'Vitesse conseillée', cedezCycliste: 'Cédez-le-passage cycliste', voyantMoteur: 'Anomalie moteur', voyantAirbag: 'Défaut airbag', voyantPression: 'Pression des pneus', feuxDetresse: 'Feux de détresse' };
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
    const rb = document.getElementById('reset'); let armed = false;
    rb.onclick = () => {
      if (!armed) { armed = true; rb.textContent = 'Clique à nouveau pour tout effacer (irréversible)'; rb.classList.add('btn-warn'); return; }
      { db = blank(); db.situ = {}; db.plan = { start: null, exam: null, done: {} }; save(); router(); }
    };
  }

  /* ---------- Amendes officielles ---------- */
  function viewFines() {
    const A = window.AMENDES, cats = [...new Set(A.R.map(r => r[0]))];
    $app.innerHTML = `<h1 class="page-title">⚖️ Amendes et retraits de points</h1>
    <p class="lead">Données officielles de la Sécurité routière (securite-routiere.gouv.fr), récupérées le ${A.fetched}. Chaque ligne renvoie vers sa page source.</p>
    <div class="card fines-tools"><input id="fq" type="search" placeholder="Rechercher : téléphone, alcool, feu rouge…" aria-label="Rechercher une infraction">
      <div class="filter">${['Tout'].concat(cats).map((c, i) => `<button class="chip ${i ? '' : 'active'}" data-c="${esc(c)}">${esc(c)}</button>`).join('')}</div></div>
    <div class="card"><div class="scroll"><table class="tbl fines stack"><thead><tr><th>Infraction</th><th>Classe</th><th>Amende</th><th>Points</th><th>Autres sanctions</th><th>Source</th></tr></thead><tbody>
    ${A.R.map(r => `<tr data-c="${esc(r[0])}" data-t="${esc((r[1] + ' ' + r[5]).toLowerCase())}"><td data-l="Infraction"><b>${esc(r[1])}</b></td><td data-l="Classe">${r[2] === 'Délit' ? '<span class="pill ko">Délit</span>' : esc(r[2])}</td><td data-l="Amende">${esc(r[3])}</td><td data-l="Points" class="pts">${esc(r[4])}</td><td data-l="Autres">${esc(r[5]) || '—'}</td><td data-l="Source"><a href="${A.SRC[r[6]].u}" target="_blank" rel="noopener">page du ${A.SRC[r[6]].d}</a></td></tr>`).join('')}
    </tbody></table></div>
    <p class="muted">Amende : forfaitaire / minorée / majorée. « n.p. » = retrait de points non précisé sur la page officielle consultée. « — » = pas de retrait de points.</p></div>
    <div class="memo-grid"><div class="card memo"><h3>Montants par classe</h3><table class="tbl"><thead><tr><th>Classe</th><th>Forfaitaire max.</th><th>Maximum</th></tr></thead><tbody>${A.CLASSES.map(c => `<tr><td>${c[0]}</td><td><b>${c[1]}</b></td><td>${c[2]}</td></tr>`).join('')}</tbody></table><p class="muted"><a href="${A.SRC.classes.u}" target="_blank" rel="noopener">Source</a></p></div>
    <div class="card memo"><h3>Délais de paiement</h3><table class="tbl"><tr><td>Minorée</td><td><b>moins de 15 jours</b></td></tr><tr><td>Forfaitaire</td><td><b>de 16 à 45 jours</b></td></tr><tr><td>Majorée</td><td><b>au-delà de 45 jours</b></td></tr><tr><td>Paiement en ligne</td><td><b>+15 jours</b></td></tr></table><p class="muted">Payer, c'est reconnaître l'infraction. <a href="${A.SRC.payer.u}" target="_blank" rel="noopener">Source</a></p></div></div>`;
    let cat = 'Tout';
    const apply = () => { const q = document.getElementById('fq').value.toLowerCase().trim(); $app.querySelectorAll('.fines tbody tr').forEach(tr => { tr.hidden = !((cat === 'Tout' || tr.dataset.c === cat) && (!q || tr.dataset.t.includes(q))); }); };
    document.getElementById('fq').oninput = apply;
    $app.querySelectorAll('.chip').forEach(c => c.onclick = () => { cat = c.dataset.c; $app.querySelectorAll('.chip').forEach(x => x.classList.toggle('active', x === c)); apply(); });
  }

  /* ---------- Chiffres clés ---------- */
  function viewMemo() {
    const G = [
      ['🚦 Vitesses', [['Agglomération', '50 km/h'], ['Zone de rencontre / zone 30', '20 / 30 km/h'], ['Route bidirectionnelle', '80 km/h (90 selon dép.)'], ['Route à chaussées séparées', '110 (pluie 100)'], ['Autoroute', '130 (pluie 110)'], ['Probatoire autoroute / 2×2 / route', '110 / 100 / 80'], ['Visibilité < 50 m', '50 km/h partout']]],
      ['📏 Distances', [['Distance de sécurité', '2 secondes'], ['Temps de réaction', '≈ 1 s (dizaine × 3 en m)'], ['Distance d\'arrêt sol sec', '≈ (dizaine)² en m'], ['Sol mouillé / neige / verglas', 'freinage ×1,5 / ×3 / ×10'], ['Triangle de présignalisation', 'au moins 30 m'], ['Dépasser un vélo', '1 m en ville / 1,50 m hors agglo'], ['Feux de croisement / de route', '30 m / 100 m'], ['Stationnement avant passage piéton', 'interdit 5 m avant']]],
      ['🍷 Alcool & drogues', [['Taux légal', '0,5 g/l sang = 0,25 mg/l air'], ['Probatoire', '0,2 g/l = 0,1 mg/l'], ['Délit', '≥ 0,8 g/l = 0,4 mg/l'], ['Élimination', '0,10 à 0,15 g/l par heure'], ['Stupéfiants', 'délit, 6 points']]],
      ['🪪 Permis & points', [['Permis plein', '12 points'], ['Probatoire', '6 points, 3 ans (2 ans en AAC)'], ['Gain annuel', '+2 (ou +3 en AAC)'], ['Stage volontaire', '+4 points max, 1 fois/an'], ['Code (ETG)', '35/40, valable 5 ans'], ['Contrôle technique', 'avant 4 ans, puis tous les 2 ans'], ['Contre-visite', 'sous 2 mois'], ['Changement d\'adresse', '1 mois'], ['Constat amiable', '5 jours ouvrés']]],
      ['⚖️ Sanctions', [['Téléphone en main, ceinture, oreillettes', '135 € · 3 pts'], ['Feu rouge, STOP', '135 € · 4 pts'], ['Refus de priorité piéton', '135 € · 6 pts'], ['Excès < 20 km/h', '68 € (135 € si limite ≤ 50) · 1 pt'], ['Excès 20-30 / 30-40 / 40-50', '2 / 3 / 4 pts'], ['Excès ≥ 50 km/h', 'délit · 3 750 € · 6 pts'], ['Stationnement très gênant', '135 €'], ['Absence de gilet ou triangle', '135 €']]],
      ['⛑️ Secours', [['SAMU', '15'], ['Police / gendarmerie', '17'], ['Pompiers', '18'], ['Urgence européen', '112'], ['Sourds / malentendants', '114 (SMS)'], ['Massage cardiaque', '100 à 120 / min, 5 à 6 cm'], ['Bornes d\'appel autoroute', 'tous les 2 km']]],
      ['🔧 Véhicule', [['Profondeur des pneus', '1,6 mm minimum'], ['Pression des pneus', 'à froid, 1 fois par mois'], ['Remorque sans formation', '≤ 750 kg'], ['Formation B96', 'ensemble ≤ 4 250 kg'], ['Carte grise remorque', 'si PTAC > 500 kg'], ['Enfants', 'siège adapté jusqu\'à 10 ans'], ['Pause', 'toutes les 2 heures']]],
      ['🌱 Éco-conduite', [['Passer la vitesse (diesel)', '≈ 2 000 tr/min'], ['Passer la vitesse (essence)', '≈ 2 500 tr/min'], ['Conduite nerveuse', 'jusqu\'à +40 % de consommation'], ['Climatisation en ville', 'jusqu\'à +20 %'], ['130 → 120 km/h', '≈ −1 L/100 km']]],
    ];
    $app.innerHTML = `<h1 class="page-title">🧮 Chiffres clés à connaître par cœur</h1><p class="lead">Les nombres qui tombent le plus souvent à l'examen. Relis cette page chaque jour de ta dernière semaine.</p>
      <div class="memo-grid">${G.map(([t, rows]) => `<div class="card memo"><h3>${t}</h3><table class="tbl">${rows.map(([a, b]) => `<tr><td>${a}</td><td><b>${b}</b></td></tr>`).join('')}</table></div>`).join('')}</div>`;
  }

  /* ---------- Mises en situation ---------- */
  const SIT = window.SITUATIONS;
  function viewSituations() {
    const done = SIT.filter(s => db.situ[s.id] != null).length, ok = SIT.filter(s => db.situ[s.id]).length;
    $app.innerHTML = `<h1 class="page-title">🎬 Mises en situation</h1>
    <p class="lead">Des scènes animées comme une vidéo : la scène se fige au moment de décider, tu réponds, puis tu vois la suite avec le bon comportement.</p>
    <div class="mini-stats card"><div><b>${done}/${SIT.length}</b><span>vues</span></div><div><b>${ok}</b><span>réussies</span></div><div><b>${done ? Math.round(ok / done * 100) + '%' : '–'}</b><span>réussite</span></div></div>
    <div class="situ-grid">${SIT.map((s, i) => `<a class="situ-card" href="#/situation/${s.id}">
      <div class="situ-thumb"><canvas data-i="${i}"></canvas><span class="play-badge">▶</span>
      ${db.situ[s.id] != null ? `<span class="pill ${db.situ[s.id] ? 'ok' : 'ko'} situ-status">${db.situ[s.id] ? '✓ Réussie' : '✗ À revoir'}</span>` : ''}</div>
      <div class="situ-info"><span class="tag">${TH[s.theme].icon} ${TH[s.theme].name}</span><h3>${i + 1}. ${s.title}</h3></div></a>`).join('')}</div>`;
    $app.querySelectorAll('canvas[data-i]').forEach(cv => {
      const s = SIT[+cv.dataset.i]; const p = window.SceneEngine.createPlayer(cv, s); p.seek(s.qAt * .7);
    });
  }

  function viewSituation(id) {
    const idx = SIT.findIndex(s => s.id === id); if (idx < 0) { location.hash = '#/situations'; return; }
    const s = SIT[idx], next = SIT[idx + 1];
    $app.innerHTML = `<a class="back" href="#/situations">← Toutes les situations</a>
    <div class="video card">
      <div class="video-head"><span class="tag">${TH[s.theme].icon} ${TH[s.theme].name}</span><h1>${idx + 1}. ${s.title}</h1><span class="counter">${idx + 1}/${SIT.length}</span></div>
      <div class="screen"><canvas id="scene"></canvas><button class="big-play" id="bigPlay">▶</button></div>
      <div class="controls"><button class="icon-btn" id="pp">▶</button><div class="seek"><i id="prog"></i><b id="qmark" style="left:${s.qAt / s.dur * 100}%"></b></div><button class="icon-btn" id="replay" title="Revoir">↺</button></div>
      <div id="qzone"></div>
    </div>`;
    const cv = document.getElementById('scene');
    player = window.SceneEngine.createPlayer(cv, s);
    const prog = document.getElementById('prog'), pp = document.getElementById('pp'), big = document.getElementById('bigPlay');
    player.onTime = t => { prog.style.width = (t / s.dur * 100) + '%'; };
    let phase = 'intro'; // intro -> question -> answered
    const order = shuffle(s.c.map((_, i) => i)); let sel = [];
    function go() {
      big.style.display = 'none'; pp.textContent = '⏸';
      const to = phase === 'answered' ? s.dur : s.qAt;
      if (player.t >= to - .01) { if (phase === 'answered') player.seek(0); else return; }
      player.play(to, () => { pp.textContent = '▶'; if (phase === 'intro') askQuestion(); else big.style.display = ''; big.textContent = '↺'; });
    }
    pp.onclick = () => { if (player.playing) { player.pause(); pp.textContent = '▶'; } else go(); };
    big.onclick = go;
    document.getElementById('replay').onclick = () => { player.pause(); player.seek(0); go(); };
    function askQuestion() {
      if (phase !== 'intro') return; phase = 'question';
      document.getElementById('qzone').innerHTML = `<div class="situ-q"><div class="pause-flag">⏸ La scène est figée — à toi de décider</div>
        <h2 class="q-text">${esc(s.q)}</h2><p class="hint">${s.a.length > 1 ? 'Plusieurs bonnes réponses' : 'Une seule bonne réponse'}</p>
        <div class="choices">${order.map((ci, pos) => `<button class="choice" data-ci="${ci}"><span class="letter">${LETTERS[pos]}</span><span>${esc(s.c[ci])}</span></button>`).join('')}</div>
        <div id="feedback"></div><div class="quiz-actions"><button class="btn btn-primary btn-lg" id="validate" disabled>Valider</button></div></div>`;
      $app.querySelectorAll('.choice').forEach(b => b.onclick = () => {
        if (phase !== 'question') return; const ci = +b.dataset.ci, k = sel.indexOf(ci); k >= 0 ? sel.splice(k, 1) : sel.push(ci);
        b.classList.toggle('selected'); document.getElementById('validate').disabled = !sel.length;
      });
      document.getElementById('validate').onclick = validate;
      document.getElementById('qzone').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
    function validate() {
      if (phase === 'answered') return;
      phase = 'answered';
      const ok = sameSet(sel, s.a); db.situ[s.id] = ok; save();
      $app.querySelectorAll('.choice').forEach(b => { const ci = +b.dataset.ci; if (s.a.includes(ci)) b.classList.add('correct'); else if (sel.includes(ci)) b.classList.add('wrong'); b.disabled = true; });
      document.getElementById('feedback').innerHTML = `<div class="feedback ${ok ? 'ok' : 'ko'}"><b>${ok ? '✅ Bonne réponse !' : '❌ Mauvaise réponse'}</b><p>${esc(s.e)}</p></div>`;
      document.querySelector('.situ-q .quiz-actions').innerHTML = `<button class="btn btn-ghost" id="suite">▶ Voir la suite de la scène</button>${next ? `<a class="btn btn-primary" href="#/situation/${next.id}">Situation suivante →</a>` : '<a class="btn btn-primary" href="#/situations">Terminer</a>'}`;
      document.getElementById('suite').onclick = () => { cv.scrollIntoView({ behavior: 'smooth', block: 'center' }); go(); };
      go();
    }
  }

  /* ---------- Programme 4 semaines ---------- */
  function planDays() {
    const T = (k, extra) => [{ l: `📖 Cours : ${TH[k].name}`, h: '#/cours/' + k }, { l: `✏️ Série : ${TH[k].name}`, h: '#/train/' + k }].concat(extra || []);
    const exam = { l: '🎯 Examen blanc', h: '#/examen' }, errs = { l: '🔁 Revoir mes erreurs', h: '#/erreurs' }, situ = { l: '🎬 3 mises en situation', h: '#/situations' }, signsT = { l: '🚸 Quiz des panneaux', h: '#/panneaux' };
    const d = [
      T('C', [signsT]), [{ l: '✏️ Série : Circulation (2e passage)', h: '#/train/C' }, situ, signsT], T('D'), T('R', [situ]), T('U', [situ]), [exam, errs, { l: '📊 Analyse tes thèmes faibles', h: '#/stats' }], [signsT, errs, { l: '🧮 Chiffres clés', h: '#/memo' }],
      T('N'), T('P'), T('A', [situ]), T('M', [signsT]), T('S'), T('E', [situ]), [exam, errs],
    ];
    for (let i = 15; i <= 21; i++) d.push([exam, errs, { l: '📊 Série sur ton thème le plus faible', h: '#/stats' }, situ]);
    for (let i = 22; i <= 27; i++) d.push([exam, { l: '🎯 2e examen blanc', h: '#/examen' }, errs, { l: '🧮 Relire les chiffres clés', h: '#/memo' }]);
    d.push([exam, { l: '😌 Révision légère des fiches, repos et bonne nuit !', h: '#/themes' }]);
    return d;
  }
  function viewPlan() {
    const days = planDays(), p = db.plan;
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const cur = p.start ? Math.floor((today - new Date(p.start)) / 864e5) + 1 : 1;
    const doneN = Object.values(p.done).filter(Boolean).length;
    const left = p.exam ? Math.ceil((new Date(p.exam) - today) / 864e5) : null;
    $app.innerHTML = `<h1 class="page-title">📅 Programme 4 semaines</h1>
    <p class="lead">Un plan jour par jour pour être prêt en 28 jours. Environ 45 à 60 minutes par jour.</p>
    <div class="card plan-setup">
      <label>Date de début <input type="date" id="pStart" value="${p.start || ''}"></label>
      <label>Date de l'examen <input type="date" id="pExam" value="${p.exam || ''}"></label>
      <div class="plan-kpi"><b>${left != null ? (left >= 0 ? 'J-' + left : 'Passé') : '–'}</b><span>avant l'examen</span></div>
      <div class="plan-kpi"><b>${doneN}/28</b><span>jours validés</span></div>
    </div>
    ${!p.start ? `<div class="center"><button class="btn btn-primary btn-lg" id="startNow">🚀 Commencer aujourd'hui</button></div>` : ''}
    <div class="bar"><i style="width:${doneN / 28 * 100}%"></i></div>
    ${['Semaine 1 — Les bases', 'Semaine 2 — Tous les thèmes', 'Semaine 3 — Examens quotidiens', 'Semaine 4 — Sprint final'].map((w, wi) => `
      <h2 class="section-title">${w}</h2><div class="plan-grid">
      ${days.slice(wi * 7, wi * 7 + 7).map((tasks, j) => { const n = wi * 7 + j + 1; return `<div class="card day ${p.done[n] ? 'done' : ''} ${p.start && n === cur ? 'today' : ''}">
        <div class="day-head"><b>Jour ${n}</b>${p.start && n === cur ? '<span class="pill ok">Aujourd\'hui</span>' : ''}<label class="chk"><input type="checkbox" data-d="${n}" ${p.done[n] ? 'checked' : ''}> Fait</label></div>
        <ul>${tasks.map(t => `<li><a href="${t.h}">${t.l}</a></li>`).join('')}</ul></div>`; }).join('')}</div>`).join('')}
    <div class="card tip"><b>Conseils pour réussir en 4 semaines :</b> fais au moins 1 examen blanc par jour dès la semaine 3. Vise des scores ≥ 37/40 avant de te présenter. Relis systématiquement les explications de tes erreurs, c'est là que tu progresses le plus.</div>`;
    const upd = () => { p.start = document.getElementById('pStart').value || null; p.exam = document.getElementById('pExam').value || null; save(); viewPlan(); };
    document.getElementById('pStart').onchange = upd; document.getElementById('pExam').onchange = upd;
    const sn = document.getElementById('startNow'); if (sn) sn.onclick = () => { const d = new Date(); p.start = new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); if (!p.exam) { const e = new Date(d.getTime() + 28 * 864e5); p.exam = e.toISOString().slice(0, 10); } save(); viewPlan(); };
    $app.querySelectorAll('[data-d]').forEach(c => c.onchange = () => { p.done[c.dataset.d] = c.checked; save(); viewPlan(); });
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
