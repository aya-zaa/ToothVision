// ToothVision local knowledge assistant.
// Deliberately lightweight and deterministic: no external AI, API, network
// request, or generative model. Answers are assembled only from the data in
// this app (tooth-data.js, translations.js) and the educational topic texts
// below. Medical/symptom questions and non-dental questions are refused.
// Arabic answers default to Modern Standard Arabic (Fusha); Algerian dialect
// framing is used only when the question itself is written in dialect.

import { TEETH, PAIRS, TOOTH_ORDER } from "./tooth-data.js";
import { PAIR_TEXT } from "./translations.js";
import { getLang } from "./i18n.js";

let currentLang = "en";
let currentRegister = "fusha"; // "fusha" | "dz" (Algerian dialect)

// Localized view of a tooth/pair in the language of the question.
function loc(item) {
  if (currentLang === "en") return item;
  const key = item.pairKey || item.pair.join("-");
  const text = PAIR_TEXT[currentLang]?.[key];
  if (!text) return item;
  const name = item.fdi
    ? item.side === "Right"
      ? text.nameRight
      : text.nameLeft
    : item.name;
  return { ...item, ...text, name };
}

const VALID_FDI = new Set(TOOTH_ORDER);
const PAIR_LIST = Object.values(PAIRS);

const COPY = {
  en: {
    disclaimer:
      "Hello! I am the lightweight local ToothVision knowledge assistant. I am not real or generative AI: I do not use an external AI service, and I answer only from the information stored in ToothVision. If something is not in that data, I will say so instead of guessing. Ask me about any tooth, roots and canals, eruption, the jaws, tooth structure, surfaces, occlusion, notation systems, primary teeth, or wisdom teeth.",
    open: (t) => `Open FDI ${t.fdi}`,
    summary: (t) => `${t.name} (FDI ${t.fdi})`,
    pair: "Mirrored pair",
    function: "Function",
    crown: "Crown",
    roots: "Roots & canals",
    eruption: "Typical eruption",
    features: "Key features",
    compare: "Comparison",
    samePair:
      "These are mirrored counterparts, so they share the same anatomical description and detailed model (flipped for the opposite side).",
    pairAnswer: (t, other) =>
      `FDI ${t.fdi} (${t.name}) is mirrored by FDI ${other.fdi} (${other.name}). They form the pair ${t.pair.join(" / ")} and share one detailed model, flipped for the opposite side.`,
    listIntro: "Here are the matching teeth in ToothVision:",
    ageIntro: (age) =>
      `These tooth types typically erupt around age ${age} (typical ranges can vary):`,
    ageNone: (age) =>
      `No permanent tooth type in ToothVision has a typical eruption range covering age ${age}. The closest ranges are:`,
    rootCountIntro: (n) =>
      `Tooth types whose typical root count in ToothVision is ${n}:`,
    rootCountNote:
      "Wisdom teeth are not counted here because their root form is highly variable. Individual teeth can also differ from the typical form.",
    fdi: "FDI notation uses two digits. The first digit is the quadrant, from the patient's perspective: 1 = upper right, 2 = upper left, 3 = lower left, 4 = lower right. The second digit is the position from the midline: 1 central incisor, 2 lateral incisor, 3 canine, 4 first premolar, 5 second premolar, 6 first molar, 7 second molar, 8 third molar (wisdom tooth). For example, FDI 16 is the upper right first molar.",
    shared:
      "ToothVision uses one detailed model for each mirrored pair: 11/21, 12/22, 13/23, 14/24, 15/25, 16/26, 17/27, 18/28, 31/41, 32/42, 33/43, 34/44, 35/45, 36/46, 37/47 and 38/48. The model is flipped for the opposite side.",
    wisdom:
      "Wisdom teeth are the third molars: FDI 18 and 28 in the upper arch, and 38 and 48 in the lower arch. They are the most variable permanent teeth. They typically erupt at 17–21 years, sometimes later or never; they may be impacted or absent, and their roots are often fused or curved with a variable number of canals.",
    medical:
      "I cannot diagnose symptoms or recommend treatment. I am only an educational ToothVision assistant using the anatomy data in this app, not a substitute for a dentist. If you have pain, swelling, bleeding, fever, trauma, or a broken tooth, please contact a dental professional. I can still explain the anatomy of a named tooth or FDI number.",
    outOfScope:
      "That information is not available in ToothVision, so I cannot answer it. I only use the dental data stored in this app. Try asking about a tooth by FDI number or name, roots/canals, eruption, the jaws, tooth structure (enamel, dentin, pulp), surfaces, occlusion, notation systems, primary teeth, or wisdom teeth.",
    ambiguousType:
      "I found more than one matching tooth type. Add upper/lower and right/left, or give an FDI number, and I can be precise. The matches are:",
    noContext:
      "Which tooth do you mean? Give me an FDI number (for example 16) or a name such as “upper right first molar”, then I can answer from ToothVision data.",
    unknownTooth:
      "I could not identify that tooth in ToothVision. Use a valid permanent-tooth FDI number (11–18, 21–28, 31–38 or 41–48) or a name with arch and side, such as “lower left canine”.",
    universal: (u, fdi, name) =>
      `Universal tooth #${u} is FDI ${fdi} — ${name}.`,
  },
  fr: {
    disclaimer:
      "Bonjour ! Je suis l'assistant local léger de connaissances de ToothVision. Je ne suis pas une vraie IA générative : je n'utilise aucun service d'IA externe et je réponds uniquement à partir des informations enregistrées dans ToothVision. Si une information n'y figure pas, je le dirai au lieu de deviner. Posez-moi une question sur une dent, ses racines et canaux, son éruption, les mâchoires, la structure de la dent, ses faces, l'occlusion, les systèmes de notation, les dents temporaires ou les dents de sagesse.",
    open: (t) => `Ouvrir FDI ${t.fdi}`,
    summary: (t) => `${t.name} (FDI ${t.fdi})`,
    pair: "Dent symétrique",
    function: "Fonction",
    crown: "Couronne",
    roots: "Racines et canaux",
    eruption: "Éruption typique",
    features: "Caractéristiques principales",
    compare: "Comparaison",
    samePair:
      "Ce sont des dents symétriques : elles partagent la même description anatomique et le même modèle détaillé, retourné pour le côté opposé.",
    pairAnswer: (t, other) =>
      `La FDI ${t.fdi} (${t.name}) a pour symétrique la FDI ${other.fdi} (${other.name}). Elles forment la paire ${t.pair.join(" / ")} et partagent un seul modèle détaillé, retourné pour le côté opposé.`,
    listIntro: "Voici les dents correspondantes dans ToothVision :",
    ageIntro: (age) =>
      `Ces types de dents font généralement leur éruption vers ${age} ans (les âges typiques peuvent varier) :`,
    ageNone: (age) =>
      `Aucun type de dent permanente de ToothVision n'a une éruption typique couvrant ${age} ans. Les intervalles les plus proches sont :`,
    rootCountIntro: (n) =>
      `Types de dents dont le nombre typique de racines dans ToothVision est ${n} :`,
    rootCountNote:
      "Les dents de sagesse ne sont pas comptées ici, car leur forme radiculaire est très variable. Une dent individuelle peut aussi différer de la forme typique.",
    fdi: "La notation FDI utilise deux chiffres. Le premier indique le quadrant, du point de vue du patient : 1 = supérieur droit, 2 = supérieur gauche, 3 = inférieur gauche, 4 = inférieur droit. Le second indique la position depuis la ligne médiane : 1 incisive centrale, 2 incisive latérale, 3 canine, 4 première prémolaire, 5 deuxième prémolaire, 6 première molaire, 7 deuxième molaire, 8 troisième molaire (dent de sagesse). Par exemple, FDI 16 est la première molaire supérieure droite.",
    shared:
      "ToothVision utilise un seul modèle détaillé pour chaque paire symétrique : 11/21, 12/22, 13/23, 14/24, 15/25, 16/26, 17/27, 18/28, 31/41, 32/42, 33/43, 34/44, 35/45, 36/46, 37/47 et 38/48. Le modèle est retourné pour le côté opposé.",
    wisdom:
      "Les dents de sagesse sont les troisièmes molaires : FDI 18 et 28 en haut, 38 et 48 en bas. Ce sont les dents permanentes les plus variables. Elles font typiquement leur éruption entre 17 et 21 ans, parfois plus tard ou jamais ; elles peuvent être incluses ou absentes, et leurs racines sont souvent fusionnées ou courbées, avec un nombre variable de canaux.",
    medical:
      "Je ne peux ni diagnostiquer des symptômes ni recommander un traitement. Je suis seulement un assistant éducatif ToothVision utilisant les données anatomiques de cette application, pas un remplacement d'un dentiste. En cas de douleur, gonflement, saignement, fièvre, traumatisme ou dent cassée, contactez un professionnel dentaire. Je peux toujours expliquer l'anatomie d'une dent nommée ou d'un numéro FDI.",
    outOfScope:
      "Cette information n'est pas disponible dans ToothVision, donc je ne peux pas y répondre. J'utilise uniquement les données dentaires enregistrées dans cette application. Essayez une question sur une dent par numéro FDI ou par nom, ses racines/canaux, son éruption, les mâchoires, la structure de la dent (émail, dentine, pulpe), ses faces, l'occlusion, les systèmes de notation, les dents temporaires ou les dents de sagesse.",
    ambiguousType:
      "J'ai trouvé plusieurs types de dents correspondants. Ajoutez supérieur/inférieur et droit/gauche, ou donnez un numéro FDI, pour une réponse précise. Les correspondances sont :",
    noContext:
      "De quelle dent parlez-vous ? Donnez-moi un numéro FDI (par exemple 16) ou un nom comme « première molaire supérieure droite », et je répondrai à partir des données de ToothVision.",
    unknownTooth:
      "Je n'ai pas pu identifier cette dent dans ToothVision. Utilisez un numéro FDI valide de dent permanente (11–18, 21–28, 31–38 ou 41–48) ou un nom avec arcade et côté, comme « canine inférieure gauche ».",
    universal: (u, fdi, name) =>
      `La dent universelle n°${u} correspond à la FDI ${fdi} — ${name}.`,
  },
  // Modern Standard Arabic (Fusha) — the default Arabic register.
  ar: {
    disclaimer:
      "مرحبًا! أنا مساعد المعرفة المحلي الخفيف الخاص بـToothVision. لست ذكاءً اصطناعيًا حقيقيًا ولا توليديًا: لا أستعمل أي خدمة ذكاء اصطناعي خارجية، وأجيب فقط من المعلومات المسجلة في ToothVision. إذا لم تكن المعلومة موجودة في البيانات، سأقول ذلك صراحة بدل التخمين. اسألني عن أي سن، أو الجذور والقنوات، أو البزوغ، أو الفكين، أو بنية السن، أو سطوحها، أو الإطباق، أو أنظمة الترقيم، أو الأسنان اللبنية، أو أضراس العقل.",
    open: (t) => `افتح FDI ${t.fdi}`,
    summary: (t) => `${t.name} (FDI ${t.fdi})`,
    pair: "السن المتناظرة",
    function: "الوظيفة",
    crown: "التاج",
    roots: "الجذور والقنوات",
    eruption: "عمر البزوغ المعتاد",
    features: "الخصائص الأساسية",
    compare: "المقارنة",
    samePair:
      "هاتان سنان متناظرتان، لذا لهما الوصف التشريحي نفسه والمجسم المفصل نفسه، ويُعكس للجهة الأخرى.",
    pairAnswer: (t, other) =>
      `السن FDI ${t.fdi} (${t.name}) تناظرها السن FDI ${other.fdi} (${other.name}). تشكلان الزوج ${t.pair.join(" / ")} وتتشاركان مجسمًا مفصلًا واحدًا يُعكس للجهة الأخرى.`,
    listIntro: "هذه هي الأسنان المطابقة في ToothVision:",
    ageIntro: (age) =>
      `هذه الأنواع تبزغ عادة في حدود عمر ${age} سنوات (قد تختلف الأعمار المعتادة):`,
    ageNone: (age) =>
      `لا يوجد نوع سن دائمة في ToothVision يغطي مجال بزوغه المعتاد عمر ${age} سنوات. أقرب المجالات هي:`,
    rootCountIntro: (n) =>
      `أنواع الأسنان التي عدد جذورها المعتاد في ToothVision هو ${n}:`,
    rootCountNote:
      "لم أُدخل أضراس العقل هنا لأن شكل جذورها شديد التغير. وقد تختلف السن عند شخص معين عن الشكل المعتاد.",
    fdi: "يستعمل ترقيم FDI رقمين. الرقم الأول هو الربع من جهة المريض: 1 = علوي أيمن، 2 = علوي أيسر، 3 = سفلي أيسر، 4 = سفلي أيمن. والرقم الثاني هو الموضع انطلاقًا من خط الوسط: 1 قاطعة مركزية، 2 قاطعة جانبية، 3 ناب، 4 ضاحكة أولى، 5 ضاحكة ثانية، 6 ضرس أول، 7 ضرس ثانٍ، 8 ضرس ثالث (ضرس العقل). مثال: FDI 16 هو الضرس الأول العلوي الأيمن.",
    shared:
      "يستعمل ToothVision مجسمًا مفصلًا واحدًا لكل زوج متناظر: 11/21، 12/22، 13/23، 14/24، 15/25، 16/26، 17/27، 18/28، 31/41، 32/42، 33/43، 34/44، 35/45، 36/46، 37/47 و38/48. ويُعكس المجسم للجهة الأخرى.",
    wisdom:
      "أضراس العقل هي الأضراس الثالثة: FDI 18 و28 في الفك العلوي، و38 و48 في الفك السفلي. وهي أكثر الأسنان الدائمة تغيرًا. تبزغ عادة بين 17 و21 سنة، وأحيانًا بعد ذلك أو لا تبزغ أصلًا؛ وقد تكون مطمورة أو غائبة، وغالبًا ما تكون جذورها ملتحمة أو منحنية وعدد قنواتها متغيرًا.",
    medical:
      "لا أستطيع تشخيص الأعراض ولا التوصية بعلاج. أنا مجرد مساعد تعليمي في ToothVision يستعمل بيانات التشريح الموجودة في التطبيق، ولست بديلًا عن طبيب الأسنان. إذا كان لديك ألم أو انتفاخ أو نزيف أو حمى أو صدمة أو سن مكسورة، فاتصل بطبيب أسنان. ويمكنني مع ذلك شرح تشريح سن بالاسم أو برقم FDI.",
    outOfScope:
      "هذه المعلومة غير متوفرة في ToothVision، لذا لا أستطيع الإجابة عنها. أستعمل فقط بيانات الأسنان المسجلة في التطبيق. جرّب أن تسأل عن سن برقم FDI أو بالاسم، أو جذورها وقنواتها، أو بزوغها، أو الفكين، أو بنية السن (المينا والعاج واللب)، أو سطوحها، أو الإطباق، أو أنظمة الترقيم، أو الأسنان اللبنية، أو أضراس العقل.",
    ambiguousType:
      "وجدت أكثر من نوع سن مطابق. أضف علوي/سفلي ويمين/يسار، أو أعطني رقم FDI، لتكون الإجابة دقيقة. المطابقات هي:",
    noContext:
      "عن أي سن تتحدث؟ أعطني رقم FDI (مثلًا 16) أو اسمًا مثل «الضرس الأول العلوي الأيمن»، وسأجيبك من بيانات ToothVision.",
    unknownTooth:
      "لم أستطع التعرف على هذه السن في ToothVision. استعمل رقم FDI صحيحًا لسن دائمة (11–18، 21–28، 31–38 أو 41–48) أو اسمًا مع الفك والجهة، مثل «الناب السفلي الأيسر».",
    universal: (u, fdi, name) =>
      `السن رقم ${u} في الترقيم العالمي تقابل FDI ${fdi} — ${name}.`,
  },
};

