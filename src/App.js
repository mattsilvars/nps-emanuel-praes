import { useState, useEffect } from "react";
import { supabase } from "./supabase";

// ─── Constants ───────────────────────────────────────────────────────────────

const ADMIN_PASSWORD = process.env.REACT_APP_ADMIN_PASSWORD || "admin123";

const DRIVER_QUESTIONS = [
  { id: "atendimento", label: "Atendimento", question: "Como avalia o nosso atendimento durante toda a obra (comunicação, agilidade e cordialidade)?" },
  { id: "prazo",       label: "Prazo",           question: "A obra foi entregue dentro do prazo combinado?" },
  { id: "qualidade",   label: "Qualidade",        question: "Como avalia a qualidade técnica do que foi entregue (acabamento, instalações, estrutura)?" },
  { id: "custo",       label: "Custo x Benefício",question: "O valor investido condiz com o resultado entregue?" },
  { id: "expectativa", label: "Expectativa",      question: "O resultado final atendeu ou superou as suas expectativas?" },
];

const RATINGS     = ["Ruim", "Regular", "Bom", "Excelente"];
const RATING_COLOR = { Ruim: "#e74c3c", Regular: "#e67e22", Bom: "#3498db", Excelente: "#27ae60" };
const RATING_SCORE = { Ruim: 0, Regular: 1, Bom: 2, Excelente: 3 };

function npsCategory(score) {
  if (score >= 9) return { label: "Promotor",  color: "#27ae60" };
  if (score >= 7) return { label: "Neutro",    color: "#e67e22" };
  return           { label: "Detrator",  color: "#e74c3c" };
}

// ─── Shared UI ────────────────────────────────────────────────────────────────

const inputStyle = {
  width: "100%", padding: "13px 14px", borderRadius: 10,
  border: "1.5px solid #ddd", fontSize: 14, color: "#333",
  fontFamily: "inherit", outline: "none", boxSizing: "border-box", background: "#fafafa",
};

function PrimaryBtn({ onClick, disabled, loading, children }) {
  return (
    <button onClick={onClick} disabled={disabled || loading} style={{
      width: "100%", padding: "15px", borderRadius: 12, border: "none",
      background: disabled || loading ? "#e0e0e0" : "#F5C100",
      color: disabled || loading ? "#aaa" : "#1a1a1a",
      fontSize: 15, fontWeight: 700,
      cursor: disabled || loading ? "default" : "pointer",
      transition: "all 0.2s", fontFamily: "inherit",
    }}>
      {loading ? "Aguarde..." : children}
    </button>
  );
}

function ProgressBar({ step, total }) {
  return (
    <div style={{ padding: "14px 24px 20px" }}>
      <div style={{ height: 4, background: "#f0f0f0", borderRadius: 2 }}>
        <div style={{ height: 4, background: "#F5C100", borderRadius: 2, width: `${(step / total) * 100}%`, transition: "width 0.35s ease" }} />
      </div>
      <p style={{ fontSize: 11, color: "#bbb", marginTop: 5, textAlign: "right" }}>Etapa {step} de {total}</p>
    </div>
  );
}

function LogoHeader() {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
      <svg width="28" height="28" viewBox="0 0 40 40" fill="none">
        <circle cx="20" cy="20" r="17" stroke="#F5C100" strokeWidth="2.5" fill="none"/>
        <line x1="11" y1="14" x2="29" y2="14" stroke="#F5C100" strokeWidth="2.2"/>
        <line x1="11" y1="20" x2="29" y2="20" stroke="#F5C100" strokeWidth="2.2"/>
        <line x1="11" y1="26" x2="29" y2="26" stroke="#F5C100" strokeWidth="2.2"/>
      </svg>
      <div>
        <div style={{ fontFamily: "Georgia, serif", fontWeight: 700, fontSize: 15, color: "#fff", lineHeight: 1.1 }}>
          emanuel <span style={{ color: "#F5C100" }}>praes</span>
        </div>
        <div style={{ fontSize: 8, color: "#888", letterSpacing: 1.2, textTransform: "uppercase" }}>inteligência em engenharia</div>
      </div>
    </div>
  );
}

