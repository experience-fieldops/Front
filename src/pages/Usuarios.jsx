import { useEffect, useState } from "react";
import { useApp } from "../ctx";
import { Icon, Badge, Empty, EMAIL } from "../ui";

const PERFIS = ["Administrador", "Instrutor", "Supervisor", "Técnico", "Inspetor"];

export function UserTable({ list, onEdit }) {
  if (!list.length) return <Empty>Nenhum usuário encontrado. Ajuste os filtros ou crie um novo usuário.</Empty>;
  return (
    <table>
      <thead>
        <tr><th>Nome</th><th>E-mail</th><th>Perfil</th><th>Situação</th><th>Último acesso</th>{onEdit && <th>Ações</th>}</tr>
      </thead>
      <tbody>
        {list.map((u) => (
          <tr key={u.id}>
            <td>{u.nome}</td><td className="e">{u.email}</td><td>{u.perfil}</td>
            <td><Badge s={u.status} /></td><td>{u.acesso}</td>
            {onEdit && <td><button className="link" onClick={() => onEdit(u)}>Editar</button></td>}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default function Usuarios() {
  const { db, setDb, toast, pend, setPend } = useApp();
  const blank = { nome: "", email: "", perfil: "Inspetor", status: "Ativo", err: "" };
  const [form, setForm] = useState(pend ? blank : null);
  const [q, setQ] = useState("");
  const [p, setP] = useState("");
  const [s, setS] = useState("");
  useEffect(() => { setPend(null); }, []);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const term = q.trim().toLowerCase();
  const list = db.users.filter((u) =>
    (!term || (u.nome + " " + u.email).toLowerCase().includes(term)) &&
    (!p || u.perfil === p) && (!s || u.status === s));

  const save = (e) => {
    e.preventDefault();
    const nome = form.nome.trim(), email = form.email.trim();
    if (!nome) return set("err", "Informe o nome do usuário.");
    if (!EMAIL.test(email)) return set("err", "Informe um e-mail válido.");
    const d = { nome, email, perfil: form.perfil, status: form.status };
    if (form.id) {
      setDb((x) => ({ ...x, users: x.users.map((u) => (u.id === form.id ? { ...u, ...d } : u)) }));
      toast("Usuário salvo.");
    } else {
      setDb((x) => ({
        ...x,
        users: [{ ...d, id: Math.max(0, ...x.users.map((u) => u.id)) + 1, acesso: "Nunca acessou" }, ...x.users],
      }));
      toast("Usuário criado.");
    }
    setForm(null);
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
                <label>Nome<input className="plain" autoFocus value={form.nome} onChange={(e) => set("nome", e.target.value)} /></label>
                <label>E-mail<input className="plain" type="email" value={form.email} onChange={(e) => set("email", e.target.value)} /></label>
                <label>Perfil
                  <select className="plain" value={form.perfil} onChange={(e) => set("perfil", e.target.value)}>
                    {PERFIS.map((o) => <option key={o}>{o}</option>)}
                  </select>
                </label>
                <label>Situação
                  <select className="plain" value={form.status} onChange={(e) => set("status", e.target.value)}>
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
              <input placeholder="Pesquisar por nome, e-mail, cliente…" aria-label="Pesquisar" value={q} onChange={(e) => setQ(e.target.value)} />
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
            <UserTable list={list} onEdit={(u) => { setForm({ ...u, err: "" }); window.scrollTo(0, 0); }} />
          </div>
        </div>
      </div>
    </section>
  );
}
