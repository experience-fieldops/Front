import { useEffect, useState } from "react";
import { useApp } from "../ctx";
import { cfg } from "../data";
import { API } from "../api";
import { Icon, Badge, Empty, EMAIL, fd } from "../ui";

// Tela genérica usada por Clientes, Locais, Equipamentos, Atribuições e Técnicos.
// O que muda em cada uma está em cfg (src/data.js).
// Mapeamento de endpoints para cada tipo
const API_ENDPOINTS = {
  clientes: { 
    get: API.getClients, 
    create: API.createClient, 
    update: API.updateClient, 
    delete: API.deleteClient,
    fields: { name: "nome", contactEmail: "email", document: "cnpj" }
  },
  locais: { 
    get: API.getLocations, 
    create: API.createLocation, 
    update: API.updateLocation, 
    delete: API.deleteLocation,
    fields: { name: "nome", clientId: "cliente", address: "endereco" }
  },
  equipamentos: { 
    get: API.getEquipments, 
    create: API.createEquipment, 
    update: API.updateEquipment, 
    delete: API.deleteEquipment,
    fields: { name: "nome", tag: "tag", type: "tipo", locationId: "local" }
  }
};

export default function Crud({ id }) {
  const { db, setDb, toast, pend, setPend } = useApp();
  const c = cfg[id];
  const [q, setQ] = useState("");
  const [s, setS] = useState("");
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [clients, setClients] = useState([]);
  const [locations, setLocations] = useState([]);
  
  // Carregar dados da API
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        
        // Carregar clientes e locais se necessário para selects
        if (id === "locais" || id === "equipamentos" || id === "tarefas") {
          const clientsData = await API.getClients();
          setClients(clientsData.value || clientsData || []);
        }
        
        if (id === "equipamentos" || id === "tarefas") {
          const locationsData = await API.getLocations();
          setLocations(locationsData.value || locationsData || []);
        }
        
        // Carregar dados específicos do tipo
        if (API_ENDPOINTS[id]) {
          const data = await API_ENDPOINTS[id].get();
          setRows(data.value || data || []);
        } else {
          // Para tipos sem API, usar dados locais
          setRows(db[id] || []);
        }
      } catch (error) {
        console.error(`Erro ao carregar dados para ${id}:`, error);
        toast(`Erro ao carregar ${c.t}: ` + error.message);
        setRows(db[id] || []);
      } finally {
        setLoading(false);
      }
    };
    
    loadData();
  }, [id]);

  const optsFor = (f) => {
    if (Array.isArray(f[3])) return f[3];
    if (f[3] === "clientes") return clients.map((o) => o.name);
    if (f[3] === "locais") return locations.map((o) => o.name);
    return db[f[3]].map((o) => o.nome);
  };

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
    
    // Mapear campos da API para exibição
    if (API_ENDPOINTS[id]) {
      // Para clientes da API
      if (id === "clientes") {
        if (k === "nome") return x.name || x.nome;
        if (k === "cnpj") return x.document || x.cnpj;
        if (k === "email") return x.contactEmail || x.email;
        if (k === "cidade") return x.city || x.cidade || "-";
      }
      // Para locais da API
      else if (id === "locais") {
        if (k === "nome") return x.name || x.nome;
        if (k === "cliente") return x.clientName || x.cliente || "-";
        if (k === "endereco") return x.address || x.endereco || "-";
        if (k === "cidade") return x.city || x.cidade || "-";
      }
      // Para equipamentos da API
      else if (id === "equipamentos") {
        if (k === "nome") return x.name || x.nome;
        if (k === "tag") return x.tag || x.serialNumber || "-";
        if (k === "tipo") return x.category || x.type || x.tipo || "-";
        if (k === "local") return x.locationName || x.local || "-";
        if (k === "status") return x.status === "ATIVO" ? "Ativo" : 
                                 x.status === "EM_MANUTENCAO" ? "Manutenção" : 
                                 x.status === "INATIVO" ? "Inativo" : x.status;
      }
    }
    
    return x[k] || "-";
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
  
  const handleDelete = async (item) => {
    if (!confirm(`Tem certeza que deseja excluir "${item.nome || item.name || item.titulo}"?`)) return;
    
    try {
      if (API_ENDPOINTS[id]) {
        await API_ENDPOINTS[id].delete(item.id);
        setRows(rows.filter(r => r.id !== item.id));
        toast("Registro excluído.");
      } else {
        setDb((d) => ({ ...d, [id]: d[id].filter((r) => r.id !== item.id) }));
        toast("Registro excluído.");
      }
    } catch (error) {
      console.error("Erro ao excluir registro:", error);
      toast("Erro ao excluir: " + error.message);
    }
  };

  const save = async (e) => {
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
    
    try {
      if (API_ENDPOINTS[id]) {
        // Mapear dados para formato da API
        const apiData = {};
        Object.keys(o).forEach(key => {
          // Mapear campos frontend para backend
          if (key === 'nome') apiData.name = o[key];
          else if (key === 'email') apiData.contactEmail = o[key];
          else if (key === 'cnpj') apiData.document = o[key];
          else if (key === 'endereco') apiData.address = o[key];
          else if (key === 'tipo') apiData.type = o[key];
          else if (key === 'tag') apiData.tag = o[key];
          else if (key === 'cliente') {
            // Encontrar ID do cliente pelo nome
            const client = clients.find(c => c.name === o[key]);
            if (client) apiData.clientId = client.id;
          }
          else if (key === 'local') {
            // Encontrar ID do local pelo nome
            const location = locations.find(l => l.name === o[key]);
            if (location) apiData.locationId = location.id;
          }
          else if (key !== 'equipamentos') {
            apiData[key] = o[key];
          }
        });
        
        // Adicionar status ativo/inativo
        apiData.active = o.status === "Ativo";
        
        if (form.id) {
          await API_ENDPOINTS[id].update(form.id, apiData);
          setRows(rows.map(r => r.id === form.id ? { ...r, ...o, ...apiData } : r));
          toast("Registro atualizado.");
        } else {
          const newItem = await API_ENDPOINTS[id].create(apiData);
          setRows([{ ...newItem, ...o }, ...rows]);
          toast("Registro criado.");
        }
      } else {
        // Para tipos sem API (como tarefas por enquanto), usar dados locais
        if (form.id) {
          setDb((d) => ({ ...d, [id]: d[id].map((r) => (r.id === form.id ? { ...r, ...o } : r)) }));
          toast("Registro salvo.");
        } else {
          o.id = Math.max(0, ...rows.map((r) => r.id)) + 1;
          setDb((d) => ({ ...d, [id]: [o, ...d[id]] }));
          toast("Registro criado.");
        }
      }
      setForm(null);
    } catch (error) {
      console.error("Erro ao salvar registro:", error);
      setForm({ ...form, err: "Erro ao salvar: " + error.message });
    }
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
            {loading ? (
              <div style={{ textAlign: 'center', padding: '40px' }}>
                <div className="loader"></div>
                <p>Carregando {c.t}...</p>
              </div>
            ) : list.length ? (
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
                      <td>
                        <button className="link" onClick={() => act(x)} style={{ marginRight: '10px' }}>{c.act || "Editar"}</button>
                        {id !== "tecnicos" && ( // Não mostrar excluir para técnicos
                          <button className="link danger" onClick={() => handleDelete(x)}>Excluir</button>
                        )}
                      </td>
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
