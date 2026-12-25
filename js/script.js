import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { TEETH, TOOTH_ORDER } from "./tooth-data.js";
import { initQuiz } from "./quiz.js";
import { initAssistant } from "./assistant.js";
import {
  t,
  getLang,
  setLang,
  toothName,
  pairText,
  archWord,
  sideWord,
  classWord,
} from "./i18n.js";

const $ = (id) => document.getElementById(id);
const archView = $("archView"),
  detailView = $("detailView"),
  quizView = $("quizView"),
  compareView = $("compareView");
const archStage = $("archStage"),
  tooltip = $("tooltip");
const reducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)",
).matches;

const loader = new GLTFLoader();
const modelCache = new Map();

function loadModel(url, onProgress) {
  if (!modelCache.has(url)) {
    modelCache.set(
      url,
      new Promise((resolve, reject) => {
        loader.load(
          url,
          (gltf) => resolve(gltf.scene),
          (event) => {
            if (onProgress && event.total)
              onProgress(Math.round((event.loaded / event.total) * 100));
          },
          reject,
        );
      }),
    );
  }
  return modelCache.get(url);
}

function makeViewer(host, { autoRotate = false } = {}) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
  camera.position.set(0, 1.4, 11);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  host.appendChild(renderer.domElement);

  scene.add(new THREE.HemisphereLight(0xffffff, 0x1e3a5f, 1.9));
  const key = new THREE.DirectionalLight(0xffffff, 2.6);
  key.position.set(5, 7, 6);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0x38bdf8, 1.5);
  rim.position.set(-6, 3, -5);
  scene.add(rim);
  const fill = new THREE.DirectionalLight(0xbfdbfe, 0.8);
  fill.position.set(-4, -3, 6);
  scene.add(fill);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.enablePan = false;
  controls.minDistance = 4.5;
  controls.maxDistance = 20;
  controls.autoRotate = autoRotate && !reducedMotion;
  controls.autoRotateSpeed = 1.4;

  const viewer = { scene, camera, renderer, controls, host, root: null };

  const resize = () => {
    const w = host.clientWidth,
      h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  new ResizeObserver(resize).observe(host);
  resize();
  return viewer;
}

function frameObject(
  viewer,
  object,
  targetSize,
  { mirror = false, rotateY = 0 } = {},
) {
  if (viewer.root) viewer.scene.remove(viewer.root);
  const wrap = new THREE.Group();
  wrap.add(object);

  const box = new THREE.Box3().setFromObject(object);
  const center = box.getCenter(new THREE.Vector3());
  const size = box.getSize(new THREE.Vector3());
  object.position.sub(center);

  const scale = targetSize / Math.max(size.x, size.y, size.z);
  viewer.metrics = {
    w: size.x * scale,
    h: size.y * scale,
    d: size.z * scale,
    scale,
  };
  wrap.scale.set(mirror ? -scale : scale, scale, scale);
  wrap.rotation.y = rotateY;
  viewer.scene.add(wrap);
  viewer.root = wrap;

  const fitHeight =
    targetSize / 2 / Math.tan(THREE.MathUtils.degToRad(viewer.camera.fov / 2));
  const fitWidth = fitHeight / Math.max(viewer.camera.aspect, 0.45);
  const distance = Math.max(fitHeight, fitWidth) * 1.18;
  viewer.camera.position.set(0, targetSize * 0.14, distance);
  viewer.controls.target.set(0, 0, 0);
  viewer.controls.update();
  return wrap;
}

const archViewer = makeViewer($("archCanvas"));
const detailViewer = makeViewer($("detailCanvas"), { autoRotate: true });
detailViewer.controls.minDistance = 3.2;
detailViewer.controls.maxDistance = 12;

// One render loop; only the visible viewer is drawn.
function animate() {
  requestAnimationFrame(animate);
  if (!quizView.hidden) return;
  if (!compareView.hidden && compareViewers) {
    for (const viewer of compareViewers) {
      viewer.controls.update();
      viewer.renderer.render(viewer.scene, viewer.camera);
    }
    return;
  }
  const viewer = detailView.hidden ? archViewer : detailViewer;
  viewer.controls.update();
  if (!detailView.hidden) updateLabels();
  if (hoveredMesh && detailView.hidden) pulseHighlight();
  viewer.renderer.render(viewer.scene, viewer.camera);
}

