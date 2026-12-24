import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, AudioLines, BookOpen, CheckCircle2, Headphones, LoaderCircle, Pause, Play, RefreshCw, Sparkles, Volume2 } from "lucide-react";
import "./academy.css";

type Mode = "practice" | "listening";
type QuestionStyle = "mixed" | "test" | "reading" | "scenario" | "reasoning" | "application";
type Question = { question: string; options: string[]; answer: number; explanation: string };
type GeneratedSet = { title: string; level: string; passage?: string; questions: Question[] };
const CORE = window.location.hostname === "xyrin-empire-web.onrender.com" ? "https://xyrin-agent-core-5wk7.onrender.com" : "";
const SUBJECT_LANGUAGE: Record<string, { name: string; speech: string }> = {
  "Azərbaycan dili": { name: "Azərbaycan dili", speech: "az-AZ" },
  "İngilis dili": { name: "ingilis dili", speech: "en-US" },
  "Türk dili": { name: "türk dili", speech: "tr-TR" },
  "Rus dili": { name: "rus dili", speech: "ru-RU" },
  "Alman dili": { name: "alman dili", speech: "de-DE" },
  "Fransız dili": { name: "fransız dili", speech: "fr-FR" },
  "İspan dili": { name: "ispan dili", speech: "es-ES" }
};
function contentLanguage(subject: string) {
  return SUBJECT_LANGUAGE[subject] || { name: "Azərbaycan dili", speech: "az-AZ" };
}
const LANGUAGE_TOPICS: Record<string, string[]> = {
  "Azərbaycan dili": ["İsim", "Sifət", "Say", "Əvəzlik", "Feil", "Zərf", "Qoşma", "Bağlayıcı", "Ədat", "Modal sözlər", "Nida", "Söz birləşmələri", "Cümlə üzvləri", "Sadə cümlə", "Mürəkkəb cümlə", "Mübtəda və xəbər", "İsmin halları", "Mənsubiyyət şəkilçiləri", "Söz yaradıcılığı", "Orfoqrafiya", "Durğu işarələri", "Leksika və frazeologiya", "Fonetik təhlil", "Mətn və üslub"],
  "İngilis dili": ["Nouns", "Pronouns", "Articles", "Adjectives", "Adverbs", "Verbs", "Tenses", "Modal verbs", "Prepositions", "Conjunctions", "Conditionals", "Passive voice", "Reported speech", "Gerunds and infinitives", "Relative clauses", "Word formation", "Phrasal verbs", "Vocabulary", "Reading comprehension", "Writing"],
  "Türk dili": ["İsim", "Sıfat", "Zamir", "Zarf", "Fiil", "Fiilimsiler", "İsim tamlaması", "Sıfat tamlaması", "Çekim ekleri", "Yapım ekleri", "Cümle ögeleri", "Cümle türleri", "Ses bilgisi", "Yazım kuralları", "Noktalama işaretleri", "Sözcükte anlam", "Cümlede anlam", "Paragraf"],
  "Rus dili": ["Имя существительное", "Имя прилагательное", "Глагол", "Местоимение", "Наречие", "Падежи", "Спряжение глаголов", "Виды глагола", "Времена глагола", "Предлоги", "Союзы", "Причастие", "Деепричастие", "Синтаксис", "Пунктуация", "Орфография", "Лексика", "Работа с текстом"],
  "Alman dili": ["Nomen", "Artikel", "Pronomen", "Adjektive", "Adverbien", "Verben", "Präsens", "Perfekt", "Präteritum", "Modalverben", "Kasus", "Präpositionen", "Satzbau", "Nebensätze", "Passiv", "Wortschatz", "Leseverstehen"],
  "Fransız dili": ["Les noms", "Les articles", "Les pronoms", "Les adjectifs", "Les adverbes", "Les verbes", "Le présent", "Le passé composé", "L'imparfait", "Le futur", "Les prépositions", "La négation", "Les pronoms relatifs", "La syntaxe", "Le vocabulaire", "La compréhension écrite"],
  "İspan dili": ["Sustantivos", "Artículos", "Pronombres", "Adjetivos", "Adverbios", "Verbos", "Presente", "Pretérito", "Futuro", "Ser y estar", "Preposiciones", "Subjuntivo", "Oraciones", "Vocabulario", "Comprensión lectora"]
};


