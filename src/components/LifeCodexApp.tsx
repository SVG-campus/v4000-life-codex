"use client";

import React, { useEffect, useMemo, useState } from "react";
import rawData from "@/data/codex_data.json";

type TabKey = "awards" | "goals" | "books" | "cinema_art" | "hobbies" | "roadmap";

export default function LifeCodexApp() {
  const [tab, setTab] = useState<TabKey>("awards");
  const [search, setSearch] = useState("");
  const [pillarFilter, setPillarFilter] = useState("all");
  const [bibDivFilter, setBibDivFilter] = useState("Division 01: Pure Mathematics, Number Theory & Arithmetic Geometry");
  const [statuses, setStatuses] = useState<Record<string, string>>({});
  const [customGoals, setCustomGoals] = useState<{ id: string; cat: string; text: string }[]>([]);
  const [newCat, setNewCat] = useState("Hobbies & Repeated Rituals");
  const [newText, setNewText] = useState("");
  const [saveMsg, setSaveMsg] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/state", { cache: "no-store" });
        if (res.ok) {
          const d = await res.json();
          if (d.domainNotes) setStatuses(d.domainNotes);
          if (d.customEntries) setCustomGoals(d.customEntries);
        }
      } catch {
        // fallback ignored
      }
    })();
  }, []);

  const persist = async (nextStatuses: Record<string, string>, nextCustom: { id: string; cat: string; text: string }[]) => {
    setStatuses(nextStatuses);
    setCustomGoals(nextCustom);
    try {
      setSaveMsg("Saving...");
      const res = await fetch("/api/state", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ domainNotes: nextStatuses, customEntries: nextCustom }),
      });
      setSaveMsg(res.ok ? "Saved privately" : "Saved locally");
    } catch {
      setSaveMsg("Saved locally");
    }
  };

  const cycleStatus = (key: string) => {
    const order = ["Target", "In Progress", "Completed"];
    const cur = statuses[key] || "Target";
    const nxt = order[(order.indexOf(cur) + 1) % order.length];
    void persist({ ...statuses, [key]: nxt }, customGoals);
  };

  const addCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newText.trim()) return;
    void persist(statuses, [{ id: `COD-${Date.now()}`, cat: newCat, text: newText.trim() }, ...customGoals]);
    setNewText("");
  };

  const q = search.trim().toLowerCase();

  const pillars25 = useMemo(() => {
    return Array.from(new Set(rawData.life_goals_250.map((x) => x.pillar)));
  }, []);

  const bibDivs = useMemo(() => {
    return Array.from(new Set(rawData.bibliotheca_1000.map((x) => x.division)));
  }, []);

  const rec = rawData.meta.runpod_receipt;
  const met = rawData.meta.training_metrics;

  return (
    <div style={{ maxWidth: 1320, margin: "0 auto", padding: "24px 20px 64px" }}>
      <header style={{ background: "linear-gradient(135deg, #111b2e 0%, #192642 100%)", border: "1px solid var(--border)", borderRadius: 14, padding: "22px 24px", marginBottom: 20 }}>
        <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 16, alignItems: "center" }}>
          <div>
            <div style={{ fontSize: 12, letterSpacing: "0.08em", color: "var(--gold)", fontWeight: 700, textTransform: "uppercase" }}>
              AxiomWeave {rawData.meta.system_tag}
            </div>
            <h1 style={{ margin: "6px 0 4px", fontSize: 26, fontWeight: 800 }}>
              v4000 Life Codex — Awards, 250 Goals, Books, Cinema, Art, Music &amp; Hobbies
            </h1>
            <p style={{ margin: 0, color: "var(--muted)", fontSize: 14 }}>
              RunPod {rec.gpu_hardware} (Pod {rec.pod_id}) • DEQ Residual: <strong style={{ color: "var(--green)" }}>{met.deq_contraction_residual}</strong> • Ruin: <strong style={{ color: "var(--green)" }}>0%</strong> • Active Pods: <strong>{rec.telemetry_after.active_pods}</strong>
            </p>
          </div>
          <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
            {saveMsg && <span style={{ fontSize: 12, color: "var(--green)" }}>{saveMsg}</span>}
            <button onClick={async () => { await fetch("/api/auth/logout", { method: "POST" }); window.location.href = "/login"; }} style={{ background: "#1c2438", color: "var(--text)", border: "1px solid var(--border)", padding: "9px 14px", borderRadius: 8, fontSize: 13, fontWeight: 600 }}>
              Sign Out
            </button>
          </div>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 18, justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {([
              ["awards", `Awards & Elite Orgs (${rawData.awards_core_44.length + rawData.econ_prizes_roadmap.length})`],
              ["goals", `250 Life Goals (25×10)`],
              ["books", `Books by Subgenre (12×5 + Bib 1000)`],
              ["cinema_art", `Cinema (10×5), Art & Music`],
              ["hobbies", `Hobbies & Daily Rituals (${rawData.hobbies_daily_16.length} + 32)`],
              ["roadmap", `Next v4000 Websites Plan (${rawData.next_website_roadmap.length})`],
            ] as [TabKey, string][]).map(([k, lbl]) => (
              <button key={k} onClick={() => setTab(k)} style={{ background: tab === k ? "var(--gold)" : "var(--panel2)", color: tab === k ? "#0a0f1c" : "var(--text)", border: "1px solid var(--border)", borderRadius: 8, padding: "9px 13px", fontSize: 13, fontWeight: 700 }}>
                {lbl}
              </button>
            ))}
          </div>
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search Nobel, Fields, Dostoevsky, Tarkovsky, woodworking..." style={{ background: "var(--bg)", color: "var(--text)", border: "1px solid var(--border)", borderRadius: 8, padding: "9px 12px", minWidth: 300, fontSize: 13 }} />
        </div>
      </header>

      {/* ADD CUSTOM FORM */}
      <form onSubmit={addCustom} style={{ background: "var(--panel)", border: "1px solid var(--border)", borderRadius: 12, padding: 14, marginBottom: 18, display: "grid", gridTemplateColumns: "240px 1fr auto", gap: 10 }}>
        <select value={newCat} onChange={(e) => setNewCat(e.target.value)} style={{ background: "var(--bg)", color: "var(--text)", border: "1px solid var(--border)", borderRadius: 8, padding: "8px 10px", fontSize: 13 }}>
          <option>Hobbies &amp; Repeated Rituals</option>
          <option>Life Goal / Award Target</option>
          <option>Book / Movie / Art Addition</option>
        </select>
        <input value={newText} onChange={(e) => setNewText(e.target.value)} placeholder="Log new award target, book, film, hobby, or repeated daily practice..." style={{ background: "var(--bg)", color: "var(--text)", border: "1px solid var(--border)", borderRadius: 8, padding: "8px 10px", fontSize: 13 }} />
        <button type="submit" style={{ background: "var(--gold)", color: "#0a0f1c", border: "none", borderRadius: 8, padding: "8px 16px", fontWeight: 800, fontSize: 13 }}>+ Add Note</button>
      </form>

      {customGoals.length > 0 && (
        <div style={{ marginBottom: 18, background: "var(--panel)", border: "1px solid var(--green)", borderRadius: 12, padding: 14 }}>
          <strong style={{ color: "var(--green)", fontSize: 14 }}>Your Personal Codex Additions ({customGoals.length})</strong>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 8 }}>
            {customGoals.map((cg) => (
              <div key={cg.id} style={{ background: "var(--panel2)", border: "1px solid var(--border)", borderRadius: 8, padding: "6px 10px", fontSize: 12 }}>
                <span style={{ color: "var(--gold)", fontWeight: 700 }}>{cg.cat}:</span> {cg.text}{" "}
                <button onClick={() => persist(statuses, customGoals.filter((x) => x.id !== cg.id))} style={{ background: "transparent", border: "none", color: "var(--red)", marginLeft: 6 }}>×</button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "awards" && (
        <div style={{ display: "grid", gap: 18 }}>
          <section style={{ background: "var(--panel)", border: "1px solid var(--border)", borderRadius: 12, padding: 16 }}>
            <h2 style={{ margin: "0 0 12px", color: "var(--gold)", fontSize: 18 }}>Global Honors, Medals, Sports &amp; Premier Institutions (v800 Core)</h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(310px, 1fr))", gap: 10 }}>
              {rawData.awards_core_44.filter((a) => !q || JSON.stringify(a).toLowerCase().includes(q)).map((a, idx) => {
                const st = statuses[`AWD-${idx}`] || "Target";
                return (
                  <div key={idx} style={{ background: "var(--panel2)", border: "1px solid var(--border)", borderRadius: 8, padding: 12 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "var(--accent)", fontWeight: 700 }}>
                      <span>{a.category}</span>
                      <span>v800: {a.v800_score.toFixed(4)}</span>
                    </div>
                    <div style={{ fontWeight: 700, fontSize: 14, margin: "6px 0" }}>{a.name}</div>
                    <button onClick={() => cycleStatus(`AWD-${idx}`)} style={{ fontSize: 11, background: st === "Completed" ? "#064e3b" : st === "In Progress" ? "#1e3a8a" : "#1f2937", color: "#fff", border: "none", borderRadius: 6, padding: "4px 8px" }}>
                      Status: {st}
                    </button>
                  </div>
                );
              })}
            </div>
          </section>

          <section style={{ background: "var(--panel)", border: "1px solid var(--border)", borderRadius: 12, padding: 16 }}>
            <h2 style={{ margin: "0 0 12px", color: "var(--gold)", fontSize: 18 }}>Economics Honors Roadmap (Nobel, Clark Medal, Fischer Black, Jahnsson, Nemmers)</h2>
            <div style={{ display: "grid", gap: 10 }}>
              {rawData.econ_prizes_roadmap.filter((e) => !q || JSON.stringify(e).toLowerCase().includes(q)).map((e, idx) => (
                <div key={idx} style={{ background: "var(--panel2)", border: "1px solid var(--border)", borderRadius: 8, padding: 12, display: "flex", justifyContent: "space-between", gap: 12 }}>
                  <div>
                    <div style={{ fontSize: 11, color: "var(--accent)", fontWeight: 700 }}>{e.category}</div>
                    <div style={{ fontSize: 14, marginTop: 3 }}>{e.name}</div>
                  </div>
                  <span style={{ color: "var(--gold)", fontWeight: 700, fontSize: 13 }}>{e.v800_score.toFixed(4)}</span>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {tab === "goals" && (
        <div style={{ display: "grid", gap: 16 }}>
          <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 10, alignItems: "center" }}>
            <h2 style={{ margin: 0, fontSize: 18, color: "var(--gold)" }}>250 Sovereign Life Goals Across 25 Pillars</h2>
            <select value={pillarFilter} onChange={(e) => setPillarFilter(e.target.value)} style={{ background: "var(--panel)", color: "var(--text)", border: "1px solid var(--border)", borderRadius: 8, padding: "8px 12px", fontSize: 13 }}>
              <option value="all">All 25 Pillars (250 Goals)</option>
              {pillars25.map((p) => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(360px, 1fr))", gap: 10 }}>
            {rawData.life_goals_250.filter((g) => (pillarFilter === "all" || g.pillar === pillarFilter) && (!q || JSON.stringify(g).toLowerCase().includes(q))).map((g, idx) => {
              const key = `LG-${g.pillar}-${idx}`;
              const st = statuses[key] || "Target";
              return (
                <div key={idx} style={{ background: "var(--panel)", border: "1px solid var(--border)", borderRadius: 8, padding: 12 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "var(--gold)", fontWeight: 700 }}>
                    <span>{g.pillar}</span>
                    <span>{g.v800_score.toFixed(4)}</span>
                  </div>
                  <div style={{ fontSize: 14, margin: "6px 0", fontWeight: 600 }}>{g.target}</div>
                  <button onClick={() => cycleStatus(key)} style={{ fontSize: 11, background: st === "Completed" ? "#064e3b" : st === "In Progress" ? "#1e3a8a" : "#1f2937", color: "#fff", border: "none", borderRadius: 6, padding: "4px 8px" }}>
                    {st}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {tab === "books" && (
        <div style={{ display: "grid", gap: 20 }}>
          <section>
            <h2 style={{ margin: "0 0 12px", color: "var(--gold)", fontSize: 18 }}>12 Literary &amp; Thought Subgenres (v4000 Ranked Top 5 per Subgenre = 60 Books)</h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(380px, 1fr))", gap: 12 }}>
              {rawData.book_subgenres_12.filter((b) => !q || JSON.stringify(b).toLowerCase().includes(q)).map((b) => (
                <div key={b.id} style={{ background: "var(--panel)", border: "1px solid var(--border)", borderRadius: 10, padding: 14 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "var(--gold)", fontWeight: 700 }}>
                    <span>#{b.rank} • {b.id}</span>
                    <span>v4000: {b.v4000_score.toFixed(4)}</span>
                  </div>
                  <h3 style={{ margin: "6px 0 8px", fontSize: 16 }}>{b.subgenre}</h3>
                  <div style={{ display: "grid", gap: 4, fontSize: 13, color: "var(--muted)" }}>
                    {b.books.map((bk, i) => <div key={i} style={{ color: i === 0 ? "var(--text)" : "var(--muted)" }}>{bk}</div>)}
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section style={{ background: "var(--panel)", border: "1px solid var(--border)", borderRadius: 12, padding: 16 }}>
            <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 10, alignItems: "center", marginBottom: 12 }}>
              <h2 style={{ margin: 0, color: "var(--gold)", fontSize: 18 }}>AxiomWeave Bibliotheca 1000 (20 Scientific &amp; Philosophical Divisions)</h2>
              <select value={bibDivFilter} onChange={(e) => setBibDivFilter(e.target.value)} style={{ background: "var(--bg)", color: "var(--text)", border: "1px solid var(--border)", borderRadius: 8, padding: "8px 10px", fontSize: 13 }}>
                {bibDivs.map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: 10, maxHeight: 620, overflowY: "auto" }}>
              {rawData.bibliotheca_1000.filter((x) => (q ? JSON.stringify(x).toLowerCase().includes(q) : x.division === bibDivFilter)).slice(0, 120).map((x) => (
                <div key={`${x.rank}-${x.title}`} style={{ background: "var(--panel2)", border: "1px solid var(--border)", borderRadius: 8, padding: 10, fontSize: 13 }}>
                  <strong>#{x.rank} {x.title}</strong>
                  <div style={{ fontSize: 12, color: "var(--accent)", marginTop: 2 }}>{x.author} ({x.epoch}) • {x.type}</div>
                  {x.equation && <div style={{ fontSize: 11, color: "var(--muted)", marginTop: 4, fontFamily: "monospace" }}>{x.equation.slice(0, 90)}</div>}
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {tab === "cinema_art" && (
        <div style={{ display: "grid", gap: 20 }}>
          <section>
            <h2 style={{ margin: "0 0 12px", color: "var(--gold)", fontSize: 18 }}>10 World Cinema Subgenres (v4000 Ranked Top 5 per Subgenre = 50 Films)</h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(380px, 1fr))", gap: 12 }}>
              {rawData.movie_subgenres_10.filter((m) => !q || JSON.stringify(m).toLowerCase().includes(q)).map((m) => (
                <div key={m.id} style={{ background: "var(--panel)", border: "1px solid var(--border)", borderRadius: 10, padding: 14 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "var(--gold)", fontWeight: 700 }}>
                    <span>#{m.rank} • {m.id}</span>
                    <span>v4000: {m.v4000_score.toFixed(4)}</span>
                  </div>
                  <h3 style={{ margin: "6px 0 8px", fontSize: 16 }}>{m.subgenre}</h3>
                  <div style={{ display: "grid", gap: 4, fontSize: 13, color: "var(--muted)" }}>
                    {m.films.map((fl, i) => <div key={i} style={{ color: i === 0 ? "var(--text)" : "var(--muted)" }}>{fl}</div>)}
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section style={{ background: "var(--panel)", border: "1px solid var(--border)", borderRadius: 12, padding: 16 }}>
            <h2 style={{ margin: "0 0 12px", color: "var(--gold)", fontSize: 18 }}>Fine Art Eras (v100) &amp; Top 50 Acoustic/Classical Masterworks (v200)</h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 10, marginBottom: 14 }}>
              {rawData.art_eras_v100.map((a) => (
                <div key={a.era} style={{ background: "var(--panel2)", border: "1px solid var(--border)", borderRadius: 8, padding: 12 }}>
                  <div style={{ fontSize: 12, color: "var(--accent)", fontWeight: 700, textTransform: "uppercase" }}>{a.era.replaceAll("_", " ")}</div>
                  {a.works.map((w, i) => <div key={i} style={{ fontSize: 13, marginTop: 4 }}>{w.artist}: <strong>{w.masterwork}</strong></div>)}
                </div>
              ))}
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 8, maxHeight: 340, overflowY: "auto" }}>
              {rawData.music_works_50.filter((m) => !q || JSON.stringify(m).toLowerCase().includes(q)).map((m) => (
                <div key={m.rank} style={{ background: "var(--panel2)", border: "1px solid var(--border)", borderRadius: 8, padding: 9, fontSize: 12 }}>
                  <strong>#{m.rank} {m.name}</strong>
                  <div style={{ color: "var(--muted)" }}>{m.composer} • {m.genre}</div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {tab === "hobbies" && (
        <div style={{ display: "grid", gap: 20 }}>
          <section>
            <h2 style={{ margin: "0 0 12px", color: "var(--gold)", fontSize: 18 }}>16 Everyday Repeated Hobbies &amp; Cognitive/Somatic Craft Rituals (v4000 Ranked)</h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(390px, 1fr))", gap: 12 }}>
              {rawData.hobbies_daily_16.filter((h) => !q || JSON.stringify(h).toLowerCase().includes(q)).map((h) => (
                <div key={h.id} style={{ background: "var(--panel)", border: "1px solid var(--border)", borderRadius: 10, padding: 14 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "var(--gold)", fontWeight: 700 }}>
                    <span>#{h.rank} • {h.id} • {h.cadence}</span>
                    <span>v4000: {h.v4000_score.toFixed(4)}</span>
                  </div>
                  <h3 style={{ margin: "6px 0 8px", fontSize: 16 }}>{h.name}</h3>
                  <div style={{ fontSize: 12, color: "var(--muted)", marginBottom: 4 }}><strong style={{ color: "var(--green)" }}>Tier 0 Start:</strong> {h.tier0}</div>
                  <div style={{ fontSize: 12, color: "var(--text)", marginBottom: 4 }}><strong style={{ color: "var(--accent)" }}>Apex Craft:</strong> {h.apex}</div>
                  <div style={{ fontSize: 11.5, color: "var(--muted)" }}><strong>Why Repeatedly:</strong> {h.benefit}</div>
                </div>
              ))}
            </div>
          </section>

          <section style={{ background: "var(--panel)", border: "1px solid var(--border)", borderRadius: 12, padding: 16 }}>
            <h2 style={{ margin: "0 0 12px", color: "var(--gold)", fontSize: 18 }}>32 Archived Human Flourishing Protocols (train_human_flourishing_monad)</h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: 10 }}>
              {rawData.human_flourishing_sections_32.filter((s) => !q || JSON.stringify(s).toLowerCase().includes(q)).map((s) => (
                <div key={s.id} style={{ background: "var(--panel2)", border: "1px solid var(--border)", borderRadius: 8, padding: 12 }}>
                  <div style={{ fontSize: 11, color: "var(--accent)", fontWeight: 700 }}>{s.id}</div>
                  <div style={{ fontWeight: 700, fontSize: 14, margin: "4px 0" }}>{s.name}</div>
                  <div style={{ fontSize: 12, color: "var(--muted)", marginBottom: 6 }}>{s.scope}</div>
                  <div style={{ fontSize: 11.5, color: "var(--text)" }}>{s.items.slice(0, 4).join(" • ")}</div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {tab === "roadmap" && (
        <div style={{ display: "grid", gap: 14 }}>
          <h2 style={{ margin: 0, color: "var(--gold)", fontSize: 18 }}>v4000 Ranked Roadmap: Next High-Leverage Websites (Same Credentials: econ_admin / V800-Econ2027-Apex)</h2>
          {rawData.next_website_roadmap.map((w) => (
            <div key={w.id} style={{ background: "var(--panel)", border: "1px solid var(--border)", borderRadius: 12, padding: 16 }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "var(--gold)", fontWeight: 700 }}>
                <span>#{w.rank} • {w.id}</span>
                <span>v4000 Priority: {w.v4000_score.toFixed(4)}</span>
              </div>
              <h3 style={{ margin: "6px 0", fontSize: 17 }}>{w.name}</h3>
              <div style={{ fontSize: 13, color: "var(--accent)", marginBottom: 4 }}>Status: {w.status}</div>
              <div style={{ fontSize: 13, color: "var(--text)", marginBottom: 4 }}><strong>Sources:</strong> {w.data_sources}</div>
              <div style={{ fontSize: 13, color: "var(--muted)" }}><strong>Why Next:</strong> {w.why_missing_edge}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