// Algerian dialect framing, used ONLY when the question is in dialect.
const COPY_DZ = {
  disclaimer:
    "سلام! أنا مساعد المعرفة المحلي الخفيف تاع ToothVision. أنا ماشي ذكاء اصطناعي حقيقي ولا توليدي: ما نستعمل حتى خدمة خارجية، ونجاوب غير من المعلومات المسجلة في ToothVision. إذا المعلومة ما كانتش موجودة نقولها صراحة وما نخممش. سقسيني على أي سن، الجذور والقنوات، البزوغ، الفكين، بنية السن، الإطباق، ولا أضراس العقل.",
  pair: "السن المقابلة",
  samePair:
    "هذو أسنان متقابلة/متناظرة، لذا عندهم نفس الوصف التشريحي ونفس المجسم المفصل، وينعكس للجهة الأخرى.",
  pairAnswer: (t, other) =>
    `السن FDI ${t.fdi} (${t.name}) تقابلها FDI ${other.fdi} (${other.name}). يشكلو الزوج ${t.pair.join(" / ")} ويتشاركو مجسمًا مفصلًا واحدًا ينعكس للجهة الأخرى.`,
  listIntro: "هذي هي الأسنان المطابقة في ToothVision:",
  ageIntro: (age) =>
    `هذي الأنواع عادة تبزغ حوالي عمر ${age} سنوات (الأعمار المعتادة تقدر تختلف):`,
  ageNone: (age) =>
    `ما كاش نوع سن دائمة في ToothVision عمر بزوغه المعتاد يغطي ${age} سنوات. أقرب المجالات هي:`,
  rootCountIntro: (n) =>
    `أنواع الأسنان اللي عدد جذورها المعتاد في ToothVision هو ${n}:`,
  rootCountNote:
    "ما حسبتش أضراس العقل هنا لأن شكل جذورها متغير بزاف. والسن عند شخص معين تقدر تختلف على الشكل المعتاد.",
  fdi: "ترقيم FDI يستعمل رقمين. الرقم الأول هو الربع من جهة المريض: 1 = علوي أيمن، 2 = علوي أيسر، 3 = سفلي أيسر، 4 = سفلي أيمن. الرقم الثاني هو الموضع من خط الوسط: 1 قاطعة مركزية، 2 قاطعة جانبية، 3 ناب، 4 ضاحكة أولى، 5 ضاحكة ثانية، 6 ضرس أول، 7 ضرس ثانٍ، 8 ضرس ثالث (ضرس العقل). مثال: FDI 16 هو الضرس الأول العلوي الأيمن.",
  shared:
    "ToothVision يستعمل مجسمًا مفصلًا واحدًا لكل زوج متناظر: 11/21، 12/22، 13/23، 14/24، 15/25، 16/26، 17/27، 18/28، 31/41، 32/42، 33/43، 34/44، 35/45، 36/46، 37/47 و38/48. المجسم ينعكس للجهة الأخرى.",
  wisdom:
    "أضراس العقل هي الأضراس الثالثة: FDI 18 و28 في الفك العلوي، و38 و48 في الفك السفلي. هي أكثر الأسنان الدائمة تغيرًا. عادة تبزغ بين 17 و21 سنة، وأحيانًا بعد ذلك ولا ما تبزغش أصلًا؛ تقدر تكون مطمورة ولا غائبة، وجذورها غالبًا ملتحمة ولا منحنية وعدد قنواتها متغير.",
  medical:
    "ما نقدرش نشخص الأعراض ولا ننصح بعلاج. أنا غير مساعد تعليمي في ToothVision نستعمل بيانات التشريح الموجودة في التطبيق، وماشي بديل على طبيب الأسنان. إذا عندك ألم، انتفاخ، نزيف، حمى، صدمة، ولا سن مكسورة، اتصل بطبيب أسنان. نقدر مع ذلك نشرح تشريح سن بالاسم ولا برقم FDI.",
  outOfScope:
    "هذي المعلومة ما هيش متوفرة في ToothVision، لذا ما نقدرش نجاوب عليها. نستعمل غير بيانات الأسنان المسجلة في التطبيق. جرّب تسقسي على سن برقم FDI ولا بالاسم، جذورها وقنواتها، عمر بزوغها، الفكين، بنية السن، الإطباق، ولا أضراس العقل.",
  ambiguousType:
    "لقيت أكثر من نوع سن مطابق. زيد علوي/سفلي ويمين/يسار، ولا أعطيني رقم FDI، باش تكون الإجابة دقيقة. المطابقات هي:",
  noContext:
    "على أي سن راك تهدر؟ أعطيني رقم FDI (مثلًا 16) ولا اسم كيما «الضرس الأول العلوي الأيمن»، ونجاوبك من بيانات ToothVision.",
  unknownTooth:
    "ما قدرتش نتعرف على هذي السن في ToothVision. استعمل رقم FDI صحيح لسن دائمة (11–18، 21–28، 31–38 ولا 41–48) ولا اسم مع الفك والجهة، كيما «الناب السفلي الأيسر».",
  universal: (u, fdi, name) =>
    `السن رقم ${u} في الترقيم العالمي تقابل FDI ${fdi} — ${name}.`,
};

function activeCopy() {
  if (currentLang === "ar" && currentRegister === "dz")
    return { ...COPY.ar, ...COPY_DZ };
  return COPY[currentLang];
}

const SUGGESTIONS = {
  en: [
    "How many roots does FDI 16 have?",
    "Compare FDI 14 and FDI 15",
    "What is the difference between the maxilla and the mandible?",
    "What are the layers of a tooth?",
  ],
  fr: [
    "Combien de racines a la FDI 16 ?",
    "Compare la FDI 14 et la FDI 15",
    "Quelle est la différence entre le maxillaire et la mandibule ?",
    "Quelles sont les couches d'une dent ?",
  ],
  ar: [
    "كم جذرًا للضرس 16؟",
    "قارن بين FDI 14 وFDI 15",
    "ما الفرق بين الفك العلوي والفك السفلي؟",
    "ما طبقات السن؟",
  ],
};

