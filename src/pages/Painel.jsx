import { useApp } from "../ctx";
import { Icon, Badge, Stat, Empty, fd } from "../ui";

export default function Painel() {
  const { db, setPend } = useApp();
  const t = db.tarefas;
  const n = (s) => t.filter((x) => x.status === s).length;
  const stats = [
    ["Pendentes", n("Pendente"), "i-check", "Atribuições"],
    ["Em andamento", n("Em andamento"), "i-mon", "Atribuições"],
    ["Concluídas", n("Concluída"), "i-grid", "Atribuições"],
    ["Técnicos", db.tecnicos.length, "i-user", "Cadastrados"],
  ];
  return (
    <section>
      <div className="pagebar">
        <h2>Painel do instrutor</h2>
        <button className="btn sm" onClick={() => { setPend({}); location.hash = "tarefas"; }}>
          <Icon n="i-plus" size={14} />Atribuir tarefa
        </button>
      </div>
      <div className="content">
        <div className="stats">
          {stats.map(([l, v, i, s]) => <Stat key={l} label={l} value={v} icon={i} sub={s} />)}
        </div>
        <div className="card">
          <div className="section-head"><h3><Icon n="i-check" />Últimas atribuições</h3></div>
          <div className="tablewrap">
            {t.length ? (
              <table>
                <thead><tr><th>Tarefa</th><th>Técnico</th><th>Prazo</th><th>Prioridade</th><th>Status</th></tr></thead>
                <tbody>
                  {t.slice(0, 6).map((x) => (
                    <tr key={x.id}>
                      <td>{x.titulo}</td><td>{x.tecnico}</td><td>{fd(x.prazo)}</td><td>{x.prio}</td>
                      <td><Badge s={x.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : <Empty>Nenhuma atribuição ainda.</Empty>}
          </div>
        </div>
      </div>
    </section>
  );
}