// ---------- Full arch ----------
let toothMeshes = [];
let archScene = null;
let hoveredMesh = null;

async function loadArch() {
  $("archLoader").hidden = false;
  $("archError").hidden = true;
  try {
    const scene = await loadModel(
      "assets/models/dental_model_clean.glb",
      (pct) => {
        $("archProgress").textContent = pct + "%";
      },
    );
    archScene = scene;
    toothMeshes = [];

    // In this model each tooth_XX node is a group whose child is the mesh,
    // so the FDI number must be read from the parent, not the mesh itself.
    scene.traverse((node) => {
      const match = /^tooth_(\d{2})$/.exec(node.name || "");
      if (!match) return;
      const fdi = Number(match[1]);
      node.traverse((child) => {
        if (!child.isMesh) return;
        child.material = child.material.clone();
        if (child.material.emissive) {
          child.material.emissive = new THREE.Color(0x000000);
          child.material.emissiveIntensity = 1;
        }
        child.userData.fdi = fdi;
        child.userData.baseColor = child.material.color
          ? child.material.color.clone()
          : null;
        toothMeshes.push(child);
      });
    });

    frameObject(archViewer, scene, 8.4, { rotateY: Math.PI });
    $("archLoader").hidden = true;
    const initial = Number(location.hash.replace("#tooth-", ""));
    if (TEETH[initial]) showDetail(initial, false);
  } catch (error) {
    console.error(error);
    modelCache.delete("assets/models/dental_model_clean.glb");
    $("archLoader").hidden = true;
    $("archError").hidden = false;
  }
}
$("archRetry").addEventListener("click", loadArch);

function setHighlight(mesh) {
  if (hoveredMesh === mesh) return;
  if (hoveredMesh) paintTooth(hoveredMesh);
  hoveredMesh = mesh;
  archStage.classList.toggle("hovering", Boolean(mesh));
  if (!mesh) {
    tooltip.classList.remove("visible");
    return;
  }
  const tooth = TEETH[mesh.userData.fdi];
  tooltip.innerHTML = identifyHandler
    ? `${t("clickToAnswer")}<small>${t("namesHidden")}</small>`
    : `${toothName(tooth)}<small>FDI ${tooth.fdi} · ${t("clickDetails")}</small>`;
  tooltip.classList.add("visible");
}

function pulseHighlight() {
  if (!hoveredMesh?.material.emissive) return;
  const glow = 0.38 + Math.sin(performance.now() / 180) * 0.16;
  hoveredMesh.material.emissive.setRGB(0.05, glow * 0.75, glow);
}

const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let downAt = null;

function pickTooth(event) {
  const rect = archViewer.renderer.domElement.getBoundingClientRect();
  pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(pointer, archViewer.camera);
  const hit = raycaster.intersectObjects(toothMeshes, false)[0];
  return hit ? hit.object : null;
}

archViewer.renderer.domElement.addEventListener("pointermove", (event) => {
  if (event.pointerType === "touch") return;
  const mesh = pickTooth(event);
  setHighlight(mesh);
  if (mesh) {
    const rect = archStage.getBoundingClientRect();
    const x = Math.min(
      Math.max(event.clientX - rect.left, 90),
      rect.width - 90,
    );
    const y = Math.max(event.clientY - rect.top, 74);
    tooltip.style.left = x + "px";
    tooltip.style.top = y + "px";
  }
});
archViewer.renderer.domElement.addEventListener("pointerleave", () =>
  setHighlight(null),
);
archViewer.renderer.domElement.addEventListener("pointerdown", (event) => {
  downAt = { x: event.clientX, y: event.clientY, time: performance.now() };
});
archViewer.renderer.domElement.addEventListener("pointerup", (event) => {
  if (!downAt) return;
  const moved = Math.hypot(event.clientX - downAt.x, event.clientY - downAt.y);
  const quick = performance.now() - downAt.time < 600;
  downAt = null;
  if (moved > 7 || !quick) return; // it was a drag, not a click
  const mesh = pickTooth(event);
  if (!mesh) return;
  if (identifyHandler) {
    const handler = identifyHandler;
    cancelIdentify();
    handler(mesh.userData.fdi);
  } else showDetail(mesh.userData.fdi);
});