// ---- General educational topics (jaws & teeth anatomy) ----
// keys are matched against the normalized question in any language, with
// fuzzy token matching for typos. Longer phrases score higher.
const TOPICS = [
  {
    id: "jaws",
    keys: [
      "maxilla",
      "mandible",
      "upper jaw",
      "lower jaw",
      "jaw bone",
      "jawbone",
      "jaws",
      "difference between the jaws",
      "maxillaire",
      "mandibule",
      "machoire",
      "machoires",
      "الفك العلوي",
      "الفك السفلي",
      "الفكين",
      "الفك",
      "عظم الفك",
      "الفرق بين الفكين",
    ],
    text: {
      en: "The upper jaw is the maxilla: a fixed bone of the skull that holds the upper teeth (FDI quadrants 1 and 2) and forms part of the nose, orbits and hard palate. The lower jaw is the mandible: the only movable bone of the skull, holding the lower teeth (quadrants 3 and 4). It moves at the temporomandibular joints (TMJ) for opening, closing and chewing. The tooth-bearing part of each jaw is called the alveolar process.",
      fr: "La mâchoire supérieure est le maxillaire : un os fixe du crâne qui porte les dents supérieures (quadrants FDI 1 et 2) et participe au nez, aux orbites et au palais dur. La mâchoire inférieure est la mandibule : le seul os mobile du crâne, qui porte les dents inférieures (quadrants 3 et 4). Elle bouge au niveau des articulations temporo-mandibulaires (ATM) pour l'ouverture, la fermeture et la mastication. La partie qui porte les dents s'appelle le procès alvéolaire.",
      ar: "الفك العلوي هو عظم الفك العلوي (الماكسيلا): عظم ثابت في الجمجمة يحمل الأسنان العلوية (الربعان 1 و2 في ترقيم FDI) ويشارك في تكوين الأنف والحجاجين والحنك الصلب. أما الفك السفلي فهو عظم الفك السفلي (المانديبولا): العظم المتحرك الوحيد في الجمجمة، يحمل الأسنان السفلية (الربعان 3 و4)، ويتحرك عند المفصلين الصدغيين الفكيين لفتح الفم وإغلاقه والمضغ. والجزء الحامل للأسنان في كل فك يسمى الناتئ السنخي.",
    },
  },
  {
    id: "tmj",
    keys: [
      "tmj",
      "temporomandibular",
      "jaw joint",
      "jaw articulation",
      "atm",
      "articulation temporo",
      "articulation de la machoire",
      "المفصل الصدغي",
      "مفصل الفك",
      "المفصل الفكي",
      "مفصل",
      "المفصل",
    ],
    text: {
      en: "The temporomandibular joint (TMJ) connects the mandible (lower jaw) to the temporal bone of the skull, just in front of each ear. There are two joints, left and right, working together. Each has a small cartilage disc between the condyle of the mandible and the skull. The TMJ allows opening/closing (hinge) and sliding movements for chewing and speaking.",
      fr: "L'articulation temporo-mandibulaire (ATM) relie la mandibule à l'os temporal du crâne, juste devant chaque oreille. Il y en a deux, gauche et droite, qui travaillent ensemble. Chacune possède un petit disque cartilagineux entre le condyle de la mandibule et le crâne. L'ATM permet l'ouverture/fermeture (charnière) et les glissements pour mastiquer et parler.",
      ar: "المفصل الصدغي الفكي يربط الفك السفلي بالعظم الصدغي في الجمجمة، أمام كل أذن مباشرة. وهما مفصلان، أيسر وأيمن، يعملان معًا. في كل مفصل قرص غضروفي صغير بين لقمة الفك السفلي والجمجمة. ويسمح هذا المفصل بفتح الفم وإغلاقه (حركة مفصلية) وبحركات انزلاقية للمضغ والكلام.",
    },
  },
  {
    id: "primary",
    keys: [
      "primary teeth",
      "deciduous",
      "baby teeth",
      "milk teeth",
      "primary dentition",
      "dents temporaires",
      "dents de lait",
      "denture temporaire",
      "الاسنان اللبنيه",
      "الاسنان المؤقته",
      "اسنان الحليب",
      "الاسنان الاولي",
    ],
    text: {
      en: "Primary (deciduous / baby) teeth are 20 in total: 10 upper and 10 lower — per quadrant 2 incisors, 1 canine and 2 molars (no premolars). They erupt roughly between 6 months and 2.5–3 years, starting usually with the lower central incisors. They are shed (fall out) roughly between 6 and 12 years as the permanent teeth replace them. In FDI, primary quadrants are numbered 5, 6, 7 and 8.",
      fr: "Les dents temporaires (de lait) sont au nombre de 20 : 10 en haut et 10 en bas — par quadrant, 2 incisives, 1 canine et 2 molaires (pas de prémolaires). Elles font leur éruption environ entre 6 mois et 2,5–3 ans, en commençant le plus souvent par les incisives centrales inférieures. Elles tombent environ entre 6 et 12 ans, remplacées par les dents permanentes. En FDI, les quadrants temporaires sont numérotés 5, 6, 7 et 8.",
      ar: "الأسنان اللبنية (المؤقتة) عددها 20: 10 علوية و10 سفلية، وفي كل ربع قاطعتان وناب وضرسان (لا توجد ضواحك). تبزغ تقريبًا بين عمر 6 أشهر و2.5–3 سنوات، وتبدأ عادة بالقاطعتين المركزيتين السفليتين. وتسقط تقريبًا بين 6 و12 سنة لتحل محلها الأسنان الدائمة. وفي ترقيم FDI تُرقم أرباع الأسنان اللبنية 5 و6 و7 و8.",
    },
  },
  {
    id: "permanent",
    keys: [
      "permanent teeth",
      "permanent dentition",
      "how many teeth",
      "number of teeth",
      "adult teeth",
      "32 teeth",
      "dents permanentes",
      "denture permanente",
      "combien de dents",
      "الاسنان الدائمه",
      "كم عدد الاسنان الدائمه",
      "32 سن",
      "عدد الاسنان الدائمه",
    ],
    text: {
      en: "The permanent dentition has 32 teeth: 16 upper and 16 lower. Per quadrant there are 8 teeth: 2 incisors (cutting), 1 canine (tearing/guidance), 2 premolars (crushing) and 3 molars (grinding). Without the four wisdom teeth, many adults have 28. ToothVision shows all 32 permanent teeth.",
      fr: "La denture permanente compte 32 dents : 16 en haut et 16 en bas. Par quadrant, il y a 8 dents : 2 incisives (couper), 1 canine (déchirer/guider), 2 prémolaires (écraser) et 3 molaires (broyer). Sans les quatre dents de sagesse, beaucoup d'adultes en ont 28. ToothVision montre les 32 dents permanentes.",
      ar: "الأسنان الدائمة عددها 32: 16 علوية و16 سفلية. وفي كل ربع 8 أسنان: قاطعتان (للقطع)، وناب (للتمزيق والتوجيه)، وضاحكتان (للسحق)، وثلاثة أضراس (للطحن). وبدون أضراس العقل الأربعة يكون لدى كثير من البالغين 28 سنًا. ويعرض ToothVision الأسنان الدائمة الـ32 كلها.",
    },
  },
  {
    id: "structure",
    keys: [
      "tooth structure",
      "structure of a tooth",
      "layers of a tooth",
      "parts of a tooth",
      "anatomy of a tooth",
      "structure de la dent",
      "couches de la dent",
      "parties de la dent",
      "بنيه السن",
      "طبقات السن",
      "اجزاء السن",
      "تشريح السن",
      "مكونات السن",
    ],
    text: {
      en: "A tooth has a crown (visible part above the gum), a neck at the gumline (cementoenamel junction, CEJ) and one or more roots anchored in bone. From outside in: enamel covers the crown, cementum covers the root, dentin forms the main body under both, and the pulp (nerves and blood vessels) sits in the pulp chamber and root canals. The tooth is held in its socket by the periodontal ligament, surrounded by alveolar bone and gum (gingiva).",
      fr: "Une dent comprend une couronne (partie visible au-dessus de la gencive), un collet au niveau de la gencive (jonction émail-cément) et une ou plusieurs racines ancrées dans l'os. De l'extérieur vers l'intérieur : l'émail recouvre la couronne, le cément recouvre la racine, la dentine forme le corps principal sous les deux, et la pulpe (nerfs et vaisseaux) occupe la chambre pulpaire et les canaux radiculaires. La dent est maintenue dans son alvéole par le ligament parodontal, entourée par l'os alvéolaire et la gencive.",
      ar: "تتكون السن من التاج (الجزء الظاهر فوق اللثة)، والعنق عند خط اللثة (الملتقى المينائي الملاطي)، وجذر أو أكثر مثبت في العظم. ومن الخارج إلى الداخل: المينا يغطي التاج، والملاط يغطي الجذر، والعاج يشكل الجسم الرئيسي تحتهما، واللب (الأعصاب والأوعية الدموية) يوجد في حجرة اللب وقنوات الجذر. وتثبت السن في سنخها بواسطة الرباط حول السني، ويحيط بها العظم السنخي واللثة.",
    },
  },
  {
    id: "enamel",
    keys: ["enamel", "email dentaire", "المينا", "مينا الاسنان", "ميناء"],
    text: {
      en: "Enamel is the hard outer layer covering the crown. It is the hardest substance in the human body, mostly mineral (hydroxyapatite), with no living cells, so it cannot regrow once lost. It protects the softer dentin underneath during biting and chewing.",
      fr: "L'émail est la couche externe dure qui recouvre la couronne. C'est la substance la plus dure du corps humain, surtout minérale (hydroxyapatite), sans cellules vivantes : il ne peut donc pas repousser une fois perdu. Il protège la dentine plus tendre située dessous pendant la mastication.",
      ar: "المينا هو الطبقة الخارجية الصلبة التي تغطي التاج. وهو أصلب مادة في جسم الإنسان، ومعظمه معدني (هيدروكسي أباتيت)، وليس فيه خلايا حية، لذا لا يمكن أن يتجدد بعد فقدانه. ويحمي العاج الألين الموجود تحته أثناء العض والمضغ.",
    },
  },
  {
    id: "dentin",
    keys: ["dentin", "dentine", "dentine dentaire", "العاج", "عاج السن"],
    text: {
      en: "Dentin is the yellowish layer under the enamel and cementum; it forms most of the tooth's body. It is softer than enamel and contains microscopic tubules leading toward the pulp, which is why exposed dentin can be sensitive.",
      fr: "La dentine est la couche jaunâtre sous l'émail et le cément ; elle forme la majeure partie du corps de la dent. Plus tendre que l'émail, elle contient des tubules microscopiques dirigés vers la pulpe, ce qui explique la sensibilité possible de la dentine exposée.",
      ar: "العاج هو الطبقة المصفرة الموجودة تحت المينا والملاط، ويشكل معظم جسم السن. وهو ألين من المينا ويحتوي على أنابيب مجهرية تتجه نحو اللب، ولهذا قد يكون العاج المكشوف حساسًا.",
    },
  },
  {
    id: "pulp",
    keys: [
      "pulp",
      "pulpe",
      "pulp chamber",
      "chambre pulpaire",
      "اللب",
      "لب السن",
      "حجره اللب",
      "العصب داخل السن",
    ],
    text: {
      en: "The pulp is the living soft tissue inside the tooth: nerves, blood vessels and connective tissue. It fills the pulp chamber in the crown and continues into the root canals, exiting at the root tip (apex). It nourishes the tooth during development and gives sensation.",
      fr: "La pulpe est le tissu mou vivant à l'intérieur de la dent : nerfs, vaisseaux sanguins et tissu conjonctif. Elle remplit la chambre pulpaire dans la couronne et se prolonge dans les canaux radiculaires jusqu'à l'apex (pointe de la racine). Elle nourrit la dent pendant son développement et lui donne sa sensibilité.",
      ar: "اللب هو النسيج الرخو الحي داخل السن: أعصاب وأوعية دموية ونسيج ضام. يملأ حجرة اللب في التاج ويمتد إلى قنوات الجذر حتى قمة الجذر. وهو يغذي السن أثناء نموها ويمنحها الإحساس.",
    },
  },
  {
    id: "cementum",
    keys: ["cementum", "cement dentaire", "cément", "الملاط", "ملاط السن"],
    text: {
      en: "Cementum is the thin, bone-like layer covering the root. The fibers of the periodontal ligament attach into it, anchoring the tooth in its socket. It meets the enamel at the neck of the tooth (cementoenamel junction, CEJ).",
      fr: "Le cément est la fine couche semblable à l'os qui recouvre la racine. Les fibres du ligament parodontal s'y insèrent et ancrent la dent dans son alvéole. Il rencontre l'émail au collet de la dent (jonction émail-cément).",
      ar: "الملاط هو الطبقة الرقيقة الشبيهة بالعظم التي تغطي الجذر. وتنغرس فيه ألياف الرباط حول السني فتثبت السن في سنخها. ويلتقي بالمينا عند عنق السن (الملتقى المينائي الملاطي).",
    },
  },
  {
    id: "pdl",
    keys: [
      "periodontal ligament",
      "pdl",
      "ligament parodontal",
      "desmodonte",
      "الرباط حول السني",
      "الرباط اللثوي",
      "الرباط السني",
    ],
    text: {
      en: "The periodontal ligament (PDL) is the fibrous tissue between the root cementum and the alveolar bone. It suspends the tooth in its socket like a hammock, absorbs chewing forces, and contains nerves that sense pressure and position.",
      fr: "Le ligament parodontal (desmodonte) est le tissu fibreux entre le cément de la racine et l'os alvéolaire. Il suspend la dent dans son alvéole comme un hamac, absorbe les forces de mastication et contient des nerfs qui perçoivent la pression et la position.",
      ar: "الرباط حول السني هو النسيج الليفي الموجود بين ملاط الجذر والعظم السنخي. وهو يعلّق السن في سنخها كالأرجوحة، ويمتص قوى المضغ، ويحتوي على أعصاب تحس بالضغط والموضع.",
    },
  },
  {
    id: "alveolar-bone",
    keys: [
      "alveolar bone",
      "alveolar process",
      "socket",
      "os alveolaire",
      "alveole",
      "العظم السنخي",
      "الناتئ السنخي",
      "سنخ السن",
      "السنخ",
    ],
    text: {
      en: "The alveolar bone is the part of the jaw that surrounds and supports the tooth roots; each root sits in a socket called an alveolus. The tooth-bearing ridge is the alveolar process. This bone forms with the teeth and can resorb (shrink) if a tooth is lost.",
      fr: "L'os alvéolaire est la partie de la mâchoire qui entoure et soutient les racines ; chaque racine loge dans une cavité appelée alvéole. La crête qui porte les dents est le procès alvéolaire. Cet os se forme avec les dents et peut se résorber si une dent est perdue.",
      ar: "العظم السنخي هو جزء الفك الذي يحيط بجذور الأسنان ويدعمها، ويجلس كل جذر في تجويف يسمى السنخ. والحافة الحاملة للأسنان هي الناتئ السنخي. ويتشكل هذا العظم مع الأسنان وقد يمتص (ينكمش) إذا فُقدت السن.",
    },
  },
  {
    id: "gingiva",
    keys: [
      "gingiva",
      "gum",
      "gums",
      "gencive",
      "gencives",
      "اللثه",
      "لثه الاسنان",
    ],
    text: {
      en: "The gingiva (gum) is the pink soft tissue covering the alveolar bone and surrounding the neck of each tooth. Healthy gingiva fits snugly around the tooth, forming a shallow groove called the gingival sulcus between gum and tooth surface.",
      fr: "La gencive est le tissu mou rose qui recouvre l'os alvéolaire et entoure le collet de chaque dent. Une gencive saine s'ajuste étroitement à la dent, formant un sillon peu profond appelé sulcus gingival entre la gencive et la surface dentaire.",
      ar: "اللثة هي النسيج الرخو الوردي الذي يغطي العظم السنخي ويحيط بعنق كل سن. واللثة السليمة تنطبق بإحكام حول السن، مكوّنة أخدودًا ضحلًا يسمى الميزاب اللثوي بين اللثة وسطح السن.",
    },
  },
  {
    id: "surfaces",
    keys: [
      "tooth surfaces",
      "surfaces of a tooth",
      "mesial",
      "distal",
      "buccal",
      "labial",
      "lingual",
      "palatal",
      "faces de la dent",
      "faces dentaires",
      "سطوح السن",
      "اسطح السن",
      "الانسي",
      "الوحشي",
      "الدهليزي",
      "اللساني",
      "الحنكي",
    ],
    text: {
      en: "Tooth surfaces are named by direction: mesial = toward the midline, distal = away from the midline, buccal = toward the cheek (posterior teeth), labial = toward the lip (front teeth), lingual = toward the tongue (lower teeth), palatal = toward the palate (upper teeth), occlusal = chewing surface of premolars/molars, incisal = cutting edge of incisors/canines. Buccal + labial together are called vestibular/facial.",
      fr: "Les faces dentaires sont nommées selon leur direction : mésiale = vers la ligne médiane, distale = à l'opposé, vestibulaire = vers la joue (dents postérieures) ou la lèvre (dents antérieures, face labiale), linguale = vers la langue (dents inférieures), palatine = vers le palais (dents supérieures), occlusale = surface de mastication des prémolaires/molaires, incisive = bord coupant des incisives/canines.",
      ar: "تسمى سطوح السن بحسب اتجاهها: الإنسي نحو خط الوسط، والوحشي بعيدًا عنه، والدهليزي نحو الخد في الأسنان الخلفية، والشفوي نحو الشفة في الأسنان الأمامية، واللساني نحو اللسان في الأسنان السفلية، والحنكي نحو الحنك في الأسنان العلوية، والإطباقي سطح المضغ في الضواحك والأضراس، والقاطع حافة القطع في القواطع والأنياب.",
    },
  },
  {
    id: "occlusion",
    keys: [
      "occlusion",
      "bite",
      "how teeth meet",
      "occlusion dentaire",
      "articulation dentaire",
      "الاطباق",
      "العضه",
      "كيف تلتقي الاسنان",
      "الانطباق",
    ],
    text: {
      en: "Occlusion is how the upper and lower teeth meet when the jaws close. In a typical bite the upper front teeth slightly overlap the lower ones, and each tooth contacts two opposing teeth (except the lower central incisors and upper third molars). Canines guide side movements (canine guidance), and molars bear the main chewing forces.",
      fr: "L'occlusion est la manière dont les dents supérieures et inférieures se rencontrent quand les mâchoires se ferment. Dans une occlusion typique, les dents antérieures supérieures recouvrent légèrement les inférieures, et chaque dent contacte deux dents opposées (sauf les incisives centrales inférieures et les troisièmes molaires supérieures). Les canines guident les mouvements latéraux et les molaires supportent les principales forces de mastication.",
      ar: "الإطباق هو كيفية التقاء الأسنان العلوية والسفلية عند إغلاق الفكين. وفي الإطباق المعتاد تغطي الأسنان الأمامية العلوية السفلية قليلًا، وتلامس كل سن سنتين مقابلتين (باستثناء القاطعتين المركزيتين السفليتين والضرسين الثالثين العلويين). وتوجه الأنياب الحركات الجانبية، بينما تتحمل الأضراس قوى المضغ الرئيسية.",
    },
  },
  {
    id: "notation-systems",
    keys: [
      "universal notation",
      "universal system",
      "universal numbering",
      "palmer",
      "notation systems",
      "numbering systems",
      "systeme universel",
      "notation universelle",
      "systemes de notation",
      "انظمه الترقيم",
      "الترقيم العالمي",
      "ترقيم بالمر",
      "نظام بالمر",
    ],
    text: {
      en: "Three notation systems are common. FDI (used in ToothVision): two digits, quadrant + position, e.g. 16 = upper right first molar. Universal (mainly USA): teeth numbered 1–32 starting at the upper right third molar, across the top to the upper left, then lower left to lower right; e.g. #8 = FDI 11, #30 = FDI 46. Palmer: a quadrant symbol (┘└┐┌) with a number 1–8 for permanent teeth (letters A–E for primary).",
      fr: "Trois systèmes de notation sont courants. FDI (utilisé dans ToothVision) : deux chiffres, quadrant + position, ex. 16 = première molaire supérieure droite. Universel (surtout aux USA) : dents numérotées de 1 à 32 en commençant par la troisième molaire supérieure droite, puis le haut jusqu'à gauche, puis le bas de gauche à droite ; ex. n°8 = FDI 11, n°30 = FDI 46. Palmer : un symbole de quadrant (┘└┐┌) avec un chiffre de 1 à 8 pour les dents permanentes (lettres A–E pour les temporaires).",
      ar: "توجد ثلاثة أنظمة ترقيم شائعة. ترقيم FDI (المستعمل في ToothVision): رقمان، الربع ثم الموضع، مثل 16 = الضرس الأول العلوي الأيمن. والترقيم العالمي (في الولايات المتحدة أساسًا): تُرقم الأسنان من 1 إلى 32 بدءًا بالضرس الثالث العلوي الأيمن، ثم عبر الفك العلوي إلى اليسار، ثم السفلي من اليسار إلى اليمين؛ مثل الرقم 8 = FDI 11، والرقم 30 = FDI 46. وترقيم بالمر: رمز للربع (┘└┐┌) مع رقم من 1 إلى 8 للأسنان الدائمة (وحروف A–E للبنية).",
    },
  },
  {
    id: "eruption-sequence",
    keys: [
      "eruption sequence of permanent",
      "eruption sequence",
      "eruption order",
      "order of eruption",
      "sequence of eruption",
      "ordre d eruption",
      "sequence d eruption",
      "chronologie d eruption",
      "تسلسل بزوغ الاسنان",
      "تسلسل البزوغ",
      "ترتيب بزوغ الاسنان",
      "ترتيب البزوغ",
      "ترتيب ظهور الاسنان",
    ],
    text: {
      en: "Typical permanent eruption order: first molars and lower central incisors around 6–7 years, then lateral incisors (7–9), canines and premolars (9–12), second molars (11–13), and finally third molars/wisdom teeth (17–21). Exact timing varies between children; lower teeth often erupt slightly before their upper counterparts.",
      fr: "Ordre typique d'éruption permanente : premières molaires et incisives centrales inférieures vers 6–7 ans, puis incisives latérales (7–9), canines et prémolaires (9–12), deuxièmes molaires (11–13), et enfin troisièmes molaires/dents de sagesse (17–21). Le moment exact varie selon les enfants ; les dents inférieures font souvent leur éruption un peu avant leurs homologues supérieures.",
      ar: "ترتيب بزوغ الأسنان الدائمة المعتاد: الأضراس الأولى والقاطعتان المركزيتان السفليتان في حدود 6–7 سنوات، ثم القواطع الجانبية (7–9)، فالأنياب والضواحك (9–12)، فالأضراس الثانية (11–13)، وأخيرًا الأضراس الثالثة/أضراس العقل (17–21). ويختلف التوقيت الدقيق بين الأطفال، وغالبًا تبزغ الأسنان السفلية قبل نظيراتها العلوية بقليل.",
    },
  },
  {
    id: "root-vs-canal",
    keys: [
      "root vs canal",
      "root and canal difference",
      "difference between root and canal",
      "roots and canals difference",
      "racine et canal",
      "difference racine canal",
      "الفرق بين الجذر والقناه",
      "الجذر والقناه",
    ],
    text: {
      en: "A root is the part of the tooth anchored in bone, covered by cementum. A canal is the hollow channel inside a root containing pulp tissue. They are not the same count: one root can contain two canals (for example the mesial root of a lower first molar), and roots can fuse while canals stay separate.",
      fr: "Une racine est la partie de la dent ancrée dans l'os, recouverte de cément. Un canal est le conduit creux à l'intérieur d'une racine, contenant la pulpe. Leur nombre n'est pas toujours égal : une racine peut contenir deux canaux (par exemple la racine mésiale d'une première molaire inférieure), et des racines peuvent fusionner alors que les canaux restent séparés.",
      ar: "الجذر هو جزء السن المثبت في العظم والمغطى بالملاط. أما القناة فهي المجرى الأجوف داخل الجذر الذي يحتوي على نسيج اللب. وعدداهما ليسا متساويين دائمًا: فقد يحتوي جذر واحد على قناتين (مثل الجذر الإنسي للضرس الأول السفلي)، وقد تلتحم الجذور بينما تبقى القنوات منفصلة.",
    },
  },
  {
    id: "terms",
    keys: [
      "cusp",
      "cusps",
      "groove",
      "cingulum",
      "fossa",
      "ridge",
      "cuspide",
      "sillon",
      "fossette",
      "crete",
      "الحدبه",
      "الحدبات",
      "الاخدود",
      "الحزام",
      "الوهده",
      "الحافه المائله",
    ],
    text: {
      en: "Useful crown terms: a cusp is a pointed/rounded elevation on the chewing surface; a groove is a narrow valley between cusps; a fossa is a shallow depression; a ridge is a linear elevation (for example the oblique ridge of the upper first molar); the cingulum is the rounded bulge on the palatal/lingual neck of front teeth, most prominent on the upper lateral incisor and canine.",
      fr: "Termes utiles de la couronne : une cuspide est une élévation pointue ou arrondie de la surface de mastication ; un sillon est une vallée étroite entre les cuspides ; une fossette est une dépression peu profonde ; une crête est une élévation linéaire (par exemple la crête oblique de la première molaire supérieure) ; le cingulum est le renflement arrondi sur le collet palatin/lingual des dents antérieures, surtout marqué sur l'incisive latérale et la canine supérieures.",
      ar: "مصطلحات مفيدة عن التاج: الحدبة نتوء مدبب أو مستدير على سطح المضغ، والأخدود وادٍ ضيق بين الحدبات، والوهدة انخفاض ضحل، والحافة نتوء خطي (مثل الحافة المائلة للضرس الأول العلوي)، والحزام (السينغولوم) هو الانتفاخ المستدير على العنق الحنكي/اللساني للأسنان الأمامية، وهو أوضح في القاطعة الجانبية والناب العلويين.",
    },
  },
  {
    id: "nerve",
    keys: [
      "inferior alveolar nerve",
      "alveolar nerve",
      "nerve of lower molars",
      "nerf alveolaire",
      "nerf dentaire inferieur",
      "العصب السنخي",
      "العصب السنخي السفلي",
      "عصب الاضراس السفليه",
    ],
    text: {
      en: "The inferior alveolar nerve runs inside the mandible in the mandibular canal, below the roots of the lower molars and premolars, supplying them and continuing as the mental nerve to the lower lip and chin. Because lower molar roots can lie close to this canal, its position matters anatomically. Upper teeth are supplied by the superior alveolar nerves from the maxillary nerve.",
      fr: "Le nerf alvéolaire inférieur chemine dans la mandibule, dans le canal mandibulaire, sous les racines des molaires et prémolaires inférieures, qu'il innerve, puis se continue en nerf mentonnier vers la lèvre inférieure et le menton. Les racines des molaires inférieures pouvant être proches de ce canal, sa position est anatomiquement importante. Les dents supérieures sont innervées par les nerfs alvéolaires supérieurs, branches du nerf maxillaire.",
      ar: "يسير العصب السنخي السفلي داخل الفك السفلي في القناة الفكية السفلية، تحت جذور الأضراس والضواحك السفلية، فيغذيها عصبيًا، ثم يستمر بوصفه العصب الذقني إلى الشفة السفلية والذقن. ولأن جذور الأضراس السفلية قد تكون قريبة من هذه القناة، فإن موضعه مهم تشريحيًا. أما الأسنان العلوية فتغذيها الأعصاب السنخية العلوية المتفرعة من العصب الفكي العلوي.",
    },
  },
  {
    id: "wisdom-why",
    keys: [
      "why wisdom",
      "impacted",
      "impaction",
      "wisdom teeth vary",
      "pourquoi les dents de sagesse",
      "dent incluse",
      "inclusion dentaire",
      "لماذا اضراس العقل",
      "انطمار",
      "الضرس المطمور",
      "اضراس العقل مطموره",
    ],
    text: {
      en: "Wisdom teeth (third molars) are the last to form and erupt, when jaw growth is nearly complete, so there may not be enough space at the back of the arch. That is why they vary so much: they can erupt normally, stay impacted (blocked by bone or the neighbouring tooth, often tilted), or be congenitally absent. Their crown shape, root fusion/curvature and canal number are also the most variable of all teeth.",
      fr: "Les dents de sagesse (troisièmes molaires) sont les dernières à se former et à faire leur éruption, quand la croissance des mâchoires est presque terminée : il peut donc manquer de place au fond de l'arcade. C'est pourquoi elles varient autant : éruption normale, inclusion (bloquée par l'os ou la dent voisine, souvent inclinée), ou absence congénitale. La forme de leur couronne, la fusion/courbure de leurs racines et le nombre de leurs canaux sont aussi les plus variables de toutes les dents.",
      ar: "أضراس العقل (الأضراس الثالثة) هي آخر الأسنان تشكلًا وبزوغًا، حين يكون نمو الفكين قد اكتمل تقريبًا، فقد لا توجد مساحة كافية في مؤخرة القوس السنية. ولهذا تتغير كثيرًا: فقد تبزغ طبيعيًا، أو تبقى مطمورة (محجوبة بالعظم أو بالسن المجاورة، وغالبًا مائلة)، أو تكون غائبة خلقيًا. كما أن شكل تاجها والتحام جذورها وانحنائها وعدد قنواتها هي الأكثر تغيرًا بين جميع الأسنان.",
    },
  },
  {
    id: "arch",
    keys: [
      "dental arch",
      "dental arches",
      "arcade dentaire",
      "arcades dentaires",
      "القوس السنيه",
      "القوسان السنيتان",
      "قوس الاسنان",
    ],
    text: {
      en: "The teeth of each jaw form a curved row called a dental arch: the upper (maxillary) arch and the lower (mandibular) arch. The upper arch is usually slightly wider, so upper teeth overlap the lower ones on the cheek side. Each arch is divided by the midline into right and left quadrants.",
      fr: "Les dents de chaque mâchoire forment une rangée courbe appelée arcade dentaire : l'arcade supérieure (maxillaire) et l'arcade inférieure (mandibulaire). L'arcade supérieure est généralement un peu plus large, donc les dents supérieures recouvrent les inférieures du côté de la joue. Chaque arcade est divisée par la ligne médiane en quadrants droit et gauche.",
      ar: "تشكل أسنان كل فك صفًا منحنيًا يسمى القوس السنية: القوس العلوية (الفكية العلوية) والقوس السفلية (الفكية السفلية). والقوس العلوية عادة أوسع قليلًا، لذا تغطي الأسنان العلوية السفلية من جهة الخد. ويقسم خط الوسط كل قوس إلى ربع أيمن وربع أيسر.",
    },
  },
  {
    id: "neck",
    keys: [
      "neck of the tooth",
      "cementoenamel",
      "cej",
      "collet de la dent",
      "jonction email cement",
      "عنق السن",
      "الملتقي المينائي الملاطي",
    ],
    text: {
      en: "The neck of the tooth is the narrow zone at the gumline where the crown meets the root. There, enamel ends and cementum begins along the cementoenamel junction (CEJ), which curves toward the root tip on the front/back surfaces and toward the crown on the sides.",
      fr: "Le collet de la dent est la zone étroite au niveau de la gencive où la couronne rencontre la racine. L'émail s'y termine et le cément commence, le long de la jonction émail-cément, qui se courbe vers l'apex sur les faces avant/arrière et vers la couronne sur les côtés.",
      ar: "عنق السن هو المنطقة الضيقة عند خط اللثة حيث يلتقي التاج بالجذر. وهناك ينتهي المينا ويبدأ الملاط على طول الملتقى المينائي الملاطي، الذي ينحني نحو قمة الجذر على السطحين الأمامي والخلفي ونحو التاج على الجانبين.",
    },
  },
  {
    id: "classes-function",
    keys: [
      "types of teeth",
      "classes of teeth",
      "incisors canines premolars molars",
      "types de dents",
      "classes de dents",
      "انواع الاسنان",
      "اصناف الاسنان",
      "وظائف الاسنان",
    ],
    text: {
      en: "Permanent teeth fall into four classes. Incisors (8) have a cutting edge for biting. Canines (4) are pointed, for tearing and guiding jaw movements. Premolars (8) have two cusps for crushing. Molars (12, including wisdom teeth) have broad chewing surfaces for grinding. Front teeth also support the lips and help speech.",
      fr: "Les dents permanentes se répartissent en quatre classes. Les incisives (8) ont un bord coupant pour mordre. Les canines (4) sont pointues, pour déchirer et guider les mouvements de la mâchoire. Les prémolaires (8) ont deux cuspides pour écraser. Les molaires (12, dents de sagesse comprises) ont de larges surfaces pour broyer. Les dents antérieures soutiennent aussi les lèvres et aident la parole.",
      ar: "تنقسم الأسنان الدائمة إلى أربعة أصناف. القواطع (8) لها حافة قاطعة للعض. والأنياب (4) مدببة للتمزيق وتوجيه حركات الفك. والضواحك (8) لها حدبتان للسحق. والأضراس (12، بما فيها أضراس العقل) لها سطوح مضغ عريضة للطحن. كما تدعم الأسنان الأمامية الشفتين وتساعد على النطق.",
    },
  },
];

