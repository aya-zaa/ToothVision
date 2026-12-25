// ToothVision quiz — comprehensive, randomized QCS / QCM / identify-on-arch.
// Questions are generated from tooth-data.js on every run: order, target
// teeth, templates and answer positions all change, while selection is
// stratified so a run covers identity, anatomy, roots, eruption and function.
import { TEETH, PAIRS, TOOTH_ORDER } from "./tooth-data.js";
import {
  t,
  toothName,
  pairText,
  pairLabel,
  classWord,
  archAdj,
  archWord,
  sideWord,
} from "./i18n.js";

const pairList = Object.values(PAIRS);
const t2 = t;
const esc = (s) =>
  String(s).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const shuffle = (arr) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const sample = (arr, n) => shuffle(arr).slice(0, n);
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

function distractors(tooth, field, count = 3) {
  const seen = new Set([pairText(tooth)[field]]);
  const pool = shuffle(pairList).sort(
    (a, b) =>
      (b.arch === tooth.arch) +
      (b.toothClass === tooth.toothClass) -
      ((a.arch === tooth.arch) + (a.toothClass === tooth.toothClass)),
  );
  const out = [];
  for (const p of pool) {
    const value = pairText(TEETH[p.pair[0]])[field];
    if (seen.has(value)) continue;
    seen.add(value);
    out.push(value);
    if (out.length === count) break;
  }
  return out;
}

function qcs(tooth, category, template, prompt, correct, wrong, explanation) {
  return {
    id: `qcs:${template}:${tooth.fdi}`,
    kind: "qcs",
    category,
    prompt,
    explanation,
    fdi: tooth.fdi,
    pairKey: tooth.pairKey,
    options: shuffle([
      { text: correct, correct: true },
      ...wrong.map((text) => ({ text, correct: false })),
    ]),
  };
}