const TOPIC_CATALOG: Record<string, string[]> = {
  ...LANGUAGE_TOPICS,
  "Riyaziyyat": ["Natural ədədlər", "Tam ədədlər", "Adi və onluq kəsrlər", "Faiz", "Nisbət və tənasüb", "Qüvvət və kök", "Cəbri ifadələr", "Birhədli və çoxhədli", "Vuruqlara ayırma", "Xətti tənliklər", "Tənliklər sistemi", "Bərabərsizliklər", "Funksiyalar və qrafiklər", "Kvadrat funksiya", "Ardıcıllıqlar", "Modul", "Həndəsənin əsasları", "Üçbucaqlar", "Dördbucaqlılar", "Çevrə və dairə", "Sahə və həcm", "Triqonometriya", "Ehtimal", "Statistika", "Kombinatorika", "Məntiqi məsələlər"],
  "Fizika": ["Fiziki kəmiyyətlər və ölçmə", "Mexaniki hərəkət", "Sürət və təcil", "Nyuton qanunları", "Qüvvə və tarazlıq", "İş, güc və enerji", "İmpuls", "Təzyiq", "Maye və qazlar", "İstilik hadisələri", "Molekulyar fizika", "Termodinamika", "Elektrik yükü və sahə", "Elektrik cərəyanı", "Elektrik dövrələri", "Maqnit sahəsi", "Elektromaqnit induksiya", "Rəqslər və dalğalar", "Səs", "Optika", "Atom və nüvə fizikası"],
  "Kimya": ["Atomun quruluşu", "Kimyəvi elementlər və dövri sistem", "Kimyəvi rabitə", "Kimyəvi formullar", "Kimyəvi reaksiyalar", "Reaksiya tənlikləri", "Mol və Avogadro sabiti", "Maddə miqdarı və hesablamalar", "Məhlullar", "Turşular və əsaslar", "Duzlar", "Oksidlər", "Oksidləşmə-reduksiya", "Elektrolitik dissosiasiya", "Reaksiya sürəti", "Kimyəvi tarazlıq", "Karbohidrogenlər", "Üzvi birləşmələr", "Metallar", "Qeyri-metallar"],
  "Biologiya": ["Hüceyrənin quruluşu", "Hüceyrə bölünməsi", "Biomolekullar", "Maddələr mübadiləsi", "Fotosintez", "Tənəffüs", "Genetikanın əsasları", "İrsiyyət və dəyişkənlik", "Təkamül", "Sistematika", "Bitkilərin quruluşu", "Bitkilərdə çoxalma", "Heyvanlar aləmi", "İnsan anatomiyası", "Qan dövranı sistemi", "Həzm sistemi", "Sinir və endokrin sistem", "İmmunitet", "Ekosistemlər", "Biosfer və ekologiya"],
  "Tarix": ["Qədim dünya tarixi", "İlk dövlətlər", "Antik Yunanıstan", "Qədim Roma", "Orta əsrlər", "Azərbaycanın qədim tarixi", "Azərbaycan dövlətləri", "Atabəylər və Şirvanşahlar", "Monqol yürüşləri", "Səfəvilər dövləti", "Azərbaycan xanlıqları", "Rusiya imperiyası dövrü", "XIX əsrdə Azərbaycan", "XX əsrin əvvəlləri", "Azərbaycan Xalq Cümhuriyyəti", "Sovet Azərbaycanı", "Müstəqilliyin bərpası", "Dünya müharibələri", "Soyuq müharibə", "Müasir dünya tarixi", "Tarixi mənbələr və xronologiya"],
  "Coğrafiya": ["Coğrafi xəritələr və koordinatlar", "Yerin daxili quruluşu", "Litosfer və relyef", "Atmosfer və iqlim", "Hidrosfer", "Biosfer", "Təbii zonalar", "Materiklər və okeanlar", "Azərbaycanın fiziki coğrafiyası", "Azərbaycanın iqtisadi coğrafiyası", "Əhali coğrafiyası", "Miqrasiya və urbanizasiya", "Dünya təsərrüfatı", "Təbii ehtiyatlar", "Ekoloji problemlər", "Coğrafi informasiya sistemləri", "Ölkələr və regionlar", "Xəritə üzərində praktik tapşırıqlar"],
  "İnformatika": ["İnformasiyanın növləri və ölçü vahidləri", "Say sistemləri", "Məntiqi əməliyyatlar", "Alqoritmlər", "Blok-sxemlər", "Proqramlaşdırmanın əsasları", "Dəyişənlər və verilənlər tipləri", "Şərt və dövrlər", "Massivlər və siyahılar", "Funksiyalar", "Mətn və cədvəl redaktorları", "Verilənlər bazaları", "Kompüter şəbəkələri", "İnternet və veb", "Kibertəhlükəsizlik", "Əməliyyat sistemləri", "Kompüter arxitekturası", "İnformasiya modelləşdirilməsi"],
  "Kompüter elmləri": ["Kompüter arxitekturası", "Prosessor və yaddaş", "Əməliyyat sistemləri", "Linux və komanda sətri", "Alqoritmlərin mürəkkəbliyi", "Məlumat strukturları", "Python proqramlaşdırması", "C və sistem proqramlaşdırması", "Obyekt-yönlü proqramlaşdırma", "Veb texnologiyaları", "HTTP və API-lər", "SQL və verilənlər bazaları", "Şəbəkə protokolları", "Kompüter təhlükəsizliyi", "Kriptoqrafiyanın əsasları", "Süni intellekt", "Maşın öyrənməsi", "Paylanmış sistemlər", "Git və proqram təminatı mühəndisliyi"],
  "Ədəbiyyat": ["Şifahi xalq ədəbiyyatı", "Dastanlar", "Nağıllar və əfsanələr", "Klassik Azərbaycan ədəbiyyatı", "Nizami Gəncəvi", "Məhəmməd Füzuli", "Molla Pənah Vaqif", "XIX əsr ədəbiyyatı", " maarifçilik və realizm", "Cəlil Məmmədquluzadə", "Mirzə Ələkbər Sabir", "XX əsr Azərbaycan ədəbiyyatı", "Müasir Azərbaycan ədəbiyyatı", "Dünya ədəbiyyatı", "Şeir və poetik vasitələr", "Nəsr və janrlar", "Dram və teatr", "Ədəbi cərəyanlar", "Bədii təhlil və obrazlar"],
  "Məntiq": ["Mülahizələr", "Məntiqi bağlayıcılar", "Həqiqət cədvəlləri", "İnkar və ekvivalentlik", "Çoxluqlar", "Analogiya", "Ardıcıllıqlar", "Ədədi məntiq", "Fiqurlu məntiq", "Cədvəl və sxem tapşırıqları", "Şərtli məsələlər", "Sıralama və yerləşdirmə", "Kombinator məntiq", "Sözlü məntiq", "Məkan təfəkkürü", "Səbəb-nəticə əlaqələri"],
  "Astronomiya": ["Astronomiyanın əsasları", "Göy sferası və koordinatlar", "Günəş sistemi", "Planetlər və peyklər", "Ay və fazaları", "Günəş və ulduzlar", "Ulduz təkamülü", "Qalaktikalar", "Kainatın quruluşu", "Kosmologiyanın əsasları", "Tutulmalar", "Orbital hərəkət", "Kosmik tədqiqatlar", "Astronomik müşahidələr"],
  "İqtisadiyyat": ["İqtisadiyyatın əsas anlayışları", "Tələb və təklif", "Bazar tarazlığı", "Rəqabət və bazar strukturları", "İstehsal və xərclər", "Pul və bank sistemi", "İnflyasiya", "İşsizlik", "ÜDM və milli gəlir", "Dövlət büdcəsi və vergilər", "Maliyyə savadlılığı", "Əmanət və faiz", "Sahibkarlıq", "Beynəlxalq ticarət", "İqtisadi artım", "Mikroiqtisadiyyat", "Makroiqtisadiyyat"],
  "Ümumi bilik": ["Azərbaycan haqqında ümumi biliklər", "Dünya ölkələri və paytaxtları", "Tarix və mədəniyyət", "Elm və texnologiya", "Təbiət və ekologiya", "İdman tarixi və qaydaları", "İncəsənət və musiqi", "Ədəbiyyat və tanınmış əsərlər", "Kəşflər və ixtiralar", "Məntiq və gündəlik biliklər", "Kosmos və astronomiya", "Dünya təşkilatları"],
  "Vətəndaşlıq və hüquq": ["Konstitusiyanın əsasları", "İnsan hüquq və azadlıqları", "Vətəndaşlıq", "Dövlət hakimiyyəti", "Qanunvericilik sistemi", "Mülki hüququn əsasları", "Əmək hüququ", "Ailə hüququ", "Cinayət hüququnun əsasları", "İnzibati hüquq", "Məhkəmə sistemi", "Seçki hüququ", "Beynəlxalq hüquq", "Vətəndaş məsuliyyəti"],
  "İncəsənət": ["Təsviri sənətin əsasları", "Rəng nəzəriyyəsi", "Kompozisiya", "Rəsm və qrafika", "Rəngkarlıq", "Heykəltəraşlıq", "Memarlıq", "Dekorativ-tətbiqi sənət", "Azərbaycan təsviri sənəti", "Dünya incəsənət tarixi", "İncəsənət cərəyanları", "Vizual təhlil"],
  "Musiqi": ["Musiqi savadı", "Notlar və not yazısı", "Ritm və ölçü", "Musiqi intervalları", "Qam və tonallıq", "Akkordlar", "Musiqi janrları", "Azərbaycan xalq musiqisi", "Muğam", "Azərbaycan bəstəkarları", "Dünya musiqi tarixi", "Alətlər və ansambllar", "Musiqi formaları", "Dinləmə və təhlil"],
  "Texnologiya": ["Texnologiyanın əsasları", "Materialşünaslıq", "Ağac emalı", "Metal emalı", "Elektrik və elektronika", "Sadə mexanizmlər", "Konstruksiya və dizayn", "Texniki çertyoj", "Robototexnika", "Avtomatlaşdırma", "Rəqəmsal istehsal", "Təhlükəsiz iş qaydaları"],
  "Ekologiya": ["Ekologiyanın əsas anlayışları", "Ekosistemlər", "Qida zəncirləri", "Biomüxtəliflik", "Populyasiyalar", "Ekoloji amillər", "Çirklənmə növləri", "İqlim dəyişikliyi", "Təbii ehtiyatların qorunması", "Tullantıların idarə edilməsi", "Davamlı inkişaf", "Azərbaycanın ekoloji problemləri"]
};