function convertDigits(text) {
  return String(text || "")
    .replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d))
    .replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d));
}

function normalize(text) {
  return (
    convertDigits(text)
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[\u064b-\u065f\u0670\u0640]/g, "")
      .replace(/[إأآ]/g, "ا")
      .replace(/ى/g, "ي")
      .replace(/ة/g, "ه")
      .replace(/ؤ/g, "و")
      .replace(/ئ/g, "ي")
      // Fold easily-confused Arabic letters so common typos still match.
      .replace(/ذ/g, "د")
      .replace(/ظ/g, "ض")
      .replace(/ث/g, "ت")
      .replace(/[’'؟،؛]/g, " ")
      .replace(/[^a-z0-9\u0600-\u06ff]+/g, " ")
      .replace(/\s+/g, " ")
      .trim()
  );
}

const DIALECT_MARKERS = [
  "وش",
  "كيفاش",
  "علاه",
  "علاش",
  "بزاف",
  "ضك",
  "دوك",
  "هذي",
  "هاذي",
  "هادا",
  "هذا الشي",
  "سقسي",
  "سقسيني",
  "تاع",
  "تاعها",
  "تاعو",
  "وين",
  "شحال",
  "راني",
  "نحب",
  "نحوس",
  "كيما",
  "برك",
  "ماشي",
  "مشي",
  "ما كاش",
  "ماكاش",
  "عندي سؤال",
  "قولي",
  "فهمني",
  "بشحال",
  "يطلع",
  "تطلع",
  "خدمتها",
  "خدمتو",
  "زوجو",
  "ديالها",
  "ديالو",
  "اللي",
];

function detectRegister(normalized) {
  const padded = ` ${normalized} `;
  return DIALECT_MARKERS.some(
    (m) =>
      padded.includes(` ${normalize(m)} `) ||
      normalized.startsWith(`${normalize(m)} `),
  )
    ? "dz"
    : "fusha";
}

function detectLanguage(raw, normalized) {
  if (/[\u0600-\u06ff]/.test(raw)) return "ar";
  if (
    /\b(quel|quelle|quels|quelles|combien|pourquoi|comment|quand|dent|dents|racine|racines|canaux|fonction|couronne|superieur|superieure|inferieur|inferieure|gauche|droite|droit|premolaire|molaire|incisive|sagesse|comparer|liste|fait eruption|les dents|des dents|machoire|gencive|email|pulpe|quoi|atm|c est)\b/.test(
      normalized,
    )
  ) {
    return "fr";
  }
  return "en";
}

// Small Levenshtein for typo tolerance on single keywords.
function editDistance(a, b) {
  if (Math.abs(a.length - b.length) > 2) return 99;
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [
    i,
    ...Array(b.length).fill(0),
  ]);
  for (let j = 0; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
    }
  }
  return dp[a.length][b.length];
}