// ─── Form ─────────────────────────────────────────────────────────────────────

function FormView() {
  const [step, setStep]           = useState(0);
  const [fading, setFading]       = useState(false);
  const [npsScore, setNpsScore]   = useState(null);
  const [drivers, setDrivers]     = useState({});
  const [openGood, setOpenGood]   = useState("");
  const [openImprove, setOpenImprove] = useState("");
  const [obra, setObra]           = useState("");
  const [clientName, setClientName] = useState("");
  const [loading, setLoading]     = useState(false);
  const [done, setDone]           = useState(false);
  const [error, setError]         = useState("");

  const TOTAL = 4;
  const next  = () => { setFading(true); setTimeout(() => { setStep(s => s + 1); setFading(false); }, 180); };
  const setDriver = (id, val) => setDrivers(d => ({ ...d, [id]: val }));
  const allDrivers = DRIVER_QUESTIONS.every(q => drivers[q.id]);
  const cat = npsScore !== null ? npsCategory(npsScore) : null;

  const handleSubmit = async () => {
    setLoading(true);
    setError("");
    const { error } = await supabase.from("respostas").insert([{
      obra,
      cliente: clientName || "Anônimo",
      nps_score: npsScore,
      categoria: cat?.label,
      driver_atendimento: drivers.atendimento,
      driver_prazo:       drivers.prazo,
      driver_qualidade:   drivers.qualidade,
      driver_custo:       drivers.custo,
      driver_expectativa: drivers.expectativa,
      ponto_positivo:     openGood,
      ponto_melhoria:     openImprove,
    }]);
    setLoading(false);
    if (error) { setError("Erro ao salvar. Tente novamente."); return; }
    setDone(true);
  };

  if (done) return (
    <div style={{ textAlign: "center", padding: "60px 24px" }}>
      <div style={{ fontSize: 60, marginBottom: 16 }}>🏗️</div>
      <h2 style={{ fontFamily: "Georgia, serif", fontSize: 26, color: "#1a1a1a", marginBottom: 10 }}>Obrigado pelo seu feedback!</h2>
      <p style={{ color: "#666", fontSize: 15, maxWidth: 340, margin: "0 auto 28px" }}>
        Sua avaliação foi registrada. Ela nos ajuda a entregar obras cada vez melhores.
      </p>
      <div style={{ display: "inline-block", background: "#F5C100", borderRadius: 12, padding: "12px 24px", fontWeight: 700, color: "#1a1a1a" }}>
        Emanuel Praes — Inteligência em Engenharia
      </div>
    </div>
  );

  return (
    <div style={{ opacity: fading ? 0 : 1, transition: "opacity 0.18s" }}>

      {step === 0 && (
        <div style={{ textAlign: "center", padding: "44px 28px" }}>
          <h1 style={{ fontFamily: "Georgia, serif", fontSize: 24, fontWeight: 700, color: "#1a1a1a", marginBottom: 12, lineHeight: 1.35 }}>
            Como foi a sua experiência com a Emanuel Praes?
          </h1>
          <p style={{ color: "#666", fontSize: 14, maxWidth: 360, margin: "0 auto 32px", lineHeight: 1.6 }}>
            Responda algumas perguntas rápidas e nos ajude a continuar melhorando. Leva menos de 3 minutos.
          </p>
          <PrimaryBtn onClick={next}>Começar avaliação →</PrimaryBtn>
        </div>
      )}

      {step === 1 && (
        <div style={{ padding: "32px 24px" }}>
          <p style={{ fontSize: 11, color: "#F5C100", fontWeight: 700, textTransform: "uppercase", letterSpacing: 1.5, marginBottom: 10 }}>Pergunta principal</p>
          <h2 style={{ fontFamily: "Georgia, serif", fontSize: 19, color: "#1a1a1a", marginBottom: 8, lineHeight: 1.45 }}>
            Em uma escala de 0 a 10, qual a probabilidade de você recomendar a Emanuel Praes a um amigo ou familiar?
          </h2>
          <p style={{ fontSize: 12, color: "#999", marginBottom: 24 }}>0 = Jamais recomendaria &nbsp;·&nbsp; 10 = Com certeza recomendaria</p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: 7, marginBottom: 16 }}>
            {[0,1,2,3,4,5,6,7,8,9,10].map(n => {
              const sel = npsScore === n;
              const c   = n <= 6 ? "#e74c3c" : n <= 8 ? "#e67e22" : "#27ae60";
              return (
                <button key={n} onClick={() => setNpsScore(n)} style={{
                  padding: "13px 0", borderRadius: 10, border: "2px solid",
                  borderColor: sel ? c : "#e8e8e8", background: sel ? c : "#fafafa",
                  color: sel ? "#fff" : "#555", fontWeight: 700, fontSize: 15, cursor: "pointer", transition: "all 0.15s",
                }}>{n}</button>
              );
            })}
          </div>
          {npsScore !== null && (
            <div style={{ marginBottom: 20, padding: "10px 14px", borderRadius: 10, background: cat.color + "15", border: `1.5px solid ${cat.color}44`, display: "flex", alignItems: "center", gap: 8 }}>
              <span style={{ width: 10, height: 10, borderRadius: "50%", background: cat.color, flexShrink: 0 }} />
              <span style={{ fontSize: 13, fontWeight: 600, color: cat.color }}>{cat.label}</span>
              <span style={{ fontSize: 12, color: "#888" }}>
                {cat.label === "Promotor" ? "— Que ótimo! 🎉" : cat.label === "Neutro" ? "— Satisfeito, mas tem espaço pra melhorar." : "— Sua crítica é muito importante pra nós."}
              </span>
            </div>
          )}
          <PrimaryBtn onClick={next} disabled={npsScore === null}>Continuar →</PrimaryBtn>
          <ProgressBar step={1} total={TOTAL} />
        </div>
      )}

      {step === 2 && (
        <div style={{ padding: "32px 24px" }}>
          <p style={{ fontSize: 11, color: "#F5C100", fontWeight: 700, textTransform: "uppercase", letterSpacing: 1.5, marginBottom: 10 }}>Avalie cada dimensão</p>
          <h2 style={{ fontFamily: "Georgia, serif", fontSize: 19, color: "#1a1a1a", marginBottom: 20, lineHeight: 1.4 }}>Nos conte como foi em cada aspecto da obra:</h2>
          {DRIVER_QUESTIONS.map(q => (
            <div key={q.id} style={{ marginBottom: 16, padding: "16px", borderRadius: 12, background: drivers[q.id] ? "#fafff8" : "#fafafa", border: drivers[q.id] ? "1.5px solid #27ae6044" : "1.5px solid #eee", transition: "all 0.2s" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                <span style={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, color: "#F5C100", background: "#1a1a1a", padding: "2px 9px", borderRadius: 20 }}>{q.label}</span>
                {drivers[q.id] && <span style={{ fontSize: 13, color: "#27ae60" }}>✓</span>}
              </div>
              <p style={{ fontSize: 13.5, color: "#444", marginBottom: 12, lineHeight: 1.5 }}>{q.question}</p>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {RATINGS.map(r => (
                  <button key={r} onClick={() => setDriver(q.id, r)} style={{
                    padding: "7px 14px", borderRadius: 20, fontSize: 12, fontWeight: 600,
                    cursor: "pointer", transition: "all 0.15s", border: "2px solid",
                    borderColor: drivers[q.id] === r ? RATING_COLOR[r] : "#ddd",
                    background:  drivers[q.id] === r ? RATING_COLOR[r] : "#fff",
                    color:       drivers[q.id] === r ? "#fff" : "#666",
                  }}>{r}</button>
                ))}
              </div>
            </div>
          ))}
          <PrimaryBtn onClick={next} disabled={!allDrivers}>Continuar →</PrimaryBtn>
          <ProgressBar step={2} total={TOTAL} />
        </div>
      )}

      {step === 3 && (
        <div style={{ padding: "32px 24px" }}>
          <p style={{ fontSize: 11, color: "#F5C100", fontWeight: 700, textTransform: "uppercase", letterSpacing: 1.5, marginBottom: 10 }}>Sua voz importa</p>
          <h2 style={{ fontFamily: "Georgia, serif", fontSize: 19, color: "#1a1a1a", marginBottom: 22, lineHeight: 1.4 }}>Duas perguntas abertas:</h2>
          <div style={{ marginBottom: 20 }}>
            <label style={{ fontSize: 13, fontWeight: 700, color: "#333", display: "block", marginBottom: 8 }}>✦ O que mais te agradou na experiência com a Emanuel Praes?</label>
            <textarea value={openGood} onChange={e => setOpenGood(e.target.value)} placeholder="Ex: A equipe foi muito atenciosa e o acabamento superou minhas expectativas..." style={{ ...inputStyle, minHeight: 90, resize: "vertical" }} />
          </div>
          <div style={{ marginBottom: 24 }}>
            <label style={{ fontSize: 13, fontWeight: 700, color: "#333", display: "block", marginBottom: 8 }}>✦ O que poderíamos ter feito melhor?</label>
            <textarea value={openImprove} onChange={e => setOpenImprove(e.target.value)} placeholder="Ex: A comunicação sobre prazos poderia ter sido mais frequente..." style={{ ...inputStyle, minHeight: 90, resize: "vertical" }} />
          </div>
          <PrimaryBtn onClick={next}>Continuar →</PrimaryBtn>
          <ProgressBar step={3} total={TOTAL} />
        </div>
      )}

      {step === 4 && (
        <div style={{ padding: "32px 24px" }}>
          <p style={{ fontSize: 11, color: "#F5C100", fontWeight: 700, textTransform: "uppercase", letterSpacing: 1.5, marginBottom: 10 }}>Quase lá!</p>
          <h2 style={{ fontFamily: "Georgia, serif", fontSize: 19, color: "#1a1a1a", marginBottom: 22, lineHeight: 1.4 }}>Identifique a sua obra:</h2>
          <div style={{ marginBottom: 16 }}>
            <label style={{ fontSize: 13, fontWeight: 600, color: "#555", display: "block", marginBottom: 6 }}>Nome da Obra *</label>
            <input value={obra} onChange={e => setObra(e.target.value)} placeholder="Ex: Residência João Silva — Campinas" style={inputStyle} />
          </div>
          <div style={{ marginBottom: 24 }}>
            <label style={{ fontSize: 13, fontWeight: 600, color: "#555", display: "block", marginBottom: 6 }}>Seu Nome (opcional)</label>
            <input value={clientName} onChange={e => setClientName(e.target.value)} placeholder="Como prefere ser chamado?" style={inputStyle} />
          </div>
          {error && <p style={{ color: "#e74c3c", fontSize: 13, marginBottom: 12 }}>{error}</p>}
          <PrimaryBtn onClick={handleSubmit} disabled={!obra} loading={loading}>✓ Enviar Avaliação</PrimaryBtn>
          <ProgressBar step={4} total={TOTAL} />
        </div>
      )}
    </div>
  );
}