function buildPool() {
  const pool = [];
  for (const fdi of TOOTH_ORDER) {
    const t = TEETH[fdi];
    const text = pairText(t);
    const name = toothName(t);
    const mirror = t.pair.find((x) => x !== fdi);
    // --- Identification on the arches ---
    pool.push({
      id: `identify:fdi:${fdi}`,
      kind: "identify",
      category: "Identification",
      prompt: pick([
        t2("qIdentifyFdi1", { fdi }),
        t2("qIdentifyFdi2", { fdi }),
      ]),
      explanation: t2("expIdentifyFdi", { fdi, name }),
      fdi,
      pairKey: t.pairKey,
      options: [],
    });
    pool.push({
      id: `identify:name:${fdi}`,
      kind: "identify",
      category: "Identification",
      prompt: t2("qIdentifyName", { name }),
      explanation: t2("expIdentifyName", { fdi, name }),
      fdi,
      pairKey: t.pairKey,
      options: [],
    });
    // --- QCS: identity ---
    pool.push(
      qcs(
        t,
        "Identity",
        "fdi-name",
        pick([t2("qFdiName1", { fdi }), t2("qFdiName2", { fdi })]),
        cap(name),
        sample(
          TOOTH_ORDER.filter((x) => x !== fdi),
          3,
        ).map((x) => cap(toothName(TEETH[x]))),
        t2("expFdiName", {
          fdi,
          name,
          q: t.quadrant,
          arch: archWord(t.arch).toLowerCase(),
          side: sideWord(t.side).toLowerCase(),
        }),
      ),
    );
    pool.push(
      qcs(
        t,
        "Identity",
        "name-fdi",
        t2("qNameFdi", { name }),
        `FDI ${fdi}`,
        sample(
          TOOTH_ORDER.filter((x) => x !== fdi),
          3,
        ).map((x) => `FDI ${x}`),
        t2("expIdentifyName", { fdi, name }),
      ),
    );
    pool.push(
      qcs(
        t,
        "Identity",
        "mirror",
        t2("qMirror", { fdi }),
        `FDI ${mirror}`,
        sample(
          TOOTH_ORDER.filter((x) => x !== fdi && x !== mirror),
          3,
        ).map((x) => `FDI ${x}`),
        t2("expMirror", { fdi, mirror, pairLabel: pairLabel(t) }),
      ),
    );
    pool.push(
      qcs(
        t,
        "Identity",
        "class",
        t2("qClass", { fdi, name }),
        classWord(t.toothClass),
        ["Incisor", "Canine", "Premolar", "Molar"]
          .filter((c) => c !== t.toothClass)
          .map(classWord),
        t2("expClass", { fdi, cls: classWord(t.toothClass) }),
      ),
    );
    // --- QCS: anatomy ---
    pool.push(
      qcs(
        t,
        "Anatomy",
        "crown",
        t2("qCrown", { text: text.crown }),
        pairLabel(t),
        sample(
          pairList.filter((p) => p !== PAIRS[t.pairKey]),
          3,
        ).map(pairLabel),
        t2("expCrown", { pairLabel: pairLabel(t), pair: t.pair.join("/") }),
      ),
    );
    const feature = pick(text.features);
    pool.push(
      qcs(
        t,
        "Anatomy",
        "feature",
        t2("qFeature", { text: feature }),
        pairLabel(t),
        sample(
          pairList.filter((p) => p !== PAIRS[t.pairKey]),
          3,
        ).map(pairLabel),
        t2("expFeature", {
          text: feature,
          pairLabel: pairLabel(t),
          pair: t.pair.join("/"),
        }),
      ),
    );
    // --- QCS: roots & eruption ---
    pool.push(
      qcs(
        t,
        "Roots & canals",
        "roots",
        pick([t2("qRoots1", { fdi }), t2("qRoots2", { name })]),
        text.roots,
        distractors(t, "roots"),
        t2("expRoots", { fdi, roots: text.roots }),
      ),
    );
    pool.push(
      qcs(
        t,
        "Eruption",
        "eruption",
        pick([t2("qEruption1", { fdi }), t2("qEruption2", { name })]),
        text.eruption,
        distractors(t, "eruption"),
        t2("expEruption", { fdi, eruption: text.eruption }),
      ),
    );
    // --- QCS: function ---
    pool.push(
      qcs(
        t,
        "Function",
        "function",
        t2("qFunction", { fdi, name }),
        text.function,
        distractors(t, "function"),
        `FDI ${fdi}: ${text.function}`,
      ),
    );
    // --- QCM: statements about one tooth ---
    const other = pick(
      pairList.filter(
        (p) =>
          p !== PAIRS[t.pairKey] &&
          p.eruption !== t.eruption &&
          p.roots !== t.roots,
      ),
    );
    const otherText = pairText(TEETH[other.pair[0]]);
    const trueStmts = shuffle([
      t2("stArch", { arch: archAdj(t.arch) }),
      t2("stClass", { cls: classWord(t.toothClass) }),
      t2("stEruption", { eruption: text.eruption }),
      t2("stRoots", { roots: text.roots }),
      t2("stMirror", { mirror }),
      t2("stFeature", { feature: pick(text.features) }),
    ]);
    const falseStmts = shuffle([
      t2("stArch", { arch: archAdj(t.arch === "Upper" ? "Lower" : "Upper") }),
      t2("stClass", {
        cls: classWord(
          pick(
            ["Incisor", "Canine", "Premolar", "Molar"].filter(
              (c) => c !== t.toothClass,
            ),
          ),
        ),
      }),
      t2("stEruption", { eruption: otherText.eruption }),
      t2("stRoots", { roots: otherText.roots }),
      t2("stMirror", {
        mirror: pick(TOOTH_ORDER.filter((x) => x !== fdi && x !== mirror)),
      }),
    ]);
    const nTrue = pick([2, 3]);
    pool.push({
      id: `qcm:statements:${fdi}`,
      kind: "qcm",
      category: "Anatomy",
      prompt: t2("qStatements", { fdi, name }),
      explanation: t2("expStatements", {
        fdi,
        name,
        eruption: text.eruption,
        roots: text.roots,
      }),
      fdi,
      pairKey: t.pairKey,
      options: shuffle([
        ...trueStmts.slice(0, nTrue).map((text) => ({ text, correct: true })),
        ...falseStmts
          .slice(0, 5 - nTrue)
          .map((text) => ({ text, correct: false })),
      ]),
    });
  }
  // --- QCM: group membership ---
  const groups = [
    ...["Upper", "Lower"].map((arch) => ({
      label: t2(arch === "Upper" ? "groupUpper" : "groupLower"),
      test: (t) => t.arch === arch,
    })),
    ...["Incisor", "Canine", "Premolar", "Molar"].map((c) => ({
      label: t2(`group${c}s`),
      test: (t) => t.toothClass === c,
    })),
    ...[1, 2, 3, 4].map((q) => ({
      label: t2("groupQuadrant", { q }),
      test: (t) => t.quadrant === q,
    })),
  ];
  for (const g of groups) {
    const inside = TOOTH_ORDER.filter((fdi) => g.test(TEETH[fdi]));
    const outside = TOOTH_ORDER.filter((fdi) => !g.test(TEETH[fdi]));
    for (let variant = 0; variant < 3; variant++) {
      const nCorrect = pick([2, 3]);
      const correct = sample(inside, nCorrect);
      const wrong = sample(outside, 6 - nCorrect);
      pool.push({
        id: `qcm:group:${g.label}:${variant}:${correct.join("-")}`,
        kind: "qcm",
        category: "Identity",
        prompt: t2("qGroup", { group: g.label }),
        explanation: t2("expGroup", {
          list: correct.map((fdi) => `FDI ${fdi}`).join(", "),
          group: g.label,
        }),
        fdi: correct[0],
        pairKey: TEETH[correct[0]].pairKey,
        options: shuffle([
          ...correct.map((fdi) => ({
            text: `FDI ${fdi} — ${toothName(TEETH[fdi])}`,
            correct: true,
          })),
          ...wrong.map((fdi) => ({
            text: `FDI ${fdi} — ${toothName(TEETH[fdi])}`,
            correct: false,
          })),
        ]),
      });
    }
  }
  return pool;
}