function tokenFuzzyMatch(normalized, word) {
  if (word.length < 6) return false;
  const limit = word.length >= 9 ? 2 : 1;
  return normalized
    .split(" ")
    .some((token) => token.length >= 5 && editDistance(token, word) <= limit);
}

// Exact phrase match, plus fuzzy match for single-word patterns (typos).
function has(normalized, patterns) {
  return patterns.some((pattern) => {
    if (pattern instanceof RegExp) return pattern.test(normalized);
    const p = normalize(pattern);
    if (!p) return false;
    const padded = ` ${normalized} `;
    if (
      padded.includes(` ${p} `) ||
      padded.includes(` و${p} `) ||
      padded.includes(` ال${p} `) ||
      padded.includes(` وال${p} `)
    )
      return true;
    if (
      !p.includes(" ") &&
      p.length >= 5 &&
      normalized.split(" ").some((tok) => tok.startsWith(p))
    )
      return true;
    return !p.includes(" ") && tokenFuzzyMatch(normalized, p);
  });
}

function findFdiNumbers(normalized) {
  const found = [];
  for (const match of normalized.matchAll(
    /\b(1[1-8]|2[1-8]|3[1-8]|4[1-8])\b/g,
  )) {
    const fdi = Number(match[1]);
    if (VALID_FDI.has(fdi) && !found.includes(fdi)) found.push(fdi);
  }
  // Spelled-out numbers: "tooth sixteen", "dent seize", "السن ستة عشر" (simple forms).
  const words = {
    eleven: 11,
    twelve: 12,
    thirteen: 13,
    fourteen: 14,
    fifteen: 15,
    sixteen: 16,
    seventeen: 17,
    eighteen: 18,
    "twenty one": 21,
    "twenty two": 22,
    "twenty three": 23,
    "twenty four": 24,
    "twenty five": 25,
    "twenty six": 26,
    "twenty seven": 27,
    "twenty eight": 28,
    "thirty one": 31,
    "thirty two": 32,
    "thirty three": 33,
    "thirty four": 34,
    "thirty five": 35,
    "thirty six": 36,
    "thirty seven": 37,
    "thirty eight": 38,
    "forty one": 41,
    "forty two": 42,
    "forty three": 43,
    "forty four": 44,
    "forty five": 45,
    "forty six": 46,
    "forty seven": 47,
    "forty eight": 48,
  };
  for (const [word, fdi] of Object.entries(words)) {
    if (normalized.includes(word) && !found.includes(fdi)) found.push(fdi);
  }
  return found;
}