// ─── Admin Login ──────────────────────────────────────────────────────────────

function AdminLogin({ onLogin }) {
  const [password, setPassword] = useState("");
  const [error, setError]       = useState("");

  const tryLogin = () => {
    if (password === ADMIN_PASSWORD) { onLogin(); }
    else { setError("Senha incorreta. Tente novamente."); }
  };

  return (
    <div style={{ padding: "48px 28px", textAlign: "center" }}>
      <div style={{ fontSize: 36, marginBottom: 12 }}>🔒</div>
      <h2 style={{ fontFamily: "Georgia, serif", fontSize: 22, color: "#1a1a1a", marginBottom: 6 }}>Área Restrita</h2>
      <p style={{ color: "#888", fontSize: 13, marginBottom: 28 }}>Digite a senha para acessar o dashboard.</p>
      <input
        type="password"
        value={password}
        onChange={e => setPassword(e.target.value)}
        onKeyDown={e => e.key === "Enter" && tryLogin()}
        placeholder="Senha do dashboard"
        style={{ ...inputStyle, marginBottom: 12, textAlign: "center", fontSize: 16, letterSpacing: 4 }}
      />
      {error && <p style={{ color: "#e74c3c", fontSize: 12, marginBottom: 10 }}>{error}</p>}
      <PrimaryBtn onClick={tryLogin} disabled={!password}>Entrar →</PrimaryBtn>
    </div>
  );
}