// Tooth picker (also the easiest route on touch screens)
const select = $("toothSelect");
function fillToothSelect() {
  select.innerHTML =
    `<option value="">${t("chooseTooth")}</option>` +
    TOOTH_ORDER.map(
      (fdi) =>
        `<option value="${fdi}">FDI ${fdi} — ${toothName(TEETH[fdi])}</option>`,
    ).join("");
}
fillToothSelect();
select.addEventListener("change", () => {
  if (select.value) showDetail(Number(select.value));
  select.value = "";
});

// ---------- Detail view ----------
let currentFdi = null;

function infoCardHTML(tooth) {
  const text = pairText(tooth);
  return `
    <div class="badges">
      <span class="badge">FDI ${tooth.fdi}</span>
      <span class="badge">${archWord(tooth.arch)} ${sideWord(tooth.side)}</span>
      <span class="badge">${classWord(tooth.toothClass)}</span>
      <span class="badge">${t("pair")} ${tooth.pair.join(" / ")}</span>
    </div>
    <h2>${t("fnFunction")}</h2>
    <p>${text.function}</p>
    <h2>${t("fnCrown")}</h2>
    <p>${text.crown}</p>
    <div class="fact-grid">
      <div class="fact"><span>${t("rootsCanals")}</span><strong><bdi>${text.roots}</bdi></strong></div>
      <div class="fact"><span>${t("eruption")}</span><strong><bdi>${text.eruption}</bdi></strong></div>
    </div>
    <h2>${t("keyFeatures")}</h2>
    <ul>${text.features.map((f) => `<li>${f}</li>`).join("")}</ul>
    <p class="model-note">${tooth.model ? t("mirroredNote", { a: tooth.pair[0], b: tooth.pair[1] }) : t("modelPending")}</p>`;
}

async function loadToothObject(tooth, onProgress) {
  if (tooth.model) {
    const scene = await loadModel(tooth.model, onProgress);
    const object = scene.clone(true);
    object.traverse((child) => {
      if (child.isMesh) {
        child.material = child.material.clone();
        child.material.side = THREE.DoubleSide; // safe when mirrored
      }
    });
    return object;
  }
  // No correct detailed model yet (11/21): reuse this tooth from the
  // full-arch model rather than showing a different tooth.
  if (!archScene) await loadArch();
  const source = archScene.getObjectByName(`tooth_${tooth.fdi}`);
  if (!source) throw new Error("Tooth not found in arch model");
  const object = source.clone(true);
  object.traverse((child) => {
    if (child.isMesh)
      child.material = new THREE.MeshStandardMaterial({
        color: 0xf3ead8,
        roughness: 0.35,
        metalness: 0.02,
        side: THREE.DoubleSide,
      });
  });
  return object;
}

async function loadDetailModel(tooth) {
  $("detailLoader").hidden = false;
  $("detailError").hidden = true;
  $("detailProgress").textContent = "";
  try {
    const object = await loadToothObject(tooth, (pct) => {
      $("detailProgress").textContent = pct + "%";
    });
    // Individual models are left-side teeth; mirror for the right side.
    frameObject(detailViewer, object, 3.6, {
      mirror: tooth.side === "Right",
      rotateY: -0.35,
    });
    buildLabelAnchors(tooth);
    $("detailLoader").hidden = true;
  } catch (error) {
    console.error(error);
    if (tooth.model) modelCache.delete(tooth.model);
    $("detailLoader").hidden = true;
    $("detailError").hidden = false;
  }
}

function showDetail(fdi, pushHash = true) {
  const tooth = TEETH[fdi];
  if (!tooth) return;
  currentFdi = fdi;
  setHighlight(null);
  archView.hidden = true;
  quizView.hidden = true;
  compareView.hidden = true;
  detailView.hidden = false;
  syncNav("explore");
  $("detailEyebrow").textContent =
    `FDI ${tooth.fdi} · ${archWord(tooth.arch)} ${sideWord(tooth.side)}`;
  $("detailName").textContent = toothName(tooth);
  $("infoCard").innerHTML = infoCardHTML(tooth);
  document.title = `${toothName(tooth)} (FDI ${tooth.fdi}) — ToothVision`;
  if (pushHash) history.pushState(null, "", `#tooth-${fdi}`);
  window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
  loadDetailModel(tooth);
}