function universalToFdi(u) {
  if (u >= 1 && u <= 8) return 19 - u; // 1->18 ... 8->11
  if (u >= 9 && u <= 16) return u + 12; // 9->21 ... 16->28
  if (u >= 17 && u <= 24) return 55 - u; // 17->38 ... 24->31
  if (u >= 25 && u <= 32) return u + 16; // 25->41 ... 32->48
  return null;
}

function detectArch(n) {
  if (
    has(n, [
      "upper",
      "maxillary",
      "top",
      "superieur",
      "superieure",
      "maxillaire",
      "du haut",
      "علوي",
      "العلوي",
      "فوقاني",
      "الفوقاني",
      "فوق",
      "العليا",
    ])
  )
    return "Upper";
  if (
    has(n, [
      "lower",
      "mandibular",
      "bottom",
      "inferieur",
      "inferieure",
      "mandibulaire",
      "du bas",
      "سفلي",
      "السفلي",
      "تحتاني",
      "التحتاني",
      "تحت",
      "السفلي",
    ])
  )
    return "Lower";
  return null;
}

function detectSide(n) {
  if (
    has(n, [
      "right",
      "droit",
      "droite",
      "يمين",
      "اليمني",
      "الايمن",
      "ايمن",
      "اليمنى",
    ])
  )
    return "Right";
  if (
    has(n, [
      "left",
      "gauche",
      "يسار",
      "اليسري",
      "الايسر",
      "ايسر",
      "شمال",
      "اليسرى",
    ])
  )
    return "Left";
  return null;
}

function detectOrdinal(n) {
  if (
    has(n, [
      "first",
      "1st",
      "premier",
      "premiere",
      "1ere",
      "اول",
      "الاول",
      "اولي",
      "الاولي",
    ])
  )
    return 1;
  if (
    has(n, [
      "second",
      "2nd",
      "deuxieme",
      "2eme",
      "ثاني",
      "الثاني",
      "ثانيه",
      "الثانيه",
    ])
  )
    return 2;
  if (
    has(n, [
      "third",
      "3rd",
      "troisieme",
      "3eme",
      "ثالث",
      "الثالث",
      "ثالثه",
      "الثالثه",
    ])
  )
    return 3;
  return null;
}

function detectType(n) {
  const rules = [
    [
      "Central incisor",
      [
        "central incisor",
        "incisive centrale",
        "قاطعه مركزيه",
        "القاطعه المركزيه",
        "ثنيه",
        "الثنيه",
        "central",
      ],
    ],
    [
      "Lateral incisor",
      [
        "lateral incisor",
        "incisive laterale",
        "قاطعه جانبيه",
        "القاطعه الجانبيه",
        "رباعيه",
        "الرباعيه",
        "lateral",
      ],
    ],
    ["Canine", ["canine", "cuspid", "eye tooth", "ناب", "الناب", "انياب"]],
    [
      "First premolar",
      [
        "first premolar",
        "first bicuspid",
        "premiere premolaire",
        "1ere premolaire",
        "ضاحك اول",
        "الضاحك الاول",
        "ضاحكه اولي",
        "الضاحكه الاولي",
      ],
    ],
    [
      "Second premolar",
      [
        "second premolar",
        "second bicuspid",
        "deuxieme premolaire",
        "2eme premolaire",
        "ضاحك ثاني",
        "الضاحك الثاني",
        "ضاحكه ثانيه",
        "الضاحكه الثانيه",
      ],
    ],
    [
      "Third molar (wisdom tooth)",
      [
        "third molar",
        "wisdom tooth",
        "wisdom teeth",
        "wisdom",
        "troisieme molaire",
        "3eme molaire",
        "dent de sagesse",
        "dents de sagesse",
        "ضرس العقل",
        "اضراس العقل",
        "ضرس ثالث",
        "الضرس الثالث",
      ],
    ],
    [
      "First molar",
      [
        "first molar",
        "premiere molaire",
        "1ere molaire",
        "ضرس اول",
        "الضرس الاول",
        "رحي اولي",
        "الرحي الاولي",
      ],
    ],
    [
      "Second molar",
      [
        "second molar",
        "deuxieme molaire",
        "2eme molaire",
        "ضرس ثاني",
        "الضرس الثاني",
        "رحي ثانيه",
        "الرحي الثانيه",
      ],
    ],
  ];
  for (const [type, patterns] of rules) {
    if (has(n, patterns)) return type;
  }
  // Composition fallback: ordinal + class in any order ("molar, first, upper").
  const ordinal = detectOrdinal(n);
  const cls = detectClass(n);
  if (ordinal && cls === "Premolar")
    return ordinal === 1 ? "First premolar" : "Second premolar";
  if (ordinal && cls === "Molar")
    return ["First molar", "Second molar", "Third molar (wisdom tooth)"][
      ordinal - 1
    ];
  if (cls === "Canine") return "Canine";
  return null;
}

function detectClass(n) {
  if (
    has(n, [
      "incisors",
      "incisor",
      "incisive",
      "incisives",
      "قواطع",
      "القواطع",
      "قاطعه",
      "القاطعه",
    ])
  )
    return "Incisor";
  if (has(n, ["canines", "canine", "انياب", "الانياب", "ناب", "الناب"]))
    return "Canine";
  if (
    has(n, [
      "premolars",
      "premolar",
      "bicuspid",
      "bicuspids",
      "premolaire",
      "premolaires",
      "ضواحك",
      "الضواحك",
      "ضاحك",
      "الضاحك",
      "ضاحكه",
      "الضاحكه",
    ])
  )
    return "Premolar";
  if (
    has(n, [
      "molars",
      "molar",
      "molaire",
      "molaires",
      "اضراس",
      "الاضراس",
      "ضرس",
      "الضرس",
      "رحي",
      "الرحي",
    ])
  )
    return "Molar";
  return null;
}

function resolveNamedTeeth(n) {
  const type = detectType(n);
  if (!type) return [];
  const arch = detectArch(n);
  const side = detectSide(n);
  return TOOTH_ORDER.map((fdi) => TEETH[fdi]).filter(
    (tooth) =>
      tooth.type === type &&
      (!arch || tooth.arch === arch) &&
      (!side || tooth.side === side),
  );
}

function toothLine(tooth) {
  return `FDI ${tooth.fdi} — ${loc(tooth).name}`;
}

function pairLine(pair) {
  const text = loc(pair);
  return currentLang === "en"
    ? `${pair.pair.join(" / ")} — ${pair.arch} ${pair.type.toLowerCase()}`
    : `${pair.pair.join(" / ")} — ${text.type}`;
}

function summaryText(tooth, copy) {
  const other = tooth.pair.find((fdi) => fdi !== tooth.fdi);
  tooth = loc(tooth);
  return [
    copy.summary(tooth),
    `${copy.pair}: FDI ${other}`,
    `${copy.function}: ${tooth.function}`,
    `${copy.crown}: ${tooth.crown}`,
    `${copy.roots}: ${tooth.roots}`,
    `${copy.eruption}: ${tooth.eruption}`,
    `${copy.features}: ${tooth.features.join("; ")}.`,
  ].join("\n");
}

function fieldText(tooth, field, copy) {
  tooth = loc(tooth);
  const title = copy.summary(tooth);
  if (field === "roots") return `${title}\n${copy.roots}: ${tooth.roots}.`;
  if (field === "eruption")
    return `${title}\n${copy.eruption}: ${tooth.eruption}.`;
  if (field === "function")
    return `${title}\n${copy.function}: ${tooth.function}`;
  if (field === "crown") return `${title}\n${copy.crown}: ${tooth.crown}`;
  if (field === "features")
    return `${title}\n${copy.features}: ${tooth.features.join("; ")}.`;
  return summaryText(tooth, copy);
}