// ─── Dashboard ────────────────────────────────────────────────────────────────

function ScoreBar({ label, score, max = 3 }) {
  const pct   = (score / max) * 100;
  const color = pct < 34 ? "#e74c3c" : pct < 67 ? "#e67e22" : pct < 88 ? "#3498db" : "#27ae60";
  return (
    <div style={{ marginBottom: 14 }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
        <span style={{ fontSize: 12, color: "#555" }}>{label}</span>
        <span style={{ fontSize: 12, fontWeight: 700, color }}>{pct.toFixed(0)}%</span>
      </div>
      <div style={{ height: 7, background: "#f0f0f0", borderRadius: 4 }}>
        <div style={{ height: 7, background: color, borderRadius: 4, width: `${pct}%`, transition: "width 0.6s" }} />
      </div>
    </div>
  );
}

function DashboardView({ onLogout }) {
  const [tab, setTab]           = useState("overview");
  const [responses, setResponses] = useState([]);
  const [loading, setLoading]   = useState(true);

  useEffect(() => {
    const load = async () => {
      const { data } = await supabase
        .from("respostas")
        .select("*")
        .order("created_at", { ascending: false });
      setResponses(data || []);
      setLoading(false);
    };
    load();

    // realtime updates
    const channel = supabase
      .channel("respostas")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "respostas" }, payload => {
        setResponses(prev => [payload.new, ...prev]);
      })
      .subscribe();

    return () => supabase.removeChannel(channel);
  }, []);

  if (loading) return <div style={{ textAlign: "center", padding: "60px", color: "#aaa" }}>Carregando respostas...</div>;

  if (responses.length === 0) return (
    <div style={{ textAlign: "center", padding: "60px 24px" }}>
      <div style={{ fontSize: 48, marginBottom: 12 }}>📋</div>
      <p style={{ color: "#888", fontSize: 15 }}>Nenhuma resposta ainda.<br />Compartilhe o formulário com seus clientes!</p>
      <button onClick={onLogout} style={{ marginTop: 20, background: "none", border: "none", color: "#bbb", fontSize: 12, cursor: "pointer" }}>Sair</button>
    </div>
  );

  const total      = responses.length;
  const promoters  = responses.filter(r => r.nps_score >= 9).length;
  const passives   = responses.filter(r => r.nps_score >= 7 && r.nps_score <= 8).length;
  const detractors = responses.filter(r => r.nps_score <= 6).length;
  const npsIndex   = Math.round(((promoters - detractors) / total) * 100);
  const avgNps     = (responses.reduce((a, r) => a + r.nps_score, 0) / total).toFixed(1);
  const npsColor   = npsIndex >= 50 ? "#27ae60" : npsIndex >= 0 ? "#e67e22" : "#e74c3c";

  const driverAvg = (key) => {
    const vals = responses.map(r => RATING_SCORE[r[`driver_${key}`]] ?? 0);
    return vals.reduce((a, b) => a + b, 0) / vals.length;
  };

  return (
    <div style={{ padding: "24px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <div style={{ display: "flex", gap: 8 }}>
          {["overview", "drivers", "respostas"].map(t => (
            <button key={t} onClick={() => setTab(t)} style={{
              padding: "7px 16px", borderRadius: 20, fontSize: 12, fontWeight: 600,
              border: "none", cursor: "pointer",
              background: tab === t ? "#1a1a1a" : "#f0f0f0",
              color: tab === t ? "#F5C100" : "#555",
            }}>{t.charAt(0).toUpperCase() + t.slice(1)}</button>
          ))}
        </div>
        <button onClick={onLogout} style={{ background: "none", border: "none", color: "#ccc", fontSize: 11, cursor: "pointer" }}>Sair</button>
      </div>

      {tab === "overview" && <>
        <div style={{ background: "linear-gradient(135deg,#1a1a1a,#2d2d2d)", borderRadius: 16, padding: "28px", marginBottom: 16, textAlign: "center", color: "#fff" }}>
          <div style={{ fontSize: 11, letterSpacing: 2, textTransform: "uppercase", color: "#F5C100", marginBottom: 6 }}>Índice NPS</div>
          <div style={{ fontSize: 64, fontWeight: 900, color: npsColor, lineHeight: 1 }}>{npsIndex > 0 ? "+" : ""}{npsIndex}</div>
          <div style={{ fontSize: 12, color: "#888", marginTop: 6 }}>
            {npsIndex >= 75 ? "Zona de Excelência 🏆" : npsIndex >= 50 ? "Zona de Qualidade 📈" : npsIndex >= 0 ? "Zona de Melhoria ⚠️" : "Zona Crítica 🚨"}
          </div>
          <div style={{ fontSize: 11, color: "#666", marginTop: 4 }}>Média: {avgNps}/10 · {total} resposta{total > 1 ? "s" : ""}</div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10, marginBottom: 16 }}>
          {[
            { label: "Promotores",  count: promoters,  color: "#27ae60", hint: "9–10" },
            { label: "Neutros",     count: passives,   color: "#e67e22", hint: "7–8" },
            { label: "Detratores",  count: detractors, color: "#e74c3c", hint: "0–6" },
          ].map(k => (
            <div key={k.label} style={{ background: "#fff", borderRadius: 12, padding: "14px 10px", textAlign: "center", border: `1.5px solid ${k.color}33` }}>
              <div style={{ fontSize: 28, fontWeight: 800, color: k.color }}>{k.count}</div>
              <div style={{ fontSize: 11, fontWeight: 700, color: "#555" }}>{k.label}</div>
              <div style={{ fontSize: 10, color: "#bbb" }}>{k.hint}</div>
            </div>
          ))}
        </div>

        <div style={{ background: "#fff", borderRadius: 14, padding: "18px", border: "1.5px solid #f0f0f0" }}>
          <div style={{ fontSize: 12, color: "#aaa", marginBottom: 10 }}>Como interpretar o NPS</div>
          {[
            { range: "75 a 100", zone: "Excelência", color: "#27ae60" },
            { range: "50 a 74",  zone: "Qualidade",  color: "#3498db" },
            { range: "0 a 49",   zone: "Melhoria",   color: "#e67e22" },
            { range: "-100 a -1",zone: "Crítica",     color: "#e74c3c" },
          ].map(z => (
            <div key={z.zone} style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 7 }}>
              <div style={{ width: 10, height: 10, borderRadius: "50%", background: z.color, flexShrink: 0 }} />
              <span style={{ fontSize: 12, color: "#555" }}><b>{z.range}</b> — Zona de {z.zone}</span>
            </div>
          ))}
        </div>
      </>}

      {tab === "drivers" && (
        <div style={{ background: "#fff", borderRadius: 14, padding: "18px", border: "1.5px solid #f0f0f0" }}>
          <h4 style={{ fontSize: 14, fontWeight: 700, color: "#333", marginBottom: 18 }}>Satisfação por Dimensão</h4>
          {DRIVER_QUESTIONS.map(q => <ScoreBar key={q.id} label={q.label} score={driverAvg(q.id)} />)}
          <p style={{ fontSize: 11, color: "#bbb", marginTop: 14 }}>Foque nas dimensões abaixo de 60% para criar planos de ação.</p>
        </div>
      )}

      {tab === "respostas" && responses.map(r => {
        const cat = npsCategory(r.nps_score);
        return (
          <div key={r.id} style={{ background: "#fff", borderRadius: 14, padding: "16px", marginBottom: 12, border: "1.5px solid #f0f0f0" }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
              <span style={{ fontWeight: 700, fontSize: 14, color: "#1a1a1a" }}>{r.obra}</span>
              <span style={{ fontSize: 11, color: "#aaa" }}>{new Date(r.created_at).toLocaleDateString("pt-BR")}</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
              <span style={{ fontSize: 12, color: "#777" }}>{r.cliente}</span>
              <span style={{ fontSize: 11, fontWeight: 700, padding: "2px 10px", borderRadius: 20, background: cat.color + "20", color: cat.color }}>
                {cat.label} · {r.nps_score}/10
              </span>
            </div>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: r.ponto_positivo || r.ponto_melhoria ? 10 : 0 }}>
              {DRIVER_QUESTIONS.map(q => r[`driver_${q.id}`] && (
                <span key={q.id} style={{ fontSize: 10, padding: "2px 9px", borderRadius: 10, background: RATING_COLOR[r[`driver_${q.id}`]] + "20", color: RATING_COLOR[r[`driver_${q.id}`]], fontWeight: 600 }}>
                  {q.label}: {r[`driver_${q.id}`]}
                </span>
              ))}
            </div>
            {r.ponto_positivo  && <p style={{ fontSize: 12, color: "#27ae60", marginBottom: 4, fontStyle: "italic" }}>✦ "{r.ponto_positivo}"</p>}
            {r.ponto_melhoria  && <p style={{ fontSize: 12, color: "#e74c3c", fontStyle: "italic" }}>▲ "{r.ponto_melhoria}"</p>}
          </div>
        );
      })}
    </div>
  );
}