function showArch(pushHash = true) {
  detailView.hidden = true;
  quizView.hidden = true;
  compareView.hidden = true;
  archView.hidden = false;
  syncNav("explore");
  currentFdi = null;
  document.title = "ToothVision — Explore human teeth in 3D";
  if (pushHash) history.pushState(null, "", location.pathname);
}

function stepTooth(direction) {
  if (!currentFdi) return;
  const index = TOOTH_ORDER.indexOf(currentFdi);
  const next =
    TOOTH_ORDER[(index + direction + TOOTH_ORDER.length) % TOOTH_ORDER.length];
  showDetail(next);
}

$("backBtn").addEventListener("click", () => showArch());
$("prevBtn").addEventListener("click", () => stepTooth(-1));
$("nextBtn").addEventListener("click", () => stepTooth(1));
$("detailRetry").addEventListener(
  "click",
  () => currentFdi && loadDetailModel(TEETH[currentFdi]),
);

const rotateBtn = $("rotateBtn");
function syncRotateBtn() {
  rotateBtn.setAttribute(
    "aria-pressed",
    String(detailViewer.controls.autoRotate),
  );
}
rotateBtn.addEventListener("click", () => {
  detailViewer.controls.autoRotate = !detailViewer.controls.autoRotate;
  syncRotateBtn();
});
detailViewer.renderer.domElement.addEventListener("pointerdown", () => {
  if (detailViewer.controls.autoRotate) {
    detailViewer.controls.autoRotate = false;
    syncRotateBtn();
  }
});
$("resetBtn").addEventListener("click", () => {
  if (detailViewer.root) detailViewer.root.rotation.y = -0.35;
  detailViewer.camera.position.set(0, 0.5, 5.6);
  detailViewer.controls.target.set(0, 0, 0);
  detailViewer.controls.update();
});
syncRotateBtn();

document.addEventListener("keydown", (event) => {
  if (detailView.hidden) return;
  if (event.key === "Escape") showArch();
  if (event.key === "ArrowLeft") stepTooth(-1);
  if (event.key === "ArrowRight") stepTooth(1);
});

window.addEventListener("popstate", () => {
  if (location.hash === "#quiz") return showQuizView(false);
  const cmp = /^#compare-(\d{2})-(\d{2})$/.exec(location.hash);
  if (cmp && TEETH[Number(cmp[1])] && TEETH[Number(cmp[2])])
    return showCompare(Number(cmp[1]), Number(cmp[2]), false);
  const fdi = Number(location.hash.replace("#tooth-", ""));
  if (TEETH[fdi]) showDetail(fdi, false);
  else showArch(false);
});

// ---------- Quiz & local assistant ----------
let identifyHandler = null;
function syncNav(active) {
  $("exploreBtn").classList.toggle("active", active === "explore");
  $("quizBtn").classList.toggle("active", active === "quiz");
  $("compareBtn").classList.toggle("active", active === "compare");
}
function showQuizView(pushHash = true) {
  cancelIdentify();
  archView.hidden = true;
  detailView.hidden = true;
  compareView.hidden = true;
  quizView.hidden = false;
  currentFdi = null;
  syncNav("quiz");
  document.title = "Quiz — ToothVision";
  if (pushHash) history.pushState(null, "", "#quiz");
  window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
}
function startIdentify(prompt, handler) {
  identifyHandler = handler;
  detailView.hidden = true;
  quizView.hidden = true;
  compareView.hidden = true;
  archView.hidden = false;
  syncNav("quiz");
  $("identifyPrompt").textContent = prompt;
  $("identifyBanner").hidden = false;
  setHighlight(null);
  window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
}
function cancelIdentify() {
  identifyHandler = null;
  $("identifyBanner").hidden = true;
  setHighlight(null);
}
$("identifyCancel").addEventListener("click", () => {
  cancelIdentify();
  showQuizView(false);
});
$("exploreBtn").addEventListener("click", () => {
  cancelIdentify();
  showArch();
});
$("quizBtn").addEventListener("click", () => showQuizView());
$("compareBtn").addEventListener("click", () => showCompare());
$("askNavBtn").addEventListener("click", () => $("askBtn").click());
initQuiz({
  showDetail,
  showExplore: () => showArch(),
  showQuizView,
  startIdentify,
});
initAssistant({ showDetail });
if (location.hash === "#quiz") showQuizView(false);