function detectField(n) {
  if (
    has(n, [
      "root",
      "roots",
      "canal",
      "canals",
      "racine",
      "racines",
      "canaux",
      "جذر",
      "جذرا",
      "جذور",
      "جذورها",
      "جذوره",
      "قناه",
      "قنوات",
      "جدور",
    ])
  )
    return "roots";
  if (
    has(n, [
      "erupt",
      "eruption",
      "age",
      "years old",
      "come out",
      "comes out",
      "appear",
      "quand",
      "ans",
      "بزوغ",
      "تبزغ",
      "يبزغ",
      "بزوغها",
      "بزوغه",
      "يطلع",
      "تطلع",
      "عمر",
      "سنوات",
      "سنين",
      "تظهر",
      "يظهر",
    ])
  )
    return "eruption";
  if (
    has(n, [
      "function",
      "fonction",
      "role",
      "use",
      "used for",
      "وظيفه",
      "الوظيفه",
      "خدمتها",
      "خدمتو",
      "دورها",
      "دورو",
      "علاش تستعمل",
      "فائده",
      "فايدتها",
    ])
  )
    return "function";
  if (
    has(n, [
      "crown",
      "couronne",
      "cusp",
      "cusps",
      "shape",
      "forme",
      "تاج",
      "التاج",
      "حدبه",
      "حدبات",
      "شكل",
      "شكلها",
    ])
  )
    return "crown";
  if (
    has(n, [
      "feature",
      "features",
      "characteristic",
      "characteristics",
      "caracteristique",
      "خصائص",
      "الخصائص",
      "مميزات",
      "المميزات",
      "علامات",
      "صفات",
    ])
  )
    return "features";
  return null;
}

function eruptionRange(pair) {
  const numbers = pair.eruption.match(/\d+/g)?.map(Number) || [];
  return numbers.length >= 2 ? [numbers[0], numbers[1]] : null;
}

function typicalRootCount(pair) {
  const roots = pair.roots.toLowerCase();
  if (roots.startsWith("variable")) return null;
  if (roots.startsWith("often 2")) return 2;
  const match = roots.match(/^(\d)\b/);
  return match ? Number(match[1]) : null;
}

function parseAge(n) {
  const patterns = [
    /(?:^|\s)(?:age|aged|at|around|about|vers|a|عمر|حوالي)\s*(\d{1,2})(?:\s|[؟?.,]|$)/,
    /(?:^|\s)(\d{1,2})\s*(?:years old|years|year|ans|annees|سنوات|سنه|سنين|عام)(?:\s|$)/,
  ];
  for (const pattern of patterns) {
    const match = n.match(pattern);
    if (match) return Number(match[1]);
  }
  return null;
}

function parseRootCount(n) {
  const words = {
    one: 1,
    two: 2,
    three: 3,
    four: 4,
    un: 1,
    une: 1,
    deux: 2,
    trois: 3,
    quatre: 4,
    واحد: 1,
    واحده: 1,
    اثنان: 2,
    اثنين: 2,
    زوج: 2,
    ثلاثه: 3,
    ثلاث: 3,
    اربعه: 4,
    اربع: 4,
  };
  const numeric = n.match(/\b(\d)\s*(?:roots?|racines?|جذور|جذر)\b/);
  if (numeric) return Number(numeric[1]);
  for (const [word, value] of Object.entries(words)) {
    if (
      new RegExp(
        `(?:^|\\s)${word}\\s+(?:roots?|racines?|جذور|جذر)(?:\\s|$)`,
      ).test(n)
    )
      return value;
  }
  return null;
}

function isMedicalQuestion(n) {
  return has(n, [
    "pain",
    "hurt",
    "hurts",
    "ache",
    "swelling",
    "swollen",
    "bleeding",
    "blood",
    "fever",
    "broken tooth",
    "cracked",
    "infection",
    "abscess",
    "treatment",
    "treat",
    "cure",
    "medicine",
    "antibiotic",
    "extract",
    "extraction",
    "filling",
    "braces",
    "root canal treatment",
    "douleur",
    "mal aux dents",
    "gonflement",
    "saignement",
    "fievre",
    "traitement",
    "soigner",
    "medicament",
    "antibiotique",
    "extraction",
    "carie",
    "devitalisation",
    "الم",
    "وجع",
    "يوجع",
    "انتفاخ",
    "نزيف",
    "حمي",
    "علاج",
    "دواء",
    "مضاد حيوي",
    "خلع",
    "حشو",
    "تقويم",
    "تسوس",
    "مكسوره",
    "مكسور",
    "التهاب",
    "يضرني",
    "تضرني",
  ]);
}

function isClearlyOutOfScope(n) {
  return has(n, [
    "weather",
    "price",
    "cost",
    "how much",
    "football",
    "politics",
    "president",
    "recipe",
    "movie",
    "song",
    "stock",
    "bitcoin",
    "homework",
    "write code",
    "meteo",
    "prix",
    "combien coute",
    "politique",
    "recette",
    "film",
    "الطقس",
    "السعر",
    "الثمن",
    "بشحال",
    "كره القدم",
    "سياسه",
    "وصفه",
    "فيلم",
    "اغنيه",
  ]);
}

// Score general topics; exact phrases weigh more, fuzzy single words less.
function scoreTopics(n) {
  let best = null;
  for (const topic of TOPICS) {
    let score = 0;
    for (const key of topic.keys) {
      const p = normalize(key);
      if (!p) continue;
      if (` ${n} `.includes(` ${p} `) || ` ${n} `.includes(` و${p} `))
        score += p.includes(" ")
          ? 3 + p.split(" ").length
          : p.length >= 5
            ? 3
            : 2;
      else if (!p.includes(" ") && tokenFuzzyMatch(n, p)) score += 1;
    }
    if (score > 0 && (!best || score > best.score)) best = { topic, score };
  }
  return best;
}

const DENTAL_TERMS = [
  "tooth",
  "teeth",
  "dental",
  "dentist",
  "dent",
  "dents",
  "dentaire",
  "jaw",
  "machoire",
  "سن",
  "اسنان",
  "الاسنان",
  "ضرس",
  "اضراس",
  "ناب",
  "قاطعه",
  "ضاحك",
  "فك",
  "الفك",
  "لثه",
  "جذر",
  "تاج",
];

function result(text, fdiButtons = [], context = {}) {
  return { text, fdiButtons: [...new Set(fdiButtons)], context };
}

/**
 * Pure, DOM-free answer function. Context currently carries { lastFdi } so
 * follow-up questions can refer to the previously discussed tooth.
 */
