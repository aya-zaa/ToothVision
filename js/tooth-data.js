// ToothVision data — permanent dentition, FDI notation.
// One detailed model is shared by each mirrored pair, as planned in the project.
// Two source files were misnamed, so the mapping below is corrected:
//   upper wisdom teeth (18/28) use tooth_38_48.glb (a maxillary third molar)
//   lower wisdom teeth (38/48) use tooth_18_28.glb (a mandibular third molar)
// tooth_11_21.glb is the Dundee maxillary left central incisor
// (CC BY 4.0), replacing an earlier misnamed duplicate file.

export const PAIRS = {
  "11-21": {
    pair: [11, 21],
    arch: "Upper",
    type: "Central incisor",
    toothClass: "Incisor",
    model: "assets/models/tooth_11_21.glb",
    function: "Cutting food and supporting lip contour and speech.",
    crown:
      "The widest anterior tooth, with a broad, fairly rectangular crown. The mesial incisal angle is sharper and the distal angle more rounded.",
    roots: "1 root · usually 1 canal",
    eruption: "7–8 years",
    features: [
      "Broad cutting edge",
      "Prominent cingulum on the palatal surface",
      "Mesial surface flatter than the distal surface",
    ],
  },
  "12-22": {
    pair: [12, 22],
    arch: "Upper",
    type: "Lateral incisor",
    toothClass: "Incisor",
    model: "assets/models/tooth_12_22.glb",
    function:
      "Cutting food and guiding the bite alongside the central incisor and canine.",
    crown:
      "Smaller and more rounded than the central incisor, with a more curved distal incisal angle and a pronounced palatal fossa.",
    roots: "1 root · usually 1 canal",
    eruption: "8–9 years",
    features: [
      "Rounded distal contour",
      "Palatal pit may be present near the cingulum",
      "Can be peg-shaped or congenitally missing in some people",
    ],
  },
  "13-23": {
    pair: [13, 23],
    arch: "Upper",
    type: "Canine",
    toothClass: "Canine",
    model: "assets/models/tooth_13_23.glb",
    function: "Tearing food and guiding the jaw during side-to-side movements.",
    crown:
      "A strong pointed cusp with a prominent labial ridge. It is generally the longest tooth in the mouth.",
    roots: "1 very long root · usually 1 canal",
    eruption: "11–12 years",
    features: [
      "Single pointed cusp",
      "Longest root of the permanent teeth",
      "Important for canine guidance",
    ],
  },
  "14-24": {
    pair: [14, 24],
    arch: "Upper",
    type: "First premolar",
    toothClass: "Premolar",
    model: "assets/models/tooth_14_24.glb",
    function: "Tearing and crushing food between the canine and molars.",
    crown:
      "Two cusps, with the buccal cusp longer than the palatal cusp. A mesial developmental groove and concavity are characteristic.",
    roots: "Usually 2 roots (buccal and palatal), often 1 · usually 2 canals",
    eruption: "10–11 years",
    features: [
      "Buccal cusp longer than palatal cusp",
      "Mesial concavity",
      "Root form is more variable than the second premolar",
    ],
  },
  "15-25": {
    pair: [15, 25],
    arch: "Upper",
    type: "Second premolar",
    toothClass: "Premolar",
    model: "assets/models/tooth_15_25.glb",
    function: "Crushing and grinding food.",
    crown:
      "Two cusps of more similar height and a rounder, less angular outline than the first premolar.",
    roots: "1 root · 1 or 2 canals (both common)",
    eruption: "10–12 years",
    features: [
      "Cusps closer in height",
      "No pronounced mesial concavity",
      "More symmetrical crown",
    ],
  },
  "16-26": {
    pair: [16, 26],
    arch: "Upper",
    type: "First molar",
    toothClass: "Molar",
    model: "assets/models/tooth_16_26.glb",
    function:
      "Grinding food and maintaining the vertical dimension of the bite.",
    crown:
      "Usually the largest upper tooth, with four main cusps and an oblique ridge. A small fifth cusp of Carabelli may be present.",
    roots: "3 roots (mesiobuccal, distobuccal, palatal) · usually 3–4 canals",
    eruption: "6–7 years",
    features: [
      "Oblique ridge",
      "Cusp of Carabelli may be present",
      "A second mesiobuccal canal (MB2) is common",
    ],
  },
  "17-27": {
    pair: [17, 27],
    arch: "Upper",
    type: "Second molar",
    toothClass: "Molar",
    model: "assets/models/tooth_17_27.glb",
    function: "Grinding food.",
    crown:
      "Smaller than the first molar, usually with four cusps; a three-cusp, heart-shaped form also occurs.",
    roots: "3 roots, often closer together or partly fused · usually 3 canals",
    eruption: "12–13 years",
    features: [
      "Smaller than the first upper molar",
      "Oblique ridge less prominent",
      "Roots may be fused",
    ],
  },
  "18-28": {
    pair: [18, 28],
    arch: "Upper",
    type: "Third molar (wisdom tooth)",
    toothClass: "Molar",
    model: "assets/models/tooth_38_48.glb",
    function:
      "Grinding when present and functional; often has no essential role if the other molars are healthy.",
    crown:
      "Highly variable and usually smaller than the other upper molars, with a shorter, more rounded crown.",
    roots:
      "Variable: often 3 roots, frequently fused or conical · canals vary (often 3–4)",
    eruption: "17–21 years, sometimes later or never",
    features: [
      "Most variable upper tooth",
      "May be impacted or absent",
      "Root fusion is common",
    ],
  },
  "31-41": {
    pair: [31, 41],
    arch: "Lower",
    type: "Central incisor",
    toothClass: "Incisor",
    model: "assets/models/tooth_31_41.glb",
    function: "Cutting food.",
    crown:
      "The smallest permanent tooth, with a narrow, symmetrical crown and a straight incisal edge.",
    roots: "1 root · usually 1 canal, sometimes 2",
    eruption: "6–7 years",
    features: [
      "Smallest permanent tooth",
      "Very symmetrical crown",
      "Mesial and distal angles are both fairly sharp",
    ],
  },
  "32-42": {
    pair: [32, 42],
    arch: "Lower",
    type: "Lateral incisor",
    toothClass: "Incisor",
    model: "assets/models/tooth_32_42.glb",
    function: "Cutting food.",
    crown:
      "Slightly wider than the lower central incisor. The incisal edge often slopes toward the distal side.",
    roots: "1 root · usually 1 canal, sometimes 2",
    eruption: "7–8 years",
    features: [
      "Wider than the lower central incisor",
      "Distal incisal angle more rounded",
      "Lingual surface smooth, cingulum faint",
    ],
  },
  "33-43": {
    pair: [33, 43],
    arch: "Lower",
    type: "Canine",
    toothClass: "Canine",
    model: "assets/models/tooth_33_43.glb",
    function: "Tearing food and guiding jaw movements.",
    crown:
      "Narrower than the upper canine, with a less prominent cusp tip and labial ridge.",
    roots: "1 long root · usually 1 canal",
    eruption: "9–10 years",
    features: [
      "Long root",
      "Crown slightly displaced distally relative to the root",
      "Important corner of the dental arch",
    ],
  },
  "34-44": {
    pair: [34, 44],
    arch: "Lower",
    type: "First premolar",
    toothClass: "Premolar",
    model: "assets/models/tooth_34_44.glb",
    function: "Tearing and crushing food.",
    crown:
      "A dominant buccal cusp and a much smaller lingual cusp, giving it a canine-like appearance from the front.",
    roots: "1 root · usually 1 canal, extra canals occur",
    eruption: "10–12 years",
    features: [
      "Large buccal cusp",
      "Small lingual cusp",
      "Mesiolingual developmental groove",
    ],
  },
  "35-45": {
    pair: [35, 45],
    arch: "Lower",
    type: "Second premolar",
    toothClass: "Premolar",
    model: "assets/models/tooth_35_45.glb",
    function: "Crushing and grinding food.",
    crown:
      "A larger lingual side than the first premolar, in two-cusp (H or U groove) or three-cusp (Y groove, two lingual cusps) forms.",
    roots: "1 root · usually 1 canal",
    eruption: "11–12 years",
    features: [
      "Two- or three-cusp forms",
      "Lingual cusp(s) well developed",
      "More molar-like than the first premolar",
    ],
  },
  "36-46": {
    pair: [36, 46],
    arch: "Lower",
    type: "First molar",
    toothClass: "Molar",
    model: "assets/models/tooth_36_46.glb",
    function: "Grinding food; a key tooth for bite stability.",
    crown:
      "Usually the largest lower tooth, with five cusps: three buccal and two lingual.",
    roots: "2 roots (mesial and distal) · usually 3 canals, often 4",
    eruption: "6–7 years",
    features: [
      "Five cusps",
      "Mesial root usually has two canals",
      "Erupts behind the primary teeth without replacing one",
    ],
  },
  "37-47": {
    pair: [37, 47],
    arch: "Lower",
    type: "Second molar",
    toothClass: "Molar",
    model: "assets/models/tooth_37_47.glb",
    function: "Grinding food.",
    crown:
      "Usually four cusps of similar size arranged around a cross-shaped groove pattern, with a more symmetrical outline than the first molar.",
    roots: "2 roots, often closer or fused · usually 2–3 canals",
    eruption: "11–13 years",
    features: [
      "Four main cusps",
      "Cross-shaped occlusal groove",
      "Roots may be fused or have C-shaped canals",
    ],
  },
  "38-48": {
    pair: [38, 48],
    arch: "Lower",
    type: "Third molar (wisdom tooth)",
    toothClass: "Molar",
    model: "assets/models/tooth_18_28.glb",
    function:
      "Grinding when present and functional; often removed or monitored when impacted.",
    crown:
      "Highly variable, often resembling a smaller second molar with a shorter crown.",
    roots:
      "Variable: usually 2 roots, often fused or curved · canals vary (often 2–3)",
    eruption: "17–21 years, sometimes later or never",
    features: [
      "Most variable lower tooth",
      "May be impacted against the second molar",
      "Roots can lie close to the inferior alveolar nerve",
    ],
  },
};

const QUADRANTS = {
  1: { arch: "Upper", side: "Right" },
  2: { arch: "Upper", side: "Left" },
  3: { arch: "Lower", side: "Left" },
  4: { arch: "Lower", side: "Right" },
};

export const TEETH = {};
for (const [key, info] of Object.entries(PAIRS)) {
  for (const fdi of info.pair) {
    const quadrant = Math.floor(fdi / 10);
    const { arch, side } = QUADRANTS[quadrant];
    TEETH[fdi] = {
      ...info,
      pairKey: key,
      fdi,
      quadrant,
      arch,
      side,
      name: `${arch} ${side.toLowerCase()} ${info.type.toLowerCase()}`,
      shortName: `${arch} ${info.type.toLowerCase()}`,
    };
  }
}

// Anatomical order around the arches, used for previous/next navigation.
export const TOOTH_ORDER = [
  18, 17, 16, 15, 14, 13, 12, 11, 21, 22, 23, 24, 25, 26, 27, 28, 38, 37, 36,
  35, 34, 33, 32, 31, 41, 42, 43, 44, 45, 46, 47, 48,
];
