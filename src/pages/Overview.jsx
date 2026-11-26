import { useApp } from "../ctx";
import { Icon, Stat } from "../ui";
import { UserTable } from "./Usuarios";

const STATS = [
  ["Usuários", 120, "i-user"],
  ["Clientes", 24, "i-build"],
  ["Locais", 56, "i-pin"],
  ["Equipamentos", 312, "i-mon"],
];

export default function Overview() {
  const { db, setPend } = useApp();
  return (
    <section>
      <div className="pagebar"><h2>Visão geral</h2></div>
      <div className="content">
        <div className="stats">
          {STATS.map(([l, v, i]) => <Stat key={l} label={l} value={v} icon={i} sub="Cadastrados" />)}
        </div>
        <div className="card">
          <div className="section-head">
            <h3><Icon n="i-user" />Usuários</h3>
            <button className="btn sm" onClick={() => { setPend({}); location.hash = "usuarios"; }}>
              <Icon n="i-plus" size={14} />Criar usuário
            </button>
          </div>
          <div className="tablewrap"><UserTable list={db.users.slice(0, 5)} /></div>
        </div>
      </div>
    </section>
  );
}