export function selectQuestions(mode, length) {
  const pool = buildPool();
  let lastIds = new Set();
  try {
    lastIds = new Set(
      JSON.parse(localStorage.getItem("toothvision-last-quiz") || "[]"),
    );
  } catch {
    /* ignore */
  }
  const kindQuota =
    mode === "mixed"
      ? {
          identify: Math.round(length * 0.25),
          qcm: Math.round(length * 0.3),
          qcs: 0,
        }
      : { identify: 0, qcm: 0, qcs: 0, [mode]: length };
  if (mode === "mixed")
    kindQuota.qcs = length - kindQuota.identify - kindQuota.qcm;

  const chosen = [];
  const usedPairs = new Set();
  const usedFdi = new Set();
  const usedCategories = new Map();
  for (const [kind, quota] of Object.entries(kindQuota)) {
    const candidates = shuffle(pool.filter((q) => q.kind === kind));
    let taken = 0;
    while (taken < quota && candidates.length) {
      // Greedy: prefer unseen pairs/teeth, under-used categories, and
      // questions that were not in the previous run, with random tie-breaks.
      let best = null,
        bestScore = -Infinity;
      for (const q of candidates) {
        let score = Math.random() * 2;
        if (!usedPairs.has(q.pairKey)) score += 3;
        if (!usedFdi.has(q.fdi)) score += 2;
        if (!lastIds.has(q.id)) score += 2.5;
        score -= (usedCategories.get(q.category) || 0) * 0.7;
        if (score > bestScore) {
          bestScore = score;
          best = q;
        }
      }
      candidates.splice(candidates.indexOf(best), 1);
      chosen.push(best);
      usedPairs.add(best.pairKey);
      usedFdi.add(best.fdi);
      usedCategories.set(
        best.category,
        (usedCategories.get(best.category) || 0) + 1,
      );
      taken++;
    }
  }
  const questions = shuffle(chosen);
  try {
    localStorage.setItem(
      "toothvision-last-quiz",
      JSON.stringify(questions.map((q) => q.id)),
    );
  } catch {
    /* ignore */
  }
  return questions;
}