// ─── App Shell ────────────────────────────────────────────────────────────────

export default function App() {
  const isAdmin   = window.location.pathname === "/admin";
  const [logged, setLogged] = useState(false);

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(160deg, #fffdf0 0%, #f0f0eb 100%)",
      display: "flex", alignItems: "flex-start", justifyContent: "center",
      padding: "24px 16px", fontFamily: "'Trebuchet MS', Georgia, sans-serif"
    }}>
      <div style={{ width: "100%", maxWidth: 520, background: "#fff", borderRadius: 20, boxShadow: "0 8px 40px rgba(0,0,0,0.10)", overflow: "hidden" }}>

        <div style={{ background: "#1a1a1a", padding: "14px 20px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <LogoHeader />
          {isAdmin && logged && (
            <span style={{ fontSize: 11, color: "#F5C100", fontWeight: 700, letterSpacing: 1, textTransform: "uppercase" }}>Dashboard Admin</span>
          )}
        </div>

        <div>
          {isAdmin
            ? (logged ? <DashboardView onLogout={() => setLogged(false)} /> : <AdminLogin onLogin={() => setLogged(true)} />)
            : <FormView />
          }
        </div>

        <div style={{ borderTop: "1px solid #f0f0f0", padding: "12px 24px", textAlign: "center", fontSize: 11, color: "#ccc" }}>
          Sistema de Qualidade · Emanuel Praes
        </div>
      </div>
    </div>
  );
}