export function answerQuestion(text, context = {}) {
  const raw = String(text || "").trim();
  const n = normalize(raw);
  const lang = detectLanguage(raw, n);
  currentLang = lang;
  currentRegister = lang === "ar" ? detectRegister(n) : "fusha";
  const copy = activeCopy();
  const previousContext =
    context && VALID_FDI.has(Number(context.lastFdi))
      ? { lastFdi: Number(context.lastFdi) }
      : {};

  if (!n) return result(copy.outOfScope, [], previousContext);
  if (isMedicalQuestion(n)) return result(copy.medical, [], previousContext);
  if (isClearlyOutOfScope(n) && !has(n, DENTAL_TERMS))
    return result(copy.outOfScope, [], previousContext);

  const fdis = findFdiNumbers(n);
  const named = resolveNamedTeeth(n);
  const field = detectField(n);
  const asksCompare = has(n, [
    "compare",
    "comparison",
    "versus",
    " vs ",
    "difference",
    "comparer",
    "comparaison",
    "difference entre",
    "قارن",
    "مقارنه",
    "الفرق بين",
    "فرق بين",
  ]);
  const asksPair = has(n, [
    "mirrored",
    "mirror",
    "counterpart",
    "opposite side",
    "symetrique",
    "symetrie",
    "paire",
    "المقابله",
    "تقابلها",
    "يقابلها",
    "المتناظره",
    "الزوج",
    "زوجها",
    "زوجو",
    "المقابل",
  ]);
  const asksFdi = has(n, [
    "fdi notation",
    "what is fdi",
    "what does fdi mean",
    "fdi mean",
    "quadrant",
    "quadrants",
    "notation fdi",
    "que signifie fdi",
    "ترقيم fdi",
    "وش يعني fdi",
    "معني fdi",
    "الارباع",
    "الربع",
    "ارقام الاسنان",
    "ترقيم الاسنان",
    "رقم السن",
    "نعرف رقم",
    "اعرف رقم",
  ]);
  const asksSharedModel = has(n, [
    "shared model",
    "same model",
    "one model",
    "pair model",
    "models shared",
    "modele partage",
    "meme modele",
    "un seul modele",
    "نفس المجسم",
    "مجسم واحد",
    "يتشاركو المجسم",
    "يتشاركون المجسم",
    "نموذج واحد",
    "المجسمات",
  ]);
  const asksWisdom =
    has(n, [
      "wisdom",
      "dent de sagesse",
      "dents de sagesse",
      "ضرس العقل",
      "اضراس العقل",
    ]) &&
    !fdis.length &&
    named.length !== 1;
  const asksList = has(n, [
    "list",
    "show all",
    "which teeth",
    "what teeth",
    "liste",
    "quelles dents",
    "اعرض",
    "قائمه",
    "وش هي الاسنان",
    "ما هي الاسنان",
    "الاسنان اللي",
    "الاسنان التي",
  ]);
  const topicMatch = scoreTopics(n);

  // Universal notation conversion: "universal 30", "tooth #30", "dent numero 8 universel".
  const universalMatch =
    n.match(/\b(?:universal|universel|العالمي)\D{0,24}?(\d{1,2})\b/) ||
    n.match(/#\s*(\d{1,2})\b/) ||
    n.match(/\b(\d{1,2})\s*(?:universal|universel|العالمي)\b/);
  if (universalMatch) {
    const u = Number(universalMatch[1]);
    const fdi = universalToFdi(u);
    if (fdi && TEETH[fdi]) {
      return result(copy.universal(u, fdi, loc(TEETH[fdi]).name), [fdi], {
        lastFdi: fdi,
      });
    }
  }

  if (
    asksFdi &&
    !(
      topicMatch &&
      topicMatch.topic.id === "notation-systems" &&
      topicMatch.score >= 4
    )
  ) {
    return result(copy.fdi, [16], previousContext);
  }
  if (asksSharedModel) return result(copy.shared, [], previousContext);

  // Compare two explicitly numbered teeth, or two uniquely named teeth.
  let compareTeeth = [];
  if (fdis.length >= 2)
    compareTeeth = fdis.slice(0, 2).map((fdi) => TEETH[fdi]);
  else if (asksCompare && named.length === 2) compareTeeth = named;
  if (asksCompare && compareTeeth.length === 2) {
    const [a, b] = compareTeeth.map(loc);
    const lines = [
      `${copy.compare}: FDI ${a.fdi} vs FDI ${b.fdi}`,
      `${toothLine(a)}\n${copy.function}: ${a.function}\n${copy.crown}: ${a.crown}\n${copy.roots}: ${a.roots}\n${copy.eruption}: ${a.eruption}\n${copy.features}: ${a.features.join("; ")}.`,
      `${toothLine(b)}\n${copy.function}: ${b.function}\n${copy.crown}: ${b.crown}\n${copy.roots}: ${b.roots}\n${copy.eruption}: ${b.eruption}\n${copy.features}: ${b.features.join("; ")}.`,
    ];
    if (a.pairKey === b.pairKey) lines.push(copy.samePair);
    return result(lines.join("\n\n"), [a.fdi, b.fdi], { lastFdi: a.fdi });
  }

  // Strong general topic with no specific tooth asked: answer the topic.
  // (Wisdom general questions keep the dedicated wisdom text unless the
  // question is specifically about impaction/variation.)
  if (
    topicMatch &&
    topicMatch.score >= 2 &&
    !fdis.length &&
    named.length !== 1 &&
    !asksList
  ) {
    const buttons =
      topicMatch.topic.id === "wisdom-why" ? [18, 28, 38, 48] : [];
    return result(topicMatch.topic.text[lang], buttons, previousContext);
  }
  if (asksWisdom && !asksList)
    return result(copy.wisdom, [18, 28, 38, 48], { lastFdi: 18 });

  // Teeth erupting around an age.
  const age = parseAge(n);
  const asksAgeList =
    age !== null &&
    has(n, [
      "erupt",
      "eruption",
      "which teeth",
      "what teeth",
      "quelles dents",
      "تبزغ",
      "يطلع",
      "تطلع",
      "الاسنان",
      "dents",
      "teeth",
    ]);
  if (asksAgeList && !/\bfdi\s*(?:1[1-8]|2[1-8]|3[1-8]|4[1-8])\b/.test(n)) {
    let matches = PAIR_LIST.filter((pair) => {
      const range = eruptionRange(pair);
      return range && age >= range[0] && age <= range[1];
    });
    let intro = copy.ageIntro(age);
    if (!matches.length) {
      intro = copy.ageNone(age);
      matches = [...PAIR_LIST]
        .map((pair) => {
          const range = eruptionRange(pair);
          const distance = !range
            ? 99
            : age < range[0]
              ? range[0] - age
              : age - range[1];
          return { pair, distance };
        })
        .sort((a, b) => a.distance - b.distance)
        .slice(0, 4)
        .map(({ pair }) => pair);
    }
    const lines = matches.map(
      (pair) => `• ${pairLine(pair)} — ${copy.eruption}: ${loc(pair).eruption}`,
    );
    return result(
      `${intro}\n${lines.join("\n")}`,
      matches.map((pair) => pair.pair[0]),
      previousContext,
    );
  }

  // Teeth with a stated typical root count.
  const rootCount = parseRootCount(n);
  if (
    rootCount !== null &&
    has(n, [
      "which",
      "what teeth",
      "list",
      "quelles",
      "liste",
      "وش",
      "ما هي",
      "الاسنان",
      "dents",
      "teeth",
      "have",
      "has",
      "ont",
      "عندها",
      "عندهم",
      "فيها",
      "لها",
    ])
  ) {
    const matches = PAIR_LIST.filter(
      (pair) => typicalRootCount(pair) === rootCount,
    );
    if (!matches.length) return result(copy.outOfScope, [], previousContext);
    const lines = matches.map(
      (pair) => `• ${pairLine(pair)} — ${loc(pair).roots}`,
    );
    return result(
      `${copy.rootCountIntro(rootCount)}\n${lines.join("\n")}\n${copy.rootCountNote}`,
      matches.map((pair) => pair.pair[0]),
      previousContext,
    );
  }

  // List by class and/or arch, including all permanent teeth.
  const toothClass = detectClass(n);
  const arch = detectArch(n);
  const side = detectSide(n);
  if (asksList || (toothClass && !detectType(n) && !fdis.length)) {
    let teeth = TOOTH_ORDER.map((fdi) => TEETH[fdi]);
    if (toothClass)
      teeth = teeth.filter((tooth) => tooth.toothClass === toothClass);
    if (arch) teeth = teeth.filter((tooth) => tooth.arch === arch);
    if (side) teeth = teeth.filter((tooth) => tooth.side === side);
    if (teeth.length) {
      const lines = teeth.map((tooth) => `• ${toothLine(tooth)}`);
      return result(
        `${copy.listIntro}\n${lines.join("\n")}`,
        teeth.slice(0, 8).map((tooth) => tooth.fdi),
        previousContext,
      );
    }
  }

  // Resolve one tooth from FDI, a unique name, a named pair, or context.
  let tooth = null;
  let buttons = [];
  if (fdis.length === 1) {
    tooth = TEETH[fdis[0]];
    buttons = [tooth.fdi];
  } else if (named.length === 1) {
    tooth = named[0];
    buttons = [tooth.fdi];
  } else if (named.length === 2 && named[0].pairKey === named[1].pairKey) {
    tooth = named[0];
    buttons = named.map((item) => item.fdi);
    if (asksPair) {
      return result(copy.pairAnswer(loc(named[0]), loc(named[1])), buttons, {
        lastFdi: named[0].fdi,
      });
    }
    const answer = field
      ? fieldText(tooth, field, copy)
      : summaryText(tooth, copy);
    return result(
      `${answer}\n${copy.pair}: FDI ${named[1].fdi} (${loc(named[1]).name}).`,
      buttons,
      { lastFdi: tooth.fdi },
    );
  } else if (named.length > 1 && field) {
    const seenPairs = [...new Map(named.map((t) => [t.pairKey, t])).values()];
    const lines = seenPairs.map(
      (t) =>
        `• ${pairLine(PAIRS[t.pairKey])} — ${fieldText(t, field, copy).split("\n")[1] || ""}`,
    );
    return result(
      lines.join("\n"),
      named.map((item) => item.fdi),
      { lastFdi: named[0].fdi },
    );
  } else if (named.length > 1) {
    const lines = named.map((item) => `• ${toothLine(item)}`);
    return result(
      `${copy.ambiguousType}\n${lines.join("\n")}`,
      named.map((item) => item.fdi),
      previousContext,
    );
  } else if (
    previousContext.lastFdi &&
    (field ||
      asksPair ||
      has(n, [
        "it",
        "its",
        "this tooth",
        "that tooth",
        "elle",
        "la dent",
        "هي",
        "هو",
        "هذي",
        "هذه",
        "تاعها",
        "تاعو",
        "ديالها",
        "لها",
        "فيها",
      ]))
  ) {
    tooth = TEETH[previousContext.lastFdi];
    buttons = [tooth.fdi];
  }

  if (!tooth) {
    // Keyword-scoring fallback: any dental topic term routes to best topic
    // instead of refusing.
    if (topicMatch && topicMatch.score >= 1) {
      return result(topicMatch.topic.text[lang], [], previousContext);
    }
    const mentionsTooth = has(n, DENTAL_TERMS);
    if (field || asksPair || asksCompare)
      return result(copy.noContext, [], previousContext);
    if (mentionsTooth) return result(copy.unknownTooth, [], previousContext);
    return result(copy.outOfScope, [], previousContext);
  }

  if (asksPair) {
    const otherFdi = tooth.pair.find((fdi) => fdi !== tooth.fdi);
    const other = TEETH[otherFdi];
    return result(
      copy.pairAnswer(loc(tooth), loc(other)),
      [tooth.fdi, other.fdi],
      { lastFdi: tooth.fdi },
    );
  }

  // Specific tooth + strong topic (e.g. "surfaces of tooth 16"): topic text
  // with a button to that tooth, unless a data field was clearly asked.
  if (!field && topicMatch && topicMatch.score >= 4) {
    return result(topicMatch.topic.text[lang], buttons, { lastFdi: tooth.fdi });
  }

  return result(
    field ? fieldText(tooth, field, copy) : summaryText(tooth, copy),
    buttons,
    { lastFdi: tooth.fdi },
  );
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

export function initAssistant({ showDetail } = {}) {
  const askBtn = document.getElementById("askBtn");
  const askPanel = document.getElementById("askPanel");
  const askClose = document.getElementById("askClose");
  const askMessages = document.getElementById("askMessages");
  const askForm = document.getElementById("askForm");
  const askInput = document.getElementById("askInput");
  const askSuggestions = document.getElementById("askSuggestions");

  if (
    !askBtn ||
    !askPanel ||
    !askClose ||
    !askMessages ||
    !askForm ||
    !askInput ||
    !askSuggestions
  ) {
    return;
  }
  if (askPanel.dataset.assistantReady === "true") return;
  askPanel.dataset.assistantReady = "true";

  let context = {};
  let openedOnce = false;
  let disclaimerBody = null;

  askPanel.hidden = true;
  askBtn.setAttribute("aria-expanded", "false");
  askBtn.setAttribute("aria-controls", "askPanel");

  function scrollToBottom() {
    askMessages.scrollTop = askMessages.scrollHeight;
  }

  function appendMessage(text, role = "assistant", fdiButtons = []) {
    const message = document.createElement("div");
    message.className = `ask-message ask-message--${role}`;
    message.dir = "auto";

    const body = document.createElement("div");
    body.className = "ask-message-body";
    body.innerHTML = escapeHtml(text).replaceAll("\n", "<br>");
    message.append(body);

    if (fdiButtons.length) {
      const actions = document.createElement("div");
      actions.className = "ask-message-actions";
      for (const fdi of fdiButtons) {
        const tooth = TEETH[fdi];
        if (!tooth) continue;
        const button = document.createElement("button");
        button.type = "button";
        button.className = "ask-open-tooth";
        button.textContent = `FDI ${fdi} · ${loc(tooth).name}`;
        button.setAttribute(
          "aria-label",
          `${activeCopy().open(tooth)}, ${loc(tooth).name}`,
        );
        button.addEventListener("click", () => {
          closePanel();
          if (typeof showDetail === "function") showDetail(fdi);
        });
        actions.append(button);
      }
      if (actions.childElementCount) message.append(actions);
    }

    askMessages.append(message);
    scrollToBottom();
    return message;
  }

  function hideSuggestions() {
    askSuggestions.hidden = true;
    askSuggestions.replaceChildren();
  }

  function renderSuggestions() {
    askSuggestions.hidden = false;
    askSuggestions.replaceChildren();
    for (const suggestion of SUGGESTIONS[getLang()] || SUGGESTIONS.en) {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "ask-suggestion";
      chip.textContent = suggestion;
      chip.dir = "auto";
      chip.addEventListener("click", () => submitQuestion(suggestion));
      askSuggestions.append(chip);
    }
  }

  function submitQuestion(question) {
    const cleanQuestion = String(question || "").trim();
    if (!cleanQuestion) return;
    hideSuggestions();
    appendMessage(cleanQuestion, "user");
    const answer = answerQuestion(cleanQuestion, context);
    context = answer.context || {};
    appendMessage(answer.text, "assistant", answer.fdiButtons);
    askInput.value = "";
    askInput.focus();
  }

  function openPanel() {
    askPanel.hidden = false;
    askPanel.classList.add("is-open");
    askBtn.setAttribute("aria-expanded", "true");
    if (!openedOnce) {
      openedOnce = true;
      // Disclaimer follows the UI language; Arabic is Fusha by default.
      const message = appendMessage(COPY[getLang()].disclaimer, "assistant");
      disclaimerBody = message.querySelector(".ask-message-body");
      renderSuggestions();
    }
    window.setTimeout(() => askInput.focus(), 0);
    scrollToBottom();
  }

  function closePanel() {
    askPanel.hidden = true;
    askPanel.classList.remove("is-open");
    askBtn.setAttribute("aria-expanded", "false");
  }

  askBtn.addEventListener("click", () => {
    if (askPanel.hidden) openPanel();
    else closePanel();
  });
  askClose.addEventListener("click", () => {
    closePanel();
    askBtn.focus();
  });
  askInput.addEventListener("input", () => {
    if (askInput.value.trim()) hideSuggestions();
  });
  window.addEventListener("tv-lang", () => {
    if (disclaimerBody) {
      disclaimerBody.innerHTML = escapeHtml(
        COPY[getLang()].disclaimer,
      ).replaceAll("\n", "<br>");
    }
    if (openedOnce && !askSuggestions.hidden) renderSuggestions();
  });
  askForm.addEventListener("submit", (event) => {
    event.preventDefault();
    submitQuestion(askInput.value);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !askPanel.hidden) {
      closePanel();
      askBtn.focus();
    }
  });
}