export function initQuiz(api) {
  const view = document.getElementById("quizView");
  let state = null;

  function renderStart() {
    state = null;
    view.innerHTML = `
      <div class="quiz-shell">
        <p class="eyebrow">${t2("quizEyebrow")}</p>
        <h1>${t2("quizTitle")}</h1>
        <p class="quiz-intro">${t2("quizIntro")}</p>
        <div class="quiz-options">
          <label>${t2("quizMode")}
            <select id="quizMode">
              <option value="mixed" selected>${t2("modeMixed")}</option>
              <option value="identify">${t2("modeIdentify")}</option>
              <option value="qcs">${t2("modeQcs")}</option>
              <option value="qcm">${t2("modeQcm")}</option>
            </select>
          </label>
          <label>${t2("quizLength")}
            <select id="quizLength">
              <option value="10">${t2("len10")}</option>
              <option value="20" selected>${t2("len20")}</option>
              <option value="32">${t2("len32")}</option>
            </select>
          </label>
        </div>
        <button type="button" class="btn quiz-start" id="quizStart">${t2("startQuiz")}</button>
        <p class="quiz-note">${t2("quizNote")}</p>
      </div>`;
    view.querySelector("#quizStart").addEventListener("click", () => {
      const mode = view.querySelector("#quizMode").value;
      const length = Number(view.querySelector("#quizLength").value);
      state = {
        questions: selectQuestions(mode, length),
        index: 0,
        score: 0,
        answers: [],
        selected: new Set(),
        checked: false,
      };
      renderQuestion();
    });
  }

  function categoryLabel(cat) {
    return t2(
      {
        Identification: "catIdentification",
        Identity: "catIdentity",
        Anatomy: "catAnatomy",
        "Roots & canals": "catRoots",
        Eruption: "catEruption",
        Function: "catFunction",
      }[cat] || cat,
    );
  }
  function kindLabel(q) {
    return q.kind === "identify"
      ? t2("kindIdentify")
      : q.kind === "qcm"
        ? t2("kindQcm")
        : t2("kindQcs");
  }

  function renderQuestion(feedback = null) {
    const q = state.questions[state.index];
    const pct = Math.round((state.index / state.questions.length) * 100);
    let body = "";
    if (q.kind === "identify" && !feedback) {
      body = `<p class="quiz-help">${t2("identifyHelp")}</p>
              <button type="button" class="btn quiz-start" id="quizGoArch">${t2("openArches")}</button>`;
    } else if (q.kind !== "identify") {
      body = `<div class="quiz-answers" role="group" aria-label="Answers">
        ${q.options
          .map((o, i) => {
            const cls = feedback
              ? o.correct
                ? " correct"
                : state.selected.has(i)
                  ? " wrong"
                  : ""
              : state.selected.has(i)
                ? " selected"
                : "";
            return `<button type="button" class="quiz-answer${cls}" data-i="${i}" ${feedback ? "disabled" : ""} aria-pressed="${state.selected.has(i)}">
            <span class="quiz-letter">${"ABCDEF"[i]}</span><span>${esc(o.text)}</span>
            ${feedback && o.correct ? '<span class="quiz-mark">✓</span>' : feedback && state.selected.has(i) ? '<span class="quiz-mark">✕</span>' : ""}
          </button>`;
          })
          .join("")}
      </div>
      ${feedback ? "" : `<button type="button" class="btn quiz-start" id="quizCheck" ${state.selected.size ? "" : "disabled"}>${t2("checkAnswer")}</button>`}`;
    }
    view.innerHTML = `
      <div class="quiz-shell">
        <div class="quiz-top">
          <span>${t2("question")} ${state.index + 1} / ${state.questions.length}</span>
          <span>${t2("score")} ${state.score.toFixed(state.score % 1 ? 1 : 0)}</span>
        </div>
        <div class="quiz-progress" aria-hidden="true"><span style="width:${pct}%"></span></div>
        <p class="eyebrow">${esc(kindLabel(q))} · ${esc(categoryLabel(q.category))}</p>
        <h1 class="quiz-question">${esc(q.prompt)}</h1>
        ${body}
        ${
          feedback
            ? `<div class="quiz-feedback ${feedback.points === 1 ? "good" : feedback.points > 0 ? "partial" : "bad"}" role="status">
            <strong>${feedback.title}</strong>
            <p>${esc(q.explanation)}</p>
            <div class="quiz-feedback-actions">
              <button type="button" class="btn btn-ghost" id="quizOpenTooth">${t2("openTooth", { fdi: q.fdi })}</button>
              <button type="button" class="btn" id="quizNext">${state.index + 1 === state.questions.length ? t2("seeResults") : t2("nextQuestion")}</button>
            </div>
          </div>`
            : ""
        }
        <button type="button" class="quiz-quit" id="quizQuit">${t2("quitQuiz")}</button>
      </div>`;

    view.querySelector("#quizQuit").addEventListener("click", renderStart);
    if (feedback) {
      view
        .querySelector("#quizOpenTooth")
        .addEventListener("click", () => api.showDetail(q.fdi));
      view.querySelector("#quizNext").addEventListener("click", () => {
        state.index++;
        state.selected = new Set();
        if (state.index >= state.questions.length) renderResults();
        else renderQuestion();
      });
      return;
    }
    if (q.kind === "identify") {
      view.querySelector("#quizGoArch").addEventListener("click", () => {
        api.startIdentify(q.prompt, (clickedFdi) => {
          const correct = clickedFdi === q.fdi;
          const points = correct ? 1 : 0;
          state.score += points;
          state.answers.push({ q, points, chosen: `FDI ${clickedFdi}` });
          api.showQuizView();
          renderQuestion({
            points,
            title: correct
              ? t2("correct")
              : t2("clickedWrong", { fdi: clickedFdi }),
          });
        });
      });
      return;
    }
    view.querySelectorAll(".quiz-answer").forEach((btn) =>
      btn.addEventListener("click", () => {
        const i = Number(btn.dataset.i);
        if (q.kind === "qcs") state.selected = new Set([i]);
        else
          state.selected.has(i)
            ? state.selected.delete(i)
            : state.selected.add(i);
        renderQuestion();
      }),
    );
    view.querySelector("#quizCheck").addEventListener("click", () => {
      const correctIdx = q.options
        .map((o, i) => (o.correct ? i : -1))
        .filter((i) => i >= 0);
      let points;
      if (q.kind === "qcs")
        points = q.options[[...state.selected][0]]?.correct ? 1 : 0;
      else {
        const hits = [...state.selected].filter(
          (i) => q.options[i].correct,
        ).length;
        const misses = state.selected.size - hits;
        points = Math.max(0, (hits - misses) / correctIdx.length);
      }
      state.score += points;
      state.answers.push({
        q,
        points,
        chosen: [...state.selected].map((i) => q.options[i].text).join(" · "),
      });
      renderQuestion({
        points,
        title:
          points === 1
            ? t2("correct")
            : points > 0
              ? t2("partial", { pct: Math.round(points * 100) })
              : t2("notQuite"),
      });
    });
  }

  function renderResults() {
    const total = state.questions.length;
    const pct = Math.round((state.score / total) * 100);
    const byCategory = {};
    for (const a of state.answers) {
      byCategory[a.q.category] ??= { got: 0, max: 0 };
      byCategory[a.q.category].got += a.points;
      byCategory[a.q.category].max += 1;
    }
    const wrong = state.answers.filter((a) => a.points < 1);
    view.innerHTML = `
      <div class="quiz-shell">
        <p class="eyebrow">${t2("quizComplete")}</p>
        <h1>${pct}%</h1>
        <p class="quiz-intro">${t2("scored", { score: state.score.toFixed(state.score % 1 ? 1 : 0), total })} ${pct >= 85 ? t2("excellent") : pct >= 60 ? t2("goodWork") : t2("solidStart")}</p>
        <div class="quiz-breakdown">
          ${Object.entries(byCategory)
            .map(
              ([cat, v]) =>
                `<div><span>${esc(categoryLabel(cat))}</span><strong>${v.got.toFixed(v.got % 1 ? 1 : 0)} / ${v.max}</strong></div>`,
            )
            .join("")}
        </div>
        ${
          wrong.length
            ? `<h2 class="quiz-review-title">${t2("review")}</h2>
          <div class="quiz-review">${wrong
            .map(
              (a) => `
            <article>
              <p><strong>${esc(a.q.prompt)}</strong></p>
              <p>${esc(a.q.explanation)}</p>
              <button type="button" class="btn btn-ghost" data-fdi="${a.q.fdi}">${t2("openTooth", { fdi: a.q.fdi })}</button>
            </article>`,
            )
            .join("")}</div>`
            : `<p class="quiz-intro">${t2("noMisses")}</p>`
        }
        <div class="quiz-feedback-actions">
          <button type="button" class="btn" id="quizAgain">${t2("newQuiz")}</button>
          <button type="button" class="btn btn-ghost" id="quizExplore">${t2("backExplore")}</button>
        </div>
      </div>`;
    view.querySelector("#quizAgain").addEventListener("click", renderStart);
    view
      .querySelector("#quizExplore")
      .addEventListener("click", () => api.showExplore());
    view
      .querySelectorAll("[data-fdi]")
      .forEach((btn) =>
        btn.addEventListener("click", () =>
          api.showDetail(Number(btn.dataset.fdi)),
        ),
      );
  }

  window.addEventListener("tv-lang", () => {
    if (!state) renderStart();
  });
  renderStart();
  return { reset: renderStart };
}
