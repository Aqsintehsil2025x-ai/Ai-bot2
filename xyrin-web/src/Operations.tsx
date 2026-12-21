import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Activity, AlertCircle, ArrowDownRight, ArrowUpRight, BrainCircuit, CheckCircle2, CircleDot, Cpu, Database, Globe2, RadioTower, RefreshCw, Search, ShieldCheck, Sparkles, Workflow, Zap } from "lucide-react";
import "./operations.css";

const CORE = "https://xyrin-agent-core-5wk7.onrender.com";
const DISCORD = "https://xyrin-agent-discord.aqsin-tehsil2025x.workers.dev/health";
type Health = "checking" | "online" | "offline" | "unknown";
type EventItem = { id: number; time: string; kind: "success" | "warning" | "info"; title: string; detail: string };
type Snapshot = { core: Health; discord: Health; nvidia: Health; latency: number | null; modelCount: number | null; checked: string };

function stateLabel(value: Health) {
  return value === "online" ? "ONLINE" : value === "offline" ? "OFFLINE" : value === "checking" ? "CHECKING" : "NOT VERIFIED";
}
function Dot({ state }: { state: Health }) {
  return <i className={"op-dot " + state} />;
}

export default function Operations() {
  const [snapshot, setSnapshot] = useState<Snapshot>({ core: "checking", discord: "checking", nvidia: "unknown", latency: null, modelCount: null, checked: "" });
  const [events, setEvents] = useState<EventItem[]>([]);
  const [busy, setBusy] = useState(false);
  const inFlight = useRef(false);
  const [selected, setSelected] = useState("core");
  const [filter, setFilter] = useState("");
  const addEvent = useCallback((kind: EventItem["kind"], title: string, detail: string) => {
    setEvents(old => [{ id: Date.now() + Math.random(), time: new Date().toLocaleTimeString("tr-TR"), kind, title, detail }, ...old].slice(0, 30));
  }, []);

  const refresh = useCallback(async () => {
    if (inFlight.current) return;
    inFlight.current = true;
    setBusy(true);
    const start = performance.now();
    const [coreResult, discordResult, nvidiaResult] = await Promise.allSettled([
      fetch(CORE + "/healthz", { cache: "no-store", signal: AbortSignal.timeout(9000) }),
      fetch(DISCORD, { cache: "no-store", signal: AbortSignal.timeout(9000) }),
      fetch(CORE + "/v1/nvidia/models", { cache: "no-store", signal: AbortSignal.timeout(12000) })
    ]);
    const latency = Math.round(performance.now() - start);
    let core: Health = "offline", discord: Health = "offline", nvidia: Health = "unknown", modelCount: number | null = null;
    if (coreResult.status === "fulfilled" && coreResult.value.ok) {
      core = "online";
      const payload = await coreResult.value.json().catch(() => null);
      if (payload?.discord_gateway_connected === true) discord = "online";
      addEvent("success", "Core yanıt verdi", "GET /healthz · HTTP " + coreResult.value.status);
    } else {
      addEvent("warning", "Core yoxlaması uğursuz oldu", coreResult.status === "fulfilled" ? "HTTP " + coreResult.value.status : "Bağlantı və ya timeout xətası");
    }
    if (discordResult.status === "fulfilled" && discordResult.value.ok) {
      const data = await discordResult.value.json().catch(() => null);
      discord = data?.connected === true || data?.discord_gateway_connected === true || data?.status === "online" ? "online" : discord === "online" ? "online" : "unknown";
      addEvent(discord === "online" ? "success" : "info", "Discord gateway yoxlandı", "Worker health endpoint cavab verdi; gateway vəziyyəti " + stateLabel(discord));
    } else {
      discord = "offline";
      addEvent("warning", "Discord Worker cavab vermədi", "Health endpoint əlçatan deyil");
    }
    if (nvidiaResult.status === "fulfilled" && nvidiaResult.value.ok) {
      const data = await nvidiaResult.value.json().catch(() => null);
      const models = Array.isArray(data) ? data : Array.isArray(data?.data) ? data.data : Array.isArray(data?.models) ? data.models : [];
      const count = models.length;
      modelCount = count;
      nvidia = count > 0 ? "online" : "unknown";
      addEvent(nvidia === "online" ? "success" : "info", "NVIDIA model kataloqu yoxlandı", count + " model qaytarıldı");
    } else {
      nvidia = "offline";
      addEvent("warning", "NVIDIA kataloqu əlçatan deyil", nvidiaResult.status === "fulfilled" ? "HTTP " + nvidiaResult.value.status : "Şəbəkə xətası");
    }
    setSnapshot({ core, discord, nvidia, latency, modelCount, checked: new Date().toLocaleTimeString("tr-TR") });
    setBusy(false);
    inFlight.current = false;
  }, [addEvent]);

  useEffect(() => { void refresh(); const id = window.setInterval(() => void refresh(), 45000); return () => window.clearInterval(id); }, [refresh]);
  const visibleEvents = useMemo(() => events.filter(e => (e.title + " " + e.detail).toLowerCase().includes(filter.toLowerCase())), [events, filter]);
  const nodes = [
    { id: "core", name: "XYRIN CORE", sub: "Render · Rust API", state: snapshot.core, icon: Cpu, x: 50, y: 49 },
    { id: "discord", name: "DISCORD GATEWAY", sub: "Cloudflare Worker", state: snapshot.discord, icon: RadioTower, x: 17, y: 23 },
    { id: "nvidia", name: "NVIDIA NIM", sub: snapshot.modelCount === null ? "Model catalogue" : snapshot.modelCount + " models listed", state: snapshot.nvidia, icon: Zap, x: 83, y: 23 },
    { id: "gemini", name: "GEMINI", sub: "Server-side provider", state: "unknown" as Health, icon: Sparkles, x: 83, y: 76 },
    { id: "archive", name: "KNOWLEDGE ARCHIVE", sub: "Browser-local storage", state: "unknown" as Health, icon: Database, x: 17, y: 76 }
  ];
  const selectedNode = nodes.find(n => n.id === selected) || nodes[0];

  return <main className="operations-page">
    <header className="op-header">
      <div><div className="op-eyebrow"><CircleDot size={13}/> XYRIN EMPIRE / OPERATIONS</div><h1>Operations <em>Center</em></h1><p>Servislər, AI provayderləri və əməliyyat axını üçün vahid müşahidə paneli.</p></div>
      <button className="op-refresh" onClick={() => void refresh()} disabled={busy}><RefreshCw size={15} className={busy ? "op-spinning" : ""}/>{busy ? "Yoxlanılır..." : "Sistemi yoxla"}</button>
    </header>

    <section className="op-metrics">
      <article className="op-metric"><span>CORE API</span><b><Dot state={snapshot.core}/>{stateLabel(snapshot.core)}</b><small>Rust · Render</small></article>
      <article className="op-metric"><span>DISCORD</span><b><Dot state={snapshot.discord}/>{stateLabel(snapshot.discord)}</b><small>Cloudflare Worker</small></article>
      <article className="op-metric"><span>NVIDIA CATALOGUE</span><b><Dot state={snapshot.nvidia}/>{snapshot.modelCount === null ? stateLabel(snapshot.nvidia) : snapshot.modelCount + " MODELS"}</b><small>Server-side API check</small></article>
      <article className="op-metric"><span>ROUND-TRIP CHECK</span><b>{snapshot.latency === null ? "—" : snapshot.latency + " ms"}</b><small>Browser-to-services · {snapshot.checked || "Waiting"}</small></article>
    </section>

    <section className="op-section">
      <div className="op-section-head"><div><div className="op-eyebrow">01 / NETWORK TOPOLOGY</div><h2>Empire <em>Network</em></h2></div><span className="op-live-tag"><i/> LIVE CHECKS · 45 SEC</span></div>
      <div className="op-network-layout">
        <div className="op-network-map">
          <svg className="op-network-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <defs><linearGradient id="opLine"><stop stopColor="#8c65cf" stopOpacity=".15"/><stop offset=".5" stopColor="#c7a5ff" stopOpacity=".9"/><stop offset="1" stopColor="#8c65cf" stopOpacity=".15"/></linearGradient></defs>
            <path d="M17 23 L50 49 L83 23 M50 49 L83 76 M50 49 L17 76" fill="none" stroke="url(#opLine)" strokeWidth=".35" strokeDasharray="1.4 1.4"/>
            <circle cx="50" cy="49" r="13" fill="none" stroke="#a78bfa" strokeOpacity=".22" strokeWidth=".3"><animate attributeName="r" values="11;17;11" dur="5s" repeatCount="indefinite"/></circle>
          </svg>
          {nodes.map(node => { const Icon = node.icon; return <button key={node.id} className={"op-node " + (selected === node.id ? "selected" : "")} style={{ left: node.x + "%", top: node.y + "%" }} onClick={() => setSelected(node.id)}>
            <span className="op-node-icon"><Icon size={18}/><Dot state={node.state}/></span><b>{node.name}</b><small>{node.sub}</small>
          </button>; })}
          <div className="op-map-caption">TOPOLOGY VIEW · SERVICE STATES ARE LIVE WHERE CHECKS EXIST</div>
        </div>
        <aside className="op-node-detail"><div className="op-eyebrow">SELECTED NODE</div><h3>{selectedNode.name}</h3><p>{selectedNode.sub}</p><div className="op-detail-state"><Dot state={selectedNode.state}/>{stateLabel(selectedNode.state)}</div><div className="op-detail-note">{selectedNode.id === "gemini" ? "Gemini credentials are kept server-side. This browser does not inspect or expose provider secrets." : selectedNode.id === "archive" ? "Archive entries are stored in this browser only; they are not a shared database." : selectedNode.id === "nvidia" ? "The catalogue endpoint is checked without exposing the NVIDIA API key." : "This state is based on an actual HTTP health check from this page."}</div><a href={selectedNode.id === "discord" ? "https://xyrin-agent-discord.aqsin-tehsil2025x.workers.dev/health" : CORE + "/healthz"} target="_blank" rel="noreferrer">Open health endpoint <ArrowUpRight size={13}/></a></aside>
      </div>
    </section>

    <section className="op-section">
      <div className="op-section-head"><div><div className="op-eyebrow">02 / NEURAL CORE</div><h2>Parallel <em>Intelligence</em></h2></div><span className="op-live-tag">DUAL-PROVIDER ARCHITECTURE</span></div>
      <div className="op-neural-grid">
        <article className="op-neural-card gemini"><div className="op-neural-top"><span><Sparkles size={17}/> GEMINI</span><small>PRIMARY / FALLBACK</small></div><div className="op-neural-orb"><span>G</span><i/><i/><i/></div><h3>Reasoning Stream</h3><p>Gemini cavab axını mövcud Core konfiqurasiyası ilə idarə olunur. Provayderin real işləkliyi bu paneldən ayrıca təsdiqlənmir.</p><span className="op-unverified"><Dot state="unknown"/> PROVIDER STATE NOT EXPOSED</span></article>
        <div className="op-neural-sync"><div className="op-sync-line"/><Workflow size={21}/><b>PARALLEL ORCHESTRATION</b><small>Core coordinates provider calls</small><div className="op-sync-line"/></div>
        <article className="op-neural-card nvidia"><div className="op-neural-top"><span><Cpu size={17}/> NVIDIA NIM</span><small>MODEL CATALOGUE</small></div><div className="op-neural-orb"><span>N</span><i/><i/><i/></div><h3>Inference Stream</h3><p>{snapshot.modelCount === null ? "Model kataloqu hələ yoxlanılmayıb." : snapshot.modelCount + " model kataloq endpoint-indən alındı."} Seçilmiş modelin inference uğuru ayrıca sorğu zamanı ölçülür.</p><span className={"op-unverified " + (snapshot.nvidia === "online" ? "is-online" : "")}><Dot state={snapshot.nvidia}/> {snapshot.nvidia === "online" ? "CATALOGUE REACHABLE" : "CATALOGUE NOT VERIFIED"}</span></article>
      </div>
      <div className="op-note"><ShieldCheck size={15}/> Bu vizuallaşdırma paralel arxitekturanı göstərir; model işləmə müddətləri və token sayları yalnız backend telemetry əlavə ediləndə göstəriləcək.</div>
    </section>

    <section className="op-section">
      <div className="op-section-head"><div><div className="op-eyebrow">03 / MISSION GRAPH</div><h2>Research <em>Pipeline</em></h2></div><span className="op-live-tag">WORKFLOW BLUEPRINT</span></div>
      <div className="op-mission-graph">
        {[["01","Discover","Sorğunu və məqsədi müəyyən et",Search],["02","Collect","Mənbələri topla",Globe2],["03","Evaluate","Etibarlılığı müqayisə et",ShieldCheck],["04","Synthesize","Nəticələri birləşdir",BrainCircuit]].map(([num,title,desc,Icon]: any,i) => <div className="op-graph-step" key={num}><div className="op-graph-index">{num}</div><Icon size={19}/><b>{title}</b><small>{desc}</small>{i < 3 && <ArrowDownRight className="op-graph-arrow" size={17}/>}</div>)}
      </div>
      <div className="op-note"><Activity size={15}/> Bu qraf iş axınının mərhələlərini təsvir edir. Hələ missiya icrasının hər addımını backend-dən izləyən event API-si deyil.</div>
    </section>

    <section className="op-section">
      <div className="op-section-head"><div><div className="op-eyebrow">04 / INTELLIGENCE FEED</div><h2>Live <em>Events</em></h2></div><span className="op-live-tag"><i/> THIS BROWSER SESSION</span></div>
      <div className="op-feed-tools"><label><Search size={15}/><input value={filter} onChange={e => setFilter(e.target.value)} placeholder="Hadisələrdə axtar..."/></label><button onClick={() => setEvents([])}>Jurnalı təmizlə</button></div>
      <div className="op-feed">{visibleEvents.length ? visibleEvents.map(event => <article key={event.id} className={"op-event " + event.kind}><span className="op-event-icon">{event.kind === "success" ? <CheckCircle2 size={15}/> : event.kind === "warning" ? <AlertCircle size={15}/> : <Activity size={15}/>}</span><time>{event.time}</time><div><b>{event.title}</b><small>{event.detail}</small></div></article>) : <div className="op-feed-empty">Hadisə yoxdur. “Sistemi yoxla” düyməsi ilə yeni yoxlama başlat.</div>}</div>
      <div className="op-feed-foot">Jurnal yalnız bu səhifənin cari brauzer sessiyasında yaradılan yoxlama hadisələrini saxlayır; Render server loglarını əvəz etmir.</div>
    </section>
  </main>;
}