// ---------- Eruption timeline ----------
let timelineOn = false;
let timelineAge = 12;
let timelineTimer = null;

function eruptionRange(tooth) {
  const match = /(\d+)\s*[-–]\s*(\d+)/.exec(tooth.eruption);
  return match ? [Number(match[1]), Number(match[2])] : [6, 21];
}
function eruptionState(tooth, age) {
  const [start, end] = eruptionRange(tooth);
  if (age < start) return "waiting";
  if (age <= end) return "erupting";
  return "erupted";
}
function paintTooth(mesh) {
  const material = mesh.material;
  if (!material.emissive) return;
  if (!timelineOn) {
    material.emissive.setHex(0x000000);
    material.transparent = false;
    material.opacity = 1;
    if (mesh.userData.baseColor && material.color)
      material.color.copy(mesh.userData.baseColor);
    return;
  }
  const state = eruptionState(TEETH[mesh.userData.fdi], timelineAge);
  if (state === "erupting") {
    material.emissive.setRGB(0.85, 0.45, 0.03);
    material.emissiveIntensity = 1.5;
    material.transparent = false;
    material.opacity = 1;
  } else if (state === "erupted") {
    material.emissive.setRGB(0.02, 0.14, 0.24);
    material.emissiveIntensity = 1;
    material.transparent = false;
    material.opacity = 1;
  } else {
    material.emissive.setHex(0x000000);
    material.emissiveIntensity = 1;
    material.transparent = true;
    material.opacity = 0.28;
  }
}
function applyTimeline() {
  for (const mesh of toothMeshes) if (mesh !== hoveredMesh) paintTooth(mesh);
  $("timelineAge").textContent = `${timelineAge} ${t("years")}`;
  const erupting = TOOTH_ORDER.filter(
    (fdi) => eruptionState(TEETH[fdi], timelineAge) === "erupting",
  );
  const eruptedCount = TOOTH_ORDER.filter(
    (fdi) => eruptionState(TEETH[fdi], timelineAge) === "erupted",
  ).length;
  $("timelineNote").hidden = !timelineOn;
  $("timelineNote").textContent = t(
    erupting.length ? "timelineNoteErupting" : "timelineNoteNone",
    { age: timelineAge, count: eruptedCount },
  );
  $("timelineChips").innerHTML = timelineOn
    ? erupting
        .map(
          (fdi) =>
            `<button type="button" class="chip-btn" data-timeline-tooth="${fdi}">FDI ${fdi} · ${toothName(TEETH[fdi])}</button>`,
        )
        .join("")
    : "";
  for (const chip of $("timelineChips").querySelectorAll(
    "[data-timeline-tooth]",
  )) {
    chip.addEventListener("click", () =>
      showDetail(Number(chip.dataset.timelineTooth)),
    );
  }
}
function stopTimelinePlay() {
  if (timelineTimer) clearInterval(timelineTimer);
  timelineTimer = null;
  $("timelinePlay").textContent = t("play");
}
$("timelineToggle").addEventListener("click", () => {
  timelineOn = !timelineOn;
  $("timelineToggle").textContent = t(timelineOn ? "turnOff" : "turnOn");
  $("timelineToggle").setAttribute("aria-pressed", String(timelineOn));
  $("timelineControls").hidden = !timelineOn;
  if (!timelineOn) stopTimelinePlay();
  applyTimeline();
});
$("timelineRange").addEventListener("input", (event) => {
  timelineAge = Number(event.target.value);
  applyTimeline();
});
$("timelinePlay").addEventListener("click", () => {
  if (timelineTimer) return stopTimelinePlay();
  if (timelineAge >= 21) timelineAge = 6;
  $("timelinePlay").textContent = t("pause");
  timelineTimer = setInterval(() => {
    timelineAge = Math.min(21, timelineAge + 0.5);
    $("timelineRange").value = String(timelineAge);
    applyTimeline();
    if (timelineAge >= 21) stopTimelinePlay();
  }, 650);
});

// ---------- Compare two teeth ----------
let compareViewers = null;
let comparePair = [16, 36];

