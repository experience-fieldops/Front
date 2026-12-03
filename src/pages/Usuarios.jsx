import { useEffect, useState } from "react";
import { useApp } from "../ctx";
import { API } from "../api";
import { Icon, Badge, Empty, EMAIL } from "../ui";

const PERFIS = ["ADMIN", "MANAGER", "INSPECTOR", "REVIEWER"];

export function UserTable({ list, onEdit, onDelete }) {
  if (!list.length) return <Empty>Nenhum usuário encontrado. Ajuste os filtros ou crie um novo usuário.</Empty>;
  return (
    <table>
      <thead>
        <tr><th>Nome</th><th>E-mail</th><th>Perfil</th><th>Situação</th><th>Criado em</th>{onEdit && <th>Ações</th>}</tr>
      </thead>
      <tbody>
        {list.map((u) => (
          <tr key={u.id}>
            <td>{u.name}</td><td className="e">{u.email}</td><td>{u.role}</td>
            <td><Badge s={u.active ? "Ativo" : "Inativo"} /></td>
            <td>{u.createdAt ? new Date(u.createdAt).toLocaleDateString('pt-BR') : '-'}</td>
            {onEdit && (
              <td>
                <button className="link" onClick={() => onEdit(u)} style={{ marginRight: '10px' }}>Editar</button>
                {onDelete && u.id > 2 && ( // Não permitir deletar usuários do sistema (admin e dev)
                  <button className="link danger" onClick={() => onDelete(u)}>Excluir</button>
                )}
              </td>
            )}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default function Usuarios() {
  const { toast, pend, setPend } = useApp();
  const blank = { name: "", email: "", role: "INSPECTOR", active: true, err: "" };
  const [form, setForm] = useState(pend ? blank : null);
  const [q, setQ] = useState("");
  const [p, setP] = useState("");
  const [s, setS] = useState("");
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => { setPend(null); }, []);
  
  // Carregar usuários da API
  useEffect(() => {
    const loadUsers = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem('authToken') || sessionStorage.getItem('authToken');
        if (!token && import.meta.env.VITE_API_URL) {
          toast("Faça login para ver os usuários.");
          return;
        }
        
        const data = await API.getUsers();
        setUsers(data.value || data || []);
      } catch (error) {
        console.error("Erro ao carregar usuários:", error);
        toast("Erro ao carregar usuários: " + error.message);
      } finally {
        setLoading(false);
      }
    };
    
    loadUsers();
  }, []);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const term = q.trim().toLowerCase();
  const list = users.filter((u) =>
    (!term || (u.name + " " + u.email).toLowerCase().includes(term)) &&
    (!p || u.role === p) && (!s || (u.active ? "Ativo" : "Inativo") === s));
  
  const handleDelete = async (user) => {
    if (!confirm(`Tem certeza que deseja excluir o usuário "${user.name}"?`)) return;
    
    try {
      await API.deleteUser(user.id);
      setUsers(users.filter(u => u.id !== user.id));
      toast("Usuário excluído.");
    } catch (error) {
      console.error("Erro ao excluir usuário:", error);
      toast("Erro ao excluir usuário: " + error.message);
    }
  };

  const save = async (e) => {
    e.preventDefault();
    const name = form.name.trim(), email = form.email.trim();
    if (!name) return set("err", "Informe o nome do usuário.");
    if (!EMAIL.test(email)) return set("err", "Informe um e-mail válido.");
    
    const userData = { 
      name, 
      email, 
      role: form.role, 
      active: form.active === true || form.active === "Ativo" || form.status === "Ativo"
    };
    
    try {
      let updatedUsers;
      if (form.id) {
        await API.updateUser(form.id, userData);
        updatedUsers = users.map((u) => (u.id === form.id ? { ...u, ...userData } : u));
        toast("Usuário atualizado.");
      } else {
        const newUser = await API.createUser(userData);
        updatedUsers = [newUser, ...users];
        toast("Usuário criado.");
      }
      setUsers(updatedUsers);
      setForm(null);
    } catch (error) {
      console.error("Erro ao salvar usuário:", error);
      setForm({ ...form, err: "Erro ao salvar usuário: " + error.message });
    }
  };

  return (
    <section>
      <div className="pagebar">
        <h2><Icon n="i-user" />Usuários</h2>
        <button className="btn sm" onClick={() => setForm(blank)}><Icon n="i-plus" size={14} />Criar usuário</button>
      </div>
      <div className="content">
        {form && (
          <div className="card pad">
            <h3 className="t">{form.id ? "Editar usuário" : "Novo usuário"}</h3>
            <form onSubmit={save} noValidate>
              <div className="formgrid">
                <label>Nome<input className="plain" autoFocus value={form.name} onChange={(e) => set("name", e.target.value)} /></label>
                <label>E-mail<input className="plain" type="email" value={form.email} onChange={(e) => set("email", e.target.value)} /></label>
                <label>Perfil
                  <select className="plain" value={form.role} onChange={(e) => set("role", e.target.value)}>
                    {PERFIS.map((o) => <option key={o}>{o}</option>)}
                  </select>
                </label>
                <label>Situação
                  <select className="plain" value={form.active ? "Ativo" : "Inativo"} onChange={(e) => set("active", e.target.value === "Ativo")}>
                    <option>Ativo</option><option>Inativo</option>
                  </select>
                </label>
              </div>
              <div className="err" role="alert" style={{ marginTop: 10 }}>{form.err}</div>
              <div className="actions">
                <button className="btn" type="submit">Salvar usuário</button>
                <button className="btn ghost" type="button" onClick={() => setForm(null)}>Cancelar</button>
              </div>
            </form>
          </div>
        )}
        <div className="card pad">
          <h3 className="t"><Icon n="i-filter" />Filtro</h3>
          <div className="filters">
            <label className="field s"><Icon n="i-search" className="ic" />
              <input placeholder="Pesquisar por nome, e-mail…" aria-label="Pesquisar" value={q} onChange={(e) => setQ(e.target.value)} />
            </label>
            <label className="field">
              <select aria-label="Perfil" value={p} onChange={(e) => setP(e.target.value)}>
                <option value="">Perfil: todos</option>{PERFIS.map((o) => <option key={o}>{o}</option>)}
              </select>
            </label>
            <label className="field">
              <select aria-label="Situação" value={s} onChange={(e) => setS(e.target.value)}>
                <option value="">Situação: todas</option><option>Ativo</option><option>Inativo</option>
              </select>
            </label>
          </div>
        </div>
        <div className="card">
          <div className="tablewrap">
            {loading ? (
              <div style={{ textAlign: 'center', padding: '40px' }}>
                <div className="loader"></div>
                <p>Carregando usuários...</p>
              </div>
            ) : (
              <UserTable 
                list={list} 
                onEdit={(u) => { 
                  setForm({ 
                    name: u.name, 
                    email: u.email, 
                    role: u.role, 
                    active: u.active,
                    id: u.id,
                    err: "" 
                  }); 
                  window.scrollTo(0, 0); 
                }} 
                onDelete={handleDelete}
              />
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