const SUBJECTS = [
  "Azərbaycan dili", "İngilis dili", "Riyaziyyat", "Ümumi bilik",
  "Fizika", "Kimya", "Biologiya", "Tarix", "Coğrafiya", "İnformatika",
  "Kompüter elmləri", "Ədəbiyyat", "Məntiq", "Astronomiya", "İqtisadiyyat",
  "Vətəndaşlıq və hüquq", "Türk dili", "Rus dili", "Alman dili", "Fransız dili",
  "İspan dili", "İncəsənət", "Musiqi", "Texnologiya", "Ekologiya"
] as const;

function escapeJsonControlCharacters(input: string): string {
  let output = "";
  let inString = false;
  let escaped = false;
  for (let i = 0; i < input.length; i++) {
    const char = input[i];
    const code = input.charCodeAt(i);
    if (inString && code < 0x20) {
      if (char === "\n") output += "\\n";
      else if (char === "\r") output += "\\r";
      else if (char === "\t") output += "\\t";
      else output += `\\u${code.toString(16).padStart(4, "0")}`;
      escaped = false;
      continue;
    }
    output += char;
    if (inString && escaped) escaped = false;
    else if (inString && char === "\\") escaped = true;
    else if (char === '"') inString = !inString;
  }
  return output;
}

function parseJsonResponse(raw: string): any {
  try {
    return JSON.parse(escapeJsonControlCharacters(raw));
  } catch {
    throw new Error("Server cavabının JSON formatı pozulub. Sorğunu yenidən göndər.");
  }
}

