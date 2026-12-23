import { useMemo, useState } from "react";
import { ArrowRight, AudioLines, BookOpen, CheckCircle2, Headphones, LoaderCircle, Pause, Play, RefreshCw, Sparkles, Volume2 } from "lucide-react";
import "./academy.css";

type Mode = "practice" | "listening";
type Question = { question: string; options: string[]; answer: number; explanation: string };
type GeneratedSet = { title: string; level: string; passage?: string; questions: Question[] };
const CORE = window.location.hostname === "xyrin-empire-web.onrender.com" ? "https://xyrin-agent-core-5wk7.onrender.com" : "";
const SUBJECTS = [
  "English", "Azərbaycan dili", "Riyaziyyat", "Ümumi bilik",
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

function extractJson(raw: string): GeneratedSet {
  const cleaned = raw.replace(/```(?:json)?/gi, "").replace(/```/g, "").trim();
  const start = cleaned.indexOf("{");
  if (start < 0) throw new Error("AI cavabında JSON tapılmadı. Yenidən cəhd et.");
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
  if (end < 0) throw new Error("AI JSON cavabı yarımçıq gəldi. Yenidən yarat.");
  const jsonText = escapeJsonControlCharacters(cleaned.slice(start, end + 1));
  let data: any;
  try { data = JSON.parse(jsonText); }
  catch { throw new Error("AI JSON formatını düzgün yaratmadı. Yenidən yarat düyməsini yoxla."); }
  if (!Array.isArray(data.questions) || data.questions.length < 3) throw new Error("AI kifayət qədər sual yaratmadı.");
  const questions = data.questions.slice(0, 10).map((q: any) => ({
    question: String(q.question || ""),
    options: Array.isArray(q.options) ? q.options.slice(0, 4).map(String) : [],
    answer: Number(q.answer),
    explanation: String(q.explanation || "")
  }));
  if (questions.some((q: Question) => !q.question || q.options.length !== 4 || !Number.isInteger(q.answer) || q.answer < 0 || q.answer > 3)) {
    throw new Error("Yaradılan sualların formatı düzgün deyil. Yenidən yarat.");
  }
  return { title: String(data.title || "XYRIN PRACTICE SET"), level: String(data.level || "Custom"), passage: data.passage ? String(data.passage) : undefined, questions };
}

export default function XyrinAcademy() {
  const [subject, setSubject] = useState<(typeof SUBJECTS)[number]>("English");
  const [level, setLevel] = useState("B1");
  const [mode, setMode] = useState<Mode>("practice");
  const [count, setCount] = useState("10");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [set, setSet] = useState<GeneratedSet | null>(null);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [revealed, setRevealed] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const score = useMemo(() => set ? set.questions.reduce((n, q, i) => n + (answers[i] === q.answer ? 1 : 0), 0) : 0, [set, answers]);

  async function generate() {
    setBusy(true); setError(""); setSet(null); setAnswers({}); setRevealed(false); stopAudio();
    const isListening = mode === "listening";
    const prompt = isListening
      ? `Create an original English listening exercise for CEFR ${level}. Return ONLY valid JSON with keys title, level, passage, questions. passage must be a natural spoken English passage of 100-160 words. questions must contain ${count === "10" ? 5 : 3} multiple-choice comprehension questions, each with question, exactly four options, answer as zero-based integer 0-3, and a short explanation. Use varied details, inference and gist. Ensure the correct answer is unambiguous. Do not include markdown.`
      : `Create ${count} original multiple-choice practice questions for subject "${subject}" at level ${level}. Return ONLY valid JSON with keys title, level, questions. Each question must have question, exactly four options, answer as zero-based integer 0-3, and a short explanation. Make questions varied and educational, avoid duplicates, and ensure exactly one unambiguous correct answer. Match terminology, facts, notation and examples to the selected subject and level. For maths, physics and chemistry, use clear notation and solvable values; for history and geography, use accurate dates and place names; for languages and literature, test grammar, vocabulary and comprehension. Keep explanations concise and educational. Do not include markdown.`;
    try {
      const response = await fetch(CORE + "/v1/public-chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ prompt: prompt + " Output JSON only." }) });
      if (!response.ok) throw new Error(response.status === 429 ? "AI sorğuları çox sıxdır. Bir az sonra yenidən yoxla." : "AI xidmətinə qoşulmaq mümkün olmadı.");
      const data = await response.json();
      setSet(extractJson(data.content || ""));
    } catch (e) { setError(e instanceof Error ? e.message : "Naməlum xəta baş verdi."); }
    finally { setBusy(false); }
  }

  function stopAudio() { if ("speechSynthesis" in window) window.speechSynthesis.cancel(); setSpeaking(false); }
  function playAudio() {
    if (!set?.passage || !("speechSynthesis" in window)) { setError("Bu brauzerdə mətnin səsləndirilməsi dəstəklənmir."); return; }
    if (speaking) { stopAudio(); return; }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(set.passage);
    utterance.lang = "en-US"; utterance.rate = 0.88;
    utterance.onend = () => setSpeaking(false); utterance.onerror = () => setSpeaking(false);
    setSpeaking(true); window.speechSynthesis.speak(utterance);
  }

  return <main className="academy-page">
    <header className="academy-top"><a href="/" className="academy-brand"><span className="academy-mark">X</span><span>XYRIN <small>ACADEMY / LEARNING SYSTEM</small></span></a><span className="academy-status"><i/> AI QUESTION ENGINE</span></header>
    <section className="academy-hero"><div className="academy-orbit"><BookOpen size={29}/></div><div className="academy-eyebrow">XYRIN EMPIRE · KNOWLEDGE DIVISION</div><h1>Learn beyond<br/><em>the limits.</em></h1><p>AI ilə yeni tapşırıqlar yarat, biliklərini yoxla və ingilis dilində listening məşqləri et.</p></section>
    <section className="academy-workspace">
      <div className="academy-config">
        <div className="academy-section-label"><Sparkles size={15}/> PRACTICE GENERATOR</div>
        <div className="academy-field"><label>ÖYRƏNMƏ MODU</label><div className="academy-mode-grid">
          <button className={mode==="practice"?"active":""} onClick={()=>{setMode("practice");setSubject("English");stopAudio();}}><BookOpen/> Practice</button>
          <button className={mode==="listening"?"active":""} onClick={()=>{setMode("listening");setSubject("English");stopAudio();}}><Headphones/> English Listening</button>
        </div></div>
        {mode==="practice"&&<div className="academy-field"><label>FƏNN</label><select value={subject} onChange={e=>setSubject(e.target.value as typeof subject)}>{SUBJECTS.map(s=><option key={s}>{s}</option>)}</select></div>}
        <div className="academy-field"><label>{mode==="listening"?"ENGLISH LEVEL":"ÇƏTİNLİK SƏVİYYƏSİ"}</label><select value={level} onChange={e=>setLevel(e.target.value)}>{(mode==="listening"?["A1","A2","B1","B2","C1"]:["Beginner","Intermediate","Advanced","Grade 9"]).map(x=><option key={x}>{x}</option>)}</select></div>
        {mode==="practice"&&<div className="academy-field"><label>SUALLARIN SAYI</label><select value={count} onChange={e=>setCount(e.target.value)}><option value="5">5 sual</option><option value="10">10 sual</option></select></div>}
        <button className="academy-generate" onClick={generate} disabled={busy}>{busy?<LoaderCircle className="spin"/>:<Sparkles/>}{busy?"AI hazırlayır...":"Yeni tapşırıqlar yarat"}<ArrowRight/></button>
        {error&&<div className="academy-error">{error}</div>}
        <p className="academy-footnote">Suallar hər sorğuda AI tərəfindən yenidən yaradılır. Cavabları göndərməzdən əvvəl özün düşün.</p>
      </div>
      <div className="academy-results">
        {!set&&!busy&&<div className="academy-empty"><div><AudioLines size={32}/></div><h2>Yeni bilik səyahətinə başla</h2><p>Soldan fənni və səviyyəni seç, sonra AI-dan fərdi tapşırıq yaratmasını istə.</p><span>XYRIN INTELLIGENCE / ACADEMY</span></div>}
        {busy&&<div className="academy-empty"><LoaderCircle className="spin" size={34}/><h2>Tapşırıqlar hazırlanır</h2><p>AI yeni və fərqli suallar tərtib edir...</p></div>}
        {set&&!busy&&<div className="academy-set">
          <div className="academy-set-head"><div><span className="academy-eyebrow">GENERATED BY XYRIN AI</span><h2>{set.title}</h2><p>{set.level} · {set.questions.length} sual</p></div><button onClick={generate} title="Yeni suallar yarat"><RefreshCw size={16}/> Yenilə</button></div>
          {mode==="listening"&&set.passage&&<div className="academy-listening"><div className="academy-listening-head"><span><Headphones size={17}/> LISTENING PASSAGE</span><button onClick={playAudio}>{speaking?<Pause/>:<Play/>}{speaking?"Dayandır":"Dinlə"}</button></div><p>{set.passage}</p><small><Volume2 size={13}/> English · US voice · 0.88×</small></div>}
          <div className="academy-question-list">{set.questions.map((q,i)=><article className="academy-question" key={i}><div className="academy-question-title"><span>{String(i+1).padStart(2,"0")}</span><h3>{q.question}</h3></div><div className="academy-options">{q.options.map((option,j)=><button key={j} disabled={revealed} className={answers[i]===j?"selected":revealed&&q.answer===j?"correct":revealed&&answers[i]===j?"incorrect":""} onClick={()=>setAnswers(prev=>({...prev,[i]:j}))}><b>{String.fromCharCode(65+j)}</b>{option}{revealed&&q.answer===j&&<CheckCircle2/>}</button>)}</div>{revealed&&<div className="academy-explanation"><b>{answers[i]===q.answer?"DÜZGÜN":"DOĞRU CAVAB: "+String.fromCharCode(65+q.answer)}</b><p>{q.explanation}</p></div>}</article>)}</div>
          <div className="academy-submit"><span>{Object.keys(answers).length}/{set.questions.length} cavab seçilib</span>{!revealed?<button onClick={()=>setRevealed(true)} disabled={Object.keys(answers).length!==set.questions.length}>Nəticəni yoxla <ArrowRight/></button>:<><strong>{score}/{set.questions.length} düzgün</strong><button onClick={generate}><RefreshCw/> Yeni suallar</button></>}</div>
          {revealed&&<button className="academy-reset" onClick={()=>{setAnswers({});setRevealed(false);}}>Yenidən cavabla</button>}
        </div>}
      </div>
    </section>
    <footer className="academy-footer"><span>XYRIN EMPIRE / ACADEMY</span><span>KNOWLEDGE IS THE FOUNDATION.</span></footer>
  </main>;
}