function fillCompareSelect(select, value) {
  select.innerHTML = TOOTH_ORDER.map(
    (fdi) =>
      `<option value="${fdi}">FDI ${fdi} — ${toothName(TEETH[fdi])}</option>`,
  ).join("");
  select.value = String(value);
}
async function loadCompareSide(index) {
  const tooth = TEETH[comparePair[index]];
  const loader = $(index === 0 ? "compareLoaderA" : "compareLoaderB");
  $(index === 0 ? "compareNameA" : "compareNameB").textContent =
    `FDI ${tooth.fdi} · ${toothName(tooth)}`;
  loader.hidden = false;
  try {
    const object = await loadToothObject(tooth);
    frameObject(compareViewers[index], object, 3.6, {
      mirror: tooth.side === "Right",
      rotateY: -0.35,
    });
  } catch (error) {
    console.error(error);
    if (tooth.model) modelCache.delete(tooth.model);
  } finally {
    loader.hidden = true;
  }
}
function compareTableHTML(a, b) {
  const ta = pairText(a),
    tb = pairText(b);
  const rows = [
    [
      t("position"),
      `${archWord(a.arch)} ${sideWord(a.side)}`,
      `${archWord(b.arch)} ${sideWord(b.side)}`,
    ],
    [t("toothClass"), classWord(a.toothClass), classWord(b.toothClass)],
    [t("mirroredPair"), a.pair.join(" / "), b.pair.join(" / ")],
    [t("fnFunction"), ta.function, tb.function],
    [t("fnCrown"), ta.crown, tb.crown],
    [t("rootsCanals"), ta.roots, tb.roots],
    [t("eruption"), ta.eruption, tb.eruption],
    [
      t("keyFeatures"),
      `<ul>${ta.features.map((f) => `<li>${f}</li>`).join("")}</ul>`,
      `<ul>${tb.features.map((f) => `<li>${f}</li>`).join("")}</ul>`,
    ],
  ];
  return `<table class="compare-table"><thead><tr><th></th><th>FDI ${a.fdi} · ${toothName(a)}</th><th>FDI ${b.fdi} · ${toothName(b)}</th></tr></thead><tbody>${rows
    .map(
      ([label, va, vb]) =>
        `<tr class="${va === vb ? "" : "diff"}"><th>${label}</th><td><bdi>${va}</bdi></td><td><bdi>${vb}</bdi></td></tr>`,
    )
    .join("")}</tbody></table>`;
}
function renderCompare() {
  fillCompareSelect($("compareSelectA"), comparePair[0]);
  fillCompareSelect($("compareSelectB"), comparePair[1]);
  $("compareTable").innerHTML = compareTableHTML(
    TEETH[comparePair[0]],
    TEETH[comparePair[1]],
  );
  loadCompareSide(0);
  loadCompareSide(1);
}
function showCompare(a = comparePair[0], b = comparePair[1], pushHash = true) {
  cancelIdentify();
  comparePair = [a, b];
  archView.hidden = true;
  detailView.hidden = true;
  quizView.hidden = true;
  compareView.hidden = false;
  currentFdi = null;
  syncNav("compare");
  document.title = `Compare FDI ${a} and FDI ${b} — ToothVision`;
  if (pushHash) history.pushState(null, "", `#compare-${a}-${b}`);
  window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
  if (!compareViewers) {
    compareViewers = [
      makeViewer($("compareCanvasA")),
      makeViewer($("compareCanvasB")),
    ];
    for (const viewer of compareViewers) {
      viewer.controls.minDistance = 3.2;
      viewer.controls.maxDistance = 12;
    }
  }
  renderCompare();
}
$("compareSelectA").addEventListener("change", (event) =>
  showCompare(Number(event.target.value), comparePair[1]),
);
$("compareSelectB").addEventListener("change", (event) =>
  showCompare(comparePair[0], Number(event.target.value)),
);
$("compareSwap").addEventListener("click", () =>
  showCompare(comparePair[1], comparePair[0]),
);
$("compareOpenA").addEventListener("click", () => showDetail(comparePair[0]));
$("compareOpenB").addEventListener("click", () => showDetail(comparePair[1]));
for (const preset of document.querySelectorAll("[data-compare]")) {
  preset.addEventListener("click", () => {
    const [a, b] = preset.dataset.compare.split(",").map(Number);
    showCompare(a, b);
  });
}

const initialCompare = /^#compare-(\d{2})-(\d{2})$/.exec(location.hash);
if (
  initialCompare &&
  TEETH[Number(initialCompare[1])] &&
  TEETH[Number(initialCompare[2])]
) {
  showCompare(Number(initialCompare[1]), Number(initialCompare[2]), false);
}

