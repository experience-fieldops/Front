import { useEffect, useState } from "react";
import { useApp } from "../ctx";
import { cfg } from "../data";
import { API } from "../api";
import { Icon, Badge, Empty, EMAIL, fd } from "../ui";

// Tela genérica usada por Clientes, Locais, Equipamentos, Atribuições e Técnicos.
// O que muda em cada uma está em cfg (src/data.js).
export default function Crud({ id }) {
  const { db, setDb, toast, pend, setPend } = useApp();
  const c = cfg[id];
  const rows = db[id];
  const [q, setQ] = useState("");
  const [s, setS] = useState("");
  const optsFor = (f) => (Array.isArray(f[3]) ? f[3] : db[f[3]].map((o) => o.nome));

  const blank = (r = {}) => {
    const v = { status: r.status || c.st[0] };
    c.f.forEach((f) => { v[f[0]] = r[f[0]] || (f[2] === "select" ? optsFor(f)[0] || "" : ""); });
    // Inicializar equipamentos como array vazio se for tarefa
    if (id === "tarefas") {
      v.equipamentos = r.equipamentos || [];
    }
    return v;
  };
  const [form, setForm] = useState(() => (pend && !c.go ? { id: null, v: blank(pend), err: "" } : null));
  useEffect(() => { setPend(null); }, []);

  const setV = (k, val) => setForm((f) => ({ ...f, v: { ...f.v, [k]: val } }));
  
  // Funções específicas para equipamentos múltiplos
  const addEquipamento = (equip) => {
    if (!equip) return;
    setForm((f) => {
      const equipamentos = [...(f.v.equipamentos || []), equip];
      return { ...f, v: { ...f.v, equipamentos } };
    });
  };
  
  const removeEquipamento = (index) => {
    setForm((f) => {
      const equipamentos = [...(f.v.equipamentos || [])];
      equipamentos.splice(index, 1);
      return { ...f, v: { ...f.v, equipamentos } };
    });
  };
  const cell = (x, k) => {
    if (id === "tecnicos" && k === "abertas") {
      return String(db.tarefas.filter((t) => t.tecnico === x.nome && ["Pendente", "Em andamento"].includes(t.status)).length);
    }
    
    // Para equipamentos múltiplos, exibir como lista
    if (id === "tarefas" && k === "equipamentos") {
      return Array.isArray(x[k]) ? x[k].join(", ") : x[k];
    }
    
    return x[k];
  };

  const term = q.trim().toLowerCase();
  const list = rows.filter((x) =>
    (!term || c.cols.map((k) => cell(x, k[0])).join(" ").toLowerCase().includes(term)) &&
    (!s || x.status === s));

  const act = (x) => {
    if (c.go) { setPend({ tecnico: x.nome }); location.hash = c.go; return; }
    setForm({ id: x.id, v: blank(x), err: "" });
    window.scrollTo(0, 0);
  };

  const save = (e) => {
    e.preventDefault();
    const o = {};
    Object.entries(form.v).forEach(([k, val]) => { 
      // Preservar array de equipamentos sem trim
      if (k === "equipamentos" && Array.isArray(val)) {
        o[k] = val.filter(eq => eq.trim() !== "");
      } else {
        o[k] = typeof val === 'string' ? val.trim() : val;
      }
    });
    
    if (!o[c.f[0][0]]) return setForm({ ...form, err: `Preencha o campo ${c.f[0][1]}.` });
    if (o.email && !EMAIL.test(o.email)) return setForm({ ...form, err: "Informe um e-mail válido." });
    
    // Validar que pelo menos 1 equipamento foi selecionado para tarefas
    if (id === "tarefas" && (!o.equipamentos || o.equipamentos.length === 0)) {
      return setForm({ ...form, err: "Selecione pelo menos 1 equipamento." });
    }
    
    if (form.id) {
      setDb((d) => ({ ...d, [id]: d[id].map((r) => (r.id === form.id ? { ...r, ...o } : r)) }));
      toast("Registro salvo.");
    } else {
      o.id = Math.max(0, ...rows.map((r) => r.id)) + 1;
      setDb((d) => ({ ...d, [id]: [o, ...d[id]] }));
      toast("Registro criado.");
    }
    if (id === "tarefas") API.req(form.id ? "PUT" : "POST", "/tarefas" + (form.id ? "/" + form.id : ""), o);
    setForm(null);
  };

  return (
    <section>
      <div className="pagebar">
        <h2><Icon n={c.ico} />{c.t}</h2>
        {!c.go && (
          <button className="btn sm" onClick={() => setForm({ id: null, v: blank(), err: "" })}>
            <Icon n="i-plus" size={14} />{c.n}
          </button>
        )}
      </div>
      <div className="content">
        {form && (
          <div className="card pad">
            <h3 className="t">{form.id ? c.et : c.nt}</h3>
            <form onSubmit={save} noValidate>
              <div className="formgrid">
                {c.f.map((f, i) => (
                  <label key={f[0]}>{f[1]}
                    {f[2] === "select" ? (
                      <select className="plain" value={form.v[f[0]]} onChange={(e) => setV(f[0], e.target.value)}>
                        {optsFor(f).map((o) => <option key={o}>{o}</option>)}
                      </select>
                    ) : (
                      <input className="plain" type={f[2] || "text"} autoFocus={i === 0}
                        value={form.v[f[0]]} onChange={(e) => setV(f[0], e.target.value)} />
                    )}
                  </label>
                ))}
                
                {/* Campo especial para seleção múltipla de equipamentos */}
                {id === "tarefas" && (
                  <label style={{ gridColumn: "1 / span 2" }}>
                    Equipamentos (selecione pelo menos 1)
                    <div style={{ display: "flex", gap: "10px", marginTop: "5px" }}>
                      <select 
                        className="plain" 
                        style={{ flex: 1 }}
                        value=""
                        onChange={(e) => e.target.value && addEquipamento(e.target.value)}
                      >
                        <option value="">Selecione um equipamento para adicionar...</option>
                        {db.equipamentos.map((eq) => (
                          <option key={eq.id} value={eq.nome}>
                            {eq.nome} - {eq.tag} ({eq.local})
                          </option>
                        ))}
                      </select>
                      <button 
                        type="button" 
                        className="btn sm"
                        onClick={() => {
                          const select = document.querySelector('select[value=""]');
                          if (select && select.value) addEquipamento(select.value);
                        }}
                      >
                        <Icon n="i-plus" size={12} /> Adicionar
                      </button>
                    </div>
                    
                    {/* Lista de equipamentos selecionados */}
                    <div style={{ marginTop: "10px" }}>
                      {(form.v.equipamentos || []).length === 0 ? (
                        <div style={{ color: "#666", fontStyle: "italic" }}>
                          Nenhum equipamento selecionado
                        </div>
                      ) : (
                        <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginTop: "8px" }}>
                          {(form.v.equipamentos || []).map((eq, idx) => (
                            <div 
                              key={idx} 
                              style={{
                                background: "#f0f0f0",
                                padding: "6px 12px",
                                borderRadius: "4px",
                                display: "flex",
                                alignItems: "center",
                                gap: "8px"
                              }}
                            >
                              <span>{eq}</span>
                              <button 
                                type="button"
                                onClick={() => removeEquipamento(idx)}
                                style={{
                                  background: "none",
                                  border: "none",
                                  color: "#999",
                                  cursor: "pointer",
                                  fontSize: "12px"
                                }}
                                aria-label={`Remover ${eq}`}
                              >
                                <Icon n="i-x" size={12} />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </label>
                )}
                
                <label>Situação
                  <select className="plain" value={form.v.status} onChange={(e) => setV("status", e.target.value)}>
                    {c.st.map((o) => <option key={o}>{o}</option>)}
                  </select>
                </label>
              </div>
              <div className="err" role="alert" style={{ marginTop: 10 }}>{form.err}</div>
              <div className="actions">
                <button className="btn" type="submit">Salvar</button>
                <button className="btn ghost" type="button" onClick={() => setForm(null)}>Cancelar</button>
              </div>
            </form>
          </div>
        )}
        <div className="card pad">
          <h3 className="t"><Icon n="i-filter" />Filtro</h3>
          <div className="filters two">
            <label className="field s"><Icon n="i-search" className="ic" />
              <input placeholder="Pesquisar…" aria-label="Pesquisar" value={q} onChange={(e) => setQ(e.target.value)} />
            </label>
            <label className="field">
              <select aria-label="Situação" value={s} onChange={(e) => setS(e.target.value)}>
                <option value="">Situação: todas</option>{c.st.map((o) => <option key={o}>{o}</option>)}
              </select>
            </label>
          </div>
        </div>
        <div className="card">
          <div className="tablewrap">
            {list.length ? (
              <table>
                <thead>
                  <tr>{c.cols.map((k) => <th key={k[0]}>{k[1]}</th>)}<th>Situação</th><th>Ações</th></tr>
                </thead>
                <tbody>
                  {list.map((x) => (
                    <tr key={x.id}>
                      {c.cols.map((k) => (
                        <td key={k[0]} className={k[2]}>{k[0] === "prazo" ? fd(x[k[0]]) : cell(x, k[0])}</td>
                      ))}
                      <td><Badge s={x.status} /></td>
                      <td><button className="link" onClick={() => act(x)}>{c.act || "Editar"}</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : <Empty>Nada encontrado. Ajuste os filtros ou crie um novo registro.</Empty>}
          </div>
        </div>
      </div>
    </section>
  );
}
