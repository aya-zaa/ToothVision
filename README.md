<div align="center">

# 🦷 ToothVision

**🌐 Live site: [toothvision.pages.dev](https://toothvision.pages.dev)**

**Explore the human permanent dentition in interactive 3D — in English, Français and العربية.**

Hover a tooth and it glows with its name. Click it to open its detailed 3D model,
compare any two teeth, watch the eruption timeline, test yourself with a randomized
quiz, or ask the built-in local assistant.

Created by **Aya Zaanouni** — GitHub: [@aya-zaa](https://github.com/aya-zaa)

![ToothVision — interactive dental arches](docs/screenshots/arch.jpg)

</div>

## ✨ Features

- **Interactive dental arches** — drag to rotate, scroll or pinch to zoom. Hovering
  any of the 32 permanent teeth makes it glow and shows its name with its FDI number.
- **Tooth detail pages** — click a tooth to open its detailed 3D model (rotatable,
  auto-rotate, reset view) beside an anatomy card: function, crown, roots & canals,
  typical eruption age and key features. Teeth are deep-linkable, e.g. `main.html#tooth-16`.
- **Educational labels** — toggleable annotation points (crown, root, neck/CEJ,
  incisal edge or occlusal surface, cusp) that follow the model as it rotates,
  each with a short explanation in the chosen language.
- **Compare mode** — any two teeth side by side with rotatable models, preset pairs,
  a swap button and a difference table whose differing rows are highlighted.
- **Eruption timeline** — an age slider (6–21 years) with Play: erupted teeth stay
  bright, erupting teeth glow amber, teeth still to come fade back.
- **Randomized quiz** — generated fresh on every run from all 32 teeth, so order and
  questions always change: identification on the arches (names hidden), QCS (one
  correct answer) and QCM (several correct answers, partial credit), in 10, 20 or
  32 questions, with explanations and a review of your mistakes.
- **Ask ToothVision** — a lightweight **local** knowledge assistant. It is *not*
  generative AI and uses no external service or API key: it answers only from
  ToothVision's built-in data about teeth and jaws (anatomy, roots, eruption,
  notation systems, tooth structure, the TMJ, primary teeth…), understands varied
  phrasing in English, French and Arabic — Modern Standard Arabic by default, and
  Algerian dialect when you ask in dialect — and says when information is not available.
- **Three languages** — English, Français and العربية with full RTL support,
  switchable in the header and remembered between visits. UI, tooth data and quiz included.
- **Responsive** — designed for phones, tablets and desktops, with a tooth picker
  for touch screens and keyboard navigation (Escape, arrow keys).

## 📸 Screenshots

| Tooth detail | Compare mode |
| :---: | :---: |
| ![Tooth detail page](docs/screenshots/tooth-detail.jpg) | ![Compare two teeth](docs/screenshots/compare.jpg) |

| Educational labels | Arabic (RTL) |
| :---: | :---: |
| ![Educational labels](docs/screenshots/labels.jpg) | ![Arabic interface](docs/screenshots/arabic.jpg) |

| Ask ToothVision | Randomized quiz |
| :---: | :---: |
| ![Ask ToothVision assistant](docs/screenshots/assistant.jpg) | ![Quiz](docs/screenshots/quiz.jpg) |

<div align="center">

![ToothVision on mobile](docs/screenshots/mobile.jpg)

</div>

## ▶️ Run it

Serve this folder with any static file server (for example the VS Code
**Live Server** extension) and open `index.html`. Opening the files directly
with `file://` will not work in most browsers because the 3D models are
loaded with `fetch`.

Three.js 0.160 is loaded from the jsDelivr CDN, so an internet connection is
needed for the 3D views. There is no build step and no backend.

## 🗂️ Project structure

```
ToothVision/
├── index.html          intro screen
├── main.html           the app (arches, detail, compare, quiz)
├── README.md
├── css/
│   └── style.css       responsive dark design (incl. RTL)
├── js/
│   ├── script.js       Three.js scenes, hover/click, compare, timeline, labels
│   ├── tooth-data.js   anatomy data for the 16 mirrored pairs (FDI)
│   ├── translations.js UI + tooth data in English / Français / العربية
│   ├── i18n.js         language switching (EN/FR/AR, RTL, remembered)
│   ├── quiz.js         randomized quiz (identification, QCS, QCM)
│   └── assistant.js    Ask ToothVision local knowledge assistant
├── assets/
│   └── models/         full-arch model + 16 detailed pair models (.glb)
└── docs/
    └── screenshots/    README screenshots
```

## ⚙️ How it works

- **No build, no backend** — plain HTML/CSS/JavaScript modules plus Three.js.
- In the full-arch model (`dental_model_clean.glb`) each of the 32 teeth is a
  parent node named by its FDI number (`tooth_11` … `tooth_48`) whose child is
  the mesh; the hover/click raycasting walks up to that parent, clones materials
  per tooth so only the hovered tooth glows, and distinguishes click from drag.
- One detailed model is shared by each **mirrored pair** (e.g. 16/26) and flipped
  for the opposite side, so 16 models cover all 32 teeth.
- The quiz is **generated from the tooth data** on every run — stratified
  selection covers all pairs, options are shuffled, and the previous run's
  questions are avoided.
- The assistant is **deterministic and local**: keyword/topic matching over
  ToothVision's own data in three languages, with fuzzy matching for typos and
  follow-up context. Medical or off-topic questions are refused with an
  educational disclaimer.
- Anatomy summaries were prepared from university dental-anatomy course notes
  and cross-checked against reliable sources (below). They describe typical
  forms; individual teeth vary, especially third molars.

## 🦴 Model notes

- `dental_model_clean.glb` is the full-arch model with 32 teeth named
  `tooth_11` … `tooth_48` (FDI).
- Two detailed files were misnamed and are mapped correctly in
  `js/tooth-data.js`: upper wisdom teeth (18/28) use `tooth_38_48.glb`
  (a maxillary third molar) and lower wisdom teeth (38/48) use
  `tooth_18_28.glb` (a mandibular third molar).
- `tooth_11_21.glb` is the Dundee maxillary left central incisor
  (CC BY 4.0), completing the detailed set for all 16 pairs.

## 🙏 Credits and sources

- Detailed tooth models: **University of Dundee, School of Dentistry**, via
  Sketchfab, licensed [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- Anatomy cross-checked against StatPearls/NCBI Bookshelf, the ADA eruption
  chart, ISO 3950 (FDI notation) and peer-reviewed root/canal morphology reviews.
- Built with [Three.js](https://threejs.org/) (MIT).

## ⚠️ Disclaimer

ToothVision is an educational tool. It does not diagnose or treat anything and
is not a substitute for professional dental care or supervised training.