// ---------- Educational labels ----------
let labelsOn = false;
let labelAnchors = [];

function buildLabelAnchors(tooth) {
  const layer = $("labelLayer");
  layer.innerHTML = "";
  labelAnchors = [];
  $("labelInfo").hidden = true;
  if (!detailViewer.root || !detailViewer.metrics) return;
  const { w, h, d, scale } = detailViewer.metrics;
  const upper = tooth.arch === "Upper";
  const crownY = (upper ? -0.3 : 0.3) * h;
  const rootY = (upper ? 0.32 : -0.32) * h;
  const neckY = (upper ? -0.08 : 0.08) * h;
  const tipY = (upper ? -0.42 : 0.42) * h;
  const points = [
    ["lblCrown", "descCrown", 0.3 * w, crownY],
    ["lblRoot", "descRoot", -0.3 * w, rootY],
    ["lblNeck", "descNeck", 0.44 * w, neckY],
    tooth.toothClass === "Incisor"
      ? ["lblEdge", "descEdge", 0, tipY]
      : ["lblOcclusal", "descOcclusal", 0, tipY],
  ];
  if (tooth.toothClass !== "Incisor") {
    points.push([
      "lblCusp",
      "descCusp",
      -0.36 * w,
      tipY + (upper ? 0.07 : -0.07) * h,
    ]);
  }
  for (const [labelKey, descKey, x, y] of points) {
    const anchor = new THREE.Object3D();
    anchor.position.set(x / scale, y / scale, (0.32 * d) / scale);
    detailViewer.root.add(anchor);
    const el = document.createElement("button");
    el.type = "button";
    el.className = "tooth-label";
    el.innerHTML = `<i aria-hidden="true"></i>${t(labelKey)}`;
    el.addEventListener("click", () => {
      for (const item of labelAnchors)
        item.el.classList.toggle("active", item.el === el);
      const info = $("labelInfo");
      info.innerHTML = `<strong>${t(labelKey)}</strong> — ${t(descKey)}`;
      info.hidden = false;
    });
    layer.appendChild(el);
    labelAnchors.push({ el, anchor });
  }
  layer.hidden = !labelsOn;
}
const labelVector = new THREE.Vector3();
function updateLabels() {
  if (!labelsOn || !labelAnchors.length) return;
  const stage = $("detailStage");
  const width = stage.clientWidth,
    height = stage.clientHeight;
  for (const { el, anchor } of labelAnchors) {
    anchor.getWorldPosition(labelVector);
    const worldZ = labelVector.z;
    labelVector.project(detailViewer.camera);
    const x = (labelVector.x * 0.5 + 0.5) * width;
    const y = (-labelVector.y * 0.5 + 0.5) * height;
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    el.style.opacity = worldZ < -0.35 ? "0.3" : "1";
  }
}
$("labelsBtn").addEventListener("click", () => {
  labelsOn = !labelsOn;
  $("labelsBtn").setAttribute("aria-pressed", String(labelsOn));
  $("labelLayer").hidden = !labelsOn;
  if (!labelsOn) $("labelInfo").hidden = true;
  if (labelsOn && detailViewer.controls.autoRotate) {
    detailViewer.controls.autoRotate = false;
    syncRotateBtn();
  }
});

// ---------- Language ----------
for (const btn of document.querySelectorAll(".lang-btn")) {
  btn.addEventListener("click", () => setLang(btn.dataset.lang));
}
window.addEventListener("tv-lang", () => {
  fillToothSelect();
  $("timelineToggle").textContent = t(timelineOn ? "turnOff" : "turnOn");
  if (!timelineTimer) $("timelinePlay").textContent = t("play");
  applyTimeline();
  if (!detailView.hidden && currentFdi) {
    const tooth = TEETH[currentFdi];
    $("detailEyebrow").textContent =
      `FDI ${tooth.fdi} · ${archWord(tooth.arch)} ${sideWord(tooth.side)}`;
    $("detailName").textContent = toothName(tooth);
    $("infoCard").innerHTML = infoCardHTML(tooth);
  }
  if (!compareView.hidden && compareViewers) renderCompare();
  if (!detailView.hidden && currentFdi) buildLabelAnchors(TEETH[currentFdi]);
});
setLang(getLang());

animate();
loadArch();