function extractJson(raw: string, expectedCount: number): GeneratedSet {
  const cleaned = raw.replace(/```(?:json)?/gi, "").replace(/```/g, "").trim();
  const start = cleaned.indexOf("{");
  if (start < 0) throw new Error("AI cavabında tapşırıq məlumatı tapılmadı. Yenidən cəhd et.");
  let depth = 0;
  let inString = false;
  let escaped = false;
  let end = -1;
  for (let i = start; i < cleaned.length; i++) {
    const char = cleaned[i];
    if (inString) {
      if (escaped) escaped = false;
      else if (char === "\\") escaped = true;
      else if (char === '"') inString = false;
      continue;
    }
    if (char === '"') inString = true;
    else if (char === "{") depth++;
    else if (char === "}" && --depth === 0) { end = i; break; }
  }
  if (end < 0) throw new Error("AI cavabı yarımçıq gəldi. Yenidən yarat.");
  const jsonText = escapeJsonControlCharacters(cleaned.slice(start, end + 1));
  let data: any;
  try { data = JSON.parse(jsonText); }
  catch { throw new Error("AI cavabının formatı düzgün deyil. Yenidən yarat düyməsini yoxla."); }
  if (!Array.isArray(data.questions) || data.questions.length !== expectedCount) throw new Error(`AI ${expectedCount} sual əvəzinə ${Array.isArray(data.questions) ? data.questions.length : 0} sual hazırladı. Yenidən yarat.`);
  const questions = data.questions.slice(0, 20).map((q: any) => ({
    question: String(q.question || ""),
    options: Array.isArray(q.options) ? q.options.slice(0, 4).map(String) : [],
    answer: Number(q.answer),
    explanation: String(q.explanation || "")
  }));
  const normalizedQuestions = questions.map((q: Question) => q.question.trim().toLocaleLowerCase());
  if (questions.some((q: Question) =>
    !q.question.trim() ||
    q.options.length !== 4 ||
    q.options.some(option => !option.trim()) ||
    new Set(q.options.map(option => option.trim().toLocaleLowerCase())).size !== 4 ||
    !Number.isInteger(q.answer) ||
    q.answer < 0 ||
    q.answer > 3 ||
    !q.explanation.trim()
  ) || new Set(normalizedQuestions).size !== questions.length) {
    throw new Error("Sualların formatı natamamdır və ya təkrarlanır. Yenidən yarat.");
  }
  return { title: String(data.title || "XYRIN TAPŞIRIQ TOPLUSU"), level: String(data.level || "Fərdi"), passage: data.passage ? String(data.passage) : undefined, questions };
}

export default function XyrinAcademy() {
  const [subject, setSubject] = useState<(typeof SUBJECTS)[number]>("Azərbaycan dili");
  const [level, setLevel] = useState("9-cu sinif");
  const [topic, setTopic] = useState(TOPIC_CATALOG["Azərbaycan dili"][0]); 
  const [customTopic, setCustomTopic] = useState("");
  const [questionStyle, setQuestionStyle] = useState<QuestionStyle>("mixed");
  const [mode, setMode] = useState<Mode>("practice");
  const [count, setCount] = useState("10");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [set, setSet] = useState<GeneratedSet | null>(null);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [revealed, setRevealed] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const requestController = useRef<AbortController | null>(null);

  // Wake Render's free instance while the learner chooses a subject.
  useEffect(() => {
    if (!CORE) return;
    const controller = new AbortController();
    fetch(CORE + "/healthz", { cache: "no-store", signal: controller.signal }).catch(() => undefined);
    return () => controller.abort();
  }, []);
  const score = useMemo(() => set ? set.questions.reduce((n, q, i) => n + (answers[i] === q.answer ? 1 : 0), 0) : 0, [set, answers]);

  async function generate() {
    requestController.current?.abort();
    const controller = new AbortController();
    requestController.current = controller;
    setBusy(true); setError(""); setSet(null); setAnswers({}); setRevealed(false); stopAudio();
    const isListening = mode === "listening";
    const styleInstructions: Record<QuestionStyle, string> = {
      mixed: "Müxtəlif formatları balanslı qarışdır: bilik yoxlaması, mətn üzrə anlama, real həyat situasiyası, məntiqi təhlil və praktik tətbiq. Fənnə uyğun olmayan formatı məcbur etmə.",
      test: "Klassik testlər: anlayış, termin, qayda, fakt və mövzunun mənimsənilməsini yoxla.",
      reading: `Mətn üzrə anlama sualları yarat. passage sahəsində ${contentLanguage(subject).name} dilində orijinal mətn ver; suallar həmin mətndəki məlumat, nəticə çıxarma və əsas fikir üzərində qurulsun.`,
      scenario: "Realistik situasiyalar qur; şagird vəziyyəti təhlil edib düzgün qərar, izah və ya həll yolunu seçsin.",
      reasoning: "Səbəb-nəticə, müqayisə, məntiqi təhlil və çoxmərhələli düşünmə tələb edən suallar yarat.",
      application: "Biliklərin praktik tətbiqini yoxla; fənnə uyğun gündəlik həyat, laboratoriya, hesablama, xəritə, kod və ya problem həlli nümunələrindən istifadə et."
    };
    const language = isListening ? contentLanguage("İngilis dili") : contentLanguage(subject);
    const selectedTopic = customTopic.trim() || topic;
    const languageRule = language.name === "Azərbaycan dili"
      ? "Bütün yaradılmış mətnlər Azərbaycan dilində olsun."
      : `BÜTÜN YARADILMIŞ MƏZMUN TAMAMİLƏ ${language.name.toUpperCase()} DİLİNDƏ OLMALIDIR: title, passage, sual cümlələri, cavab variantları, situasiyalar və izahlar. Azərbaycan dilində sual və ya izah yazma. Dilin təbii qrammatikasından və həmin dilə aid terminologiyadan istifadə et.`;
    const prompt = isListening
      ? "İngilis dili üzrə CEFR " + level + " səviyyəsində dinləmə tapşırığı yarat. " + languageRule + " Passage təbii ingilis dilində, 100-160 söz olsun. " + (count === "10" ? 5 : Number(count)) + " çoxseçimli anlama sualı yarat; suallara əsas fikir, konkret detal, nəticə çıxarma və danışanın məqsədini daxil et. JSON açarları title, level, passage, questions. Hər sualda question, dəqiq dörd options, answer (0-3 arası indeks) və ingilis dilində qısa explanation olsun. Yalnız JSON qaytar, markdown yazma."
      : "Fənn: " + subject + ". " + (selectedTopic ? "Mövzu: " + selectedTopic + ". YALNIZ bu mövzu üzrə suallar hazırla; başqa mövzulara keçmə. " : "") + "Səviyyə: " + level + ". " + count + " orijinal çoxseçimli sual yarat. " + languageRule + " Seçilmiş format: " + styleInstructions[questionStyle] + " Hər sualın dörd variantı dolu və bir-birindən fərqli olsun; yalnız bir dəqiq düzgün cavab seçilsin. Suallar və variantlar bir-birini təkrarlamasın. Hər cavaba qısa, faktiki izah əlavə et. Mətn üzrə formatda passage sahəsində " + language.name + " dilində mətn ver və sualları həmin mətnə bağla. Situasiya suallarında konkret kontekst və qərarvermə tələb et. Riyaziyyat, fizika və kimyada hesablamalar yoxlanıla bilən olsun; tarix və coğrafiyada faktları uydurma. Fənnə uyğun terminologiya, fakt, işarələmə və nümunələrdən istifadə et. JSON açarları title, level, passage, questions olsun. Hər sualda question, dəqiq dörd options, answer (0-3 arası indeks) və " + language.name + " dilində qısa explanation olsun. YALNIZ JSON qaytar, markdown yazma.";

    try {
      const expectedCount = isListening ? (count === "10" ? 5 : Number(count)) : Number(count);
      let generated: GeneratedSet | null = null;
      let lastFailure: unknown = null;
      // One automatic recovery attempt protects the learner from transient truncation or malformed JSON.
      for (let attempt = 0; attempt < 2 && !generated; attempt++) {
        const retryInstruction = attempt === 0
          ? ""
          : "\nƏVVƏLKİ CƏHD TAMAMLANMADI. İndi daha yığcam, lakin bütün tələb olunan sualları ehtiva edən JSON yarat. Hər izahı maksimum 1 cümlə saxla. JSON-u son bağlanan mötərizəyədək tam bitir. Yalnız JSON qaytar.";
        const response = await fetch(CORE + "/v1/public-chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          cache: "no-store",
          signal: controller.signal,
          body: JSON.stringify({ prompt: prompt + retryInstruction + " Output JSON only." })
        });
        if (!response.ok) {
          const failureText = await response.text();
          let failure: any = {};
          try { failure = parseJsonResponse(failureText); } catch { /* Keep the safe fallback error below. */ }
          const detail = typeof failure.error === "string" ? failure.error : "";
          if (response.status === 429) throw new Error("Sorğular çox sıxdır. Bir az sonra yenidən yoxla.");
          lastFailure = new Error(detail || "AI xidmətinə qoşulmaq mümkün olmadı.");
          if (attempt === 0 && [502, 503, 504].includes(response.status)) continue;
          throw lastFailure;
        }
        const responseText = await response.text();
        const data = parseJsonResponse(responseText);
        try {
          generated = extractJson(data.content || "", expectedCount);
        } catch (error) {
          lastFailure = error;
        }
      }
      if (!generated) throw lastFailure instanceof Error ? lastFailure : new Error("AI cavabı tamamlaya bilmədi. Bir daha yoxla.");
      setSet(generated);
    } catch (e) {
      if (!(e instanceof DOMException && e.name === "AbortError")) setError(e instanceof Error ? e.message : "Naməlum xəta baş verdi.");
    } finally {
      if (requestController.current === controller) {
        requestController.current = null;
        setBusy(false);
      }
    }
  }

  function stopAudio() { if ("speechSynthesis" in window) window.speechSynthesis.cancel(); setSpeaking(false); }
  function playAudio() {
    if (!set?.passage || !("speechSynthesis" in window)) { setError("Bu brauzer mətni səsləndirməyi dəstəkləmir."); return; }
    if (speaking) { stopAudio(); return; }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(set.passage);
    utterance.lang = contentLanguage(mode === "listening" ? "İngilis dili" : subject).speech; utterance.rate = 0.88;
    utterance.onend = () => setSpeaking(false); utterance.onerror = () => setSpeaking(false);
    setSpeaking(true); window.speechSynthesis.speak(utterance);
  }

  return <main className="academy-page">
    <header className="academy-top"><a href="/" className="academy-brand"><span className="academy-mark">X</span><span>XYRIN <small>AKADEMİYA / ÖYRƏNMƏ SİSTEMİ</small></span></a><span className="academy-status"><i/> ÇOXDİLLİ SUAL MÜHƏRRİKİ</span></header>
    <section className="academy-hero"><div className="academy-orbit"><BookOpen size={29}/></div><div className="academy-eyebrow">XYRIN EMPIRE · BİLİK ŞÖBƏSİ</div><h1>Biliklərini<br/><em>inkişaf etdir.</em></h1><p>Fənnini və sual formatını seç. Dil fənlərində tapşırıqlar həmin dilin özündə yaradılır.</p></section>
    <section className="academy-workspace">
      <div className="academy-config">
        <div className="academy-section-label"><Sparkles size={15}/> AĞILLI TAPŞIRIQ YARADICISI</div>
        <div className="academy-field"><label>ÖYRƏNMƏ MODU</label><div className="academy-mode-grid">
          <button className={mode==="practice"?"active":""} onClick={()=>{setMode("practice");stopAudio();}}><BookOpen/> Məşq</button>
          <button className={mode==="listening"?"active":""} onClick={()=>{setMode("listening");setSubject("İngilis dili");stopAudio();}}><Headphones/> İngilis dili — dinləmə</button>
        </div></div>
        {mode==="practice"&&<div className="academy-field"><label>FƏNN</label><select value={subject} onChange={e=>{const next=e.target.value as typeof subject;setSubject(next);setTopic(TOPIC_CATALOG[next]?.[0]||"");setCustomTopic("");}}>{SUBJECTS.map(s=><option key={s}>{s}</option>)}</select></div>}
        {mode==="practice"&&TOPIC_CATALOG[subject]&&<div className="academy-field academy-topic-field"><label>MÖVZU SEÇ — {subject.toLocaleUpperCase("az-AZ")}</label><select value={topic} onChange={e=>{setTopic(e.target.value);setCustomTopic("");}}>{TOPIC_CATALOG[subject].map(t=><option key={t} value={t}>{t}</option>)}</select><input aria-label="Öz mövzunu yaz" value={customTopic} onChange={e=>setCustomTopic(e.target.value)} placeholder="Və ya başqa mövzunu özün yaz..." /><small>Seçdiyin mövzu üzrə ayrıca suallar hazırlanacaq.</small></div>}
        <div className="academy-field"><label>{mode==="listening"?"İNGİLİS DİLİ SƏVİYYƏSİ":"ÇƏTİNLİK SƏVİYYƏSİ"}</label><select value={level} onChange={e=>setLevel(e.target.value)}>{(mode==="listening"?["A1","A2","B1","B2","C1"]:["Başlanğıc","Orta","Yüksək","9-cu sinif"]).map(x=><option key={x}>{x}</option>)}</select></div>
        {mode==="practice"&&<><div className="academy-field"><label>SUAL FORMATLARI</label><select value={questionStyle} onChange={e=>setQuestionStyle(e.target.value as QuestionStyle)}><option value="mixed">Qarışıq — bütün uyğun növlər</option><option value="test">Klassik test</option><option value="reading">Mətn üzrə suallar</option><option value="scenario">Situasiya və qərarvermə</option><option value="reasoning">Məntiqi təhlil</option><option value="application">Praktik tətbiq</option></select></div><div className="academy-field"><label>SUALLARIN SAYI</label><select value={count} onChange={e=>setCount(e.target.value)}><option value="5">5 sual</option><option value="10">10 sual</option><option value="15">15 sual</option><option value="20">20 sual</option></select></div></>}
        <button className="academy-generate" onClick={generate} disabled={busy}>{busy?<LoaderCircle className="spin"/>:<Sparkles/>}{busy?"AI hazırlayır...":"Yeni tapşırıqlar yarat"}<ArrowRight/></button>
        {error&&<div className="academy-error">{error}</div>}
        <p className="academy-footnote">Suallar hər sorğuda AI tərəfindən yenidən yaradılır. Dil fənlərində suallar, mətnlər və izahlar seçilmiş dildə olur.</p>
      </div>
      <div className="academy-results">
        {!set&&!busy&&<div className="academy-empty"><div><AudioLines size={32}/></div><h2>Yeni bilik səyahətinə başla</h2><p>Soldan fənni və səviyyəni seç, sonra AI-dan fərdi tapşırıq yaratmasını istə.</p><span>XYRIN İNTELLEKTİ / AKADEMİYA</span></div>}
        {busy&&<div className="academy-empty"><LoaderCircle className="spin" size={34}/><h2>Tapşırıqlar hazırlanır</h2><p>AI yeni və fərqli suallar tərtib edir...</p></div>}
        {set&&!busy&&<div className="academy-set">
          <div className="academy-set-head"><div><span className="academy-eyebrow">XYRIN AI TƏRƏFİNDƏN YARADILIB</span><h2>{set.title}</h2><p>{set.level} · {set.questions.length} sual</p></div><button onClick={generate} title="Yeni suallar yarat"><RefreshCw size={16}/> Yenilə</button></div>
          {mode==="listening"&&set.passage&&<div className="academy-listening"><div className="academy-listening-head"><span><Headphones size={17}/> DİNLƏMƏ MƏTNİ</span><button onClick={playAudio}>{speaking?<Pause/>:<Play/>}{speaking?"Dayandır":"Dinlə"}</button></div><p>{set.passage}</p><small><Volume2 size={13}/> İngilis dili · ABŞ tələffüzü · 0.88×</small></div>}
          {mode==="practice"&&set.passage&&<div className="academy-listening"><div className="academy-listening-head"><span><BookOpen size={17}/> MƏTN / TAPŞIRIQ KONTEKSTİ</span></div><p>{set.passage}</p></div>}<div className="academy-question-list">{set.questions.map((q,i)=><article className="academy-question" key={i}><div className="academy-question-title"><span>{String(i+1).padStart(2,"0")}</span><h3>{q.question}</h3></div><div className="academy-options">{q.options.map((option,j)=><button key={j} disabled={revealed} className={answers[i]===j?"selected":revealed&&q.answer===j?"correct":revealed&&answers[i]===j?"incorrect":""} onClick={()=>setAnswers(prev=>({...prev,[i]:j}))}><b>{String.fromCharCode(65+j)}</b>{option}{revealed&&q.answer===j&&<CheckCircle2/>}</button>)}</div>{revealed&&<div className="academy-explanation"><b>{answers[i]===q.answer?"DÜZGÜN":"DOĞRU CAVAB: "+String.fromCharCode(65+q.answer)}</b><p>{q.explanation}</p></div>}</article>)}</div>
          <div className="academy-submit"><span>{Object.keys(answers).length}/{set.questions.length} cavab seçilib</span>{!revealed?<button onClick={()=>setRevealed(true)} disabled={Object.keys(answers).length!==set.questions.length}>Nəticəni yoxla <ArrowRight/></button>:<><strong>{score}/{set.questions.length} düzgün</strong><button onClick={generate}><RefreshCw/> Yeni suallar</button></>}</div>
          {revealed&&<button className="academy-reset" onClick={()=>{setAnswers({});setRevealed(false);}}>Yenidən cavabla</button>}
        </div>}
      </div>
    </section>
    <footer className="academy-footer"><span>XYRIN EMPIRE / ACADEMY</span><span>BİLİK HƏR ŞEYİN ƏSASIDIR.</span></footer>
  </main>;
}
