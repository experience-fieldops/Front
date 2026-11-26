import { useCallback, useEffect, useRef, useState } from "react";
import { Ctx } from "./ctx";
import { cfg, initialUsers } from "./data";
import { Icon } from "./ui";
import Login from "./pages/Login";
import Overview from "./pages/Overview";
import Usuarios from "./pages/Usuarios";
import Crud from "./pages/Crud";
import Painel from "./pages/Painel";
import APITest from "./pages/APITest";

const NAV = {
  admin: [
    ["visao-geral", "Visão geral", "i-grid"],
    ["usuarios", "Usuários", "i-user"],
    ["clientes", "Clientes", "i-build"],
    ["locais", "Locais", "i-pin"],
    ["equipamentos", "Equipamentos", "i-mon"],
    ["api-test", "Teste API", "i-gear"],
  ],
  instrutor: [
    ["painel", "Painel", "i-grid"],
    ["tarefas", "Atribuições", "i-check"],
    ["tecnicos", "Técnicos", "i-user"],
    ["api-test", "Teste API", "i-gear"],
  ],
};

function useHash() {
  const [h, setH] = useState(() => location.hash.slice(1));
  useEffect(() => {
    const f = () => setH(location.hash.slice(1));
    window.addEventListener("hashchange", f);
    return () => window.removeEventListener("hashchange", f);
  }, []);
  return h;
}

function useAuth() {
  const [authState, setAuthState] = useState(() => {
    // Verificar se há token salvo (modo real)
    const token = localStorage.getItem('authToken') || sessionStorage.getItem('authToken');
    const role = localStorage.getItem('userRole') || sessionStorage.getItem('userRole');
    const email = localStorage.getItem('userEmail') || sessionStorage.getItem('userEmail');
    
    // Verificar modo demonstração
    if (!token && !import.meta.env.VITE_API_URL) {
      const demoUser = localStorage.getItem('demoUser');
      if (demoUser) {
        try {
          const { role: demoRole, email: demoEmail } = JSON.parse(demoUser);
          return { 
            isAuthenticated: true, 
            role: demoRole, 
            email: demoEmail,
            token: null,
            isDemo: true 
          };
        } catch (e) {
          console.error("Erro ao parse demo user:", e);
        }
      }
    }
    
    return { 
      isAuthenticated: !!token, 
      role, 
      email, 
      token,
      isDemo: false
    };
  });

  const login = (role, email, token = null, remember = true) => {
    const auth = { 
      isAuthenticated: true, 
      role, 
      email, 
      token,
      isDemo: !token && !import.meta.env.VITE_API_URL
    };
    
    if (auth.isDemo && remember) {
      localStorage.setItem('demoUser', JSON.stringify({ role, email }));
    }
    
    setAuthState(auth);
  };

  const logout = () => {
    // Limpar tokens e dados
    localStorage.removeItem('authToken');
    localStorage.removeItem('userRole');
    localStorage.removeItem('userEmail');
    localStorage.removeItem('demoUser');
    sessionStorage.removeItem('authToken');
    sessionStorage.removeItem('userRole');
    sessionStorage.removeItem('userEmail');
    
    setAuthState({ 
      isAuthenticated: false, 
      role: null, 
      email: null, 
      token: null,
      isDemo: false 
    });
  };

  return { ...authState, login, logout };
}

export default function App() {
  const hash = useHash();
  const { isAuthenticated, role, email, token, isDemo, login, logout } = useAuth();
  const [db, setDb] = useState(() => ({
    users: initialUsers,
    ...Object.fromEntries(Object.keys(cfg).map((k) => [k, cfg[k].d])),
  }));
  const [pend, setPend] = useState(null);
  const [msg, setMsg] = useState("");
  const timer = useRef();

  const toast = useCallback((m) => {
    setMsg(m);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setMsg(""), 2600);
  }, []);

  const nav = role ? NAV[role] : [];
  const ok = nav.some((n) => n[0] === hash);

  useEffect(() => {
    if (!isAuthenticated) {
      if (hash !== "login") location.hash = "login";
    } else if (!ok) location.hash = nav[0][0];
  }, [isAuthenticated, role, hash, ok]);

  const handleLogin = (role) => {
    const userEmail = email || (role === "instrutor" ? "instrutor@fieldops.com" : "admin@fieldops.com");
    login(role, userEmail, null, true);
    location.hash = NAV[role][0][0];
  };

  const handleLogout = () => {
    logout();
    location.hash = "login";
  };

  const ins = role === "instrutor";
  let page = null;
  if (ok) {
    if (hash === "visao-geral") page = <Overview />;
    else if (hash === "usuarios") page = <Usuarios />;
    else if (hash === "painel") page = <Painel />;
    else if (hash === "api-test") page = <APITest />;
    else page = <Crud key={hash} id={hash} />;
  }

  const userDisplayName = isDemo 
    ? (ins ? "Instrutor" : "Administrador")
    : (email || (ins ? "instrutor@fieldops.com" : "admin@fieldops.com"));

  const userDisplayRole = isDemo 
    ? "Modo Demonstração"
    : (ins ? "Instrutor" : "Administrador");

  return (
    <Ctx.Provider value={{ 
      db, 
      setDb, 
      toast, 
      pend, 
      setPend, 
      authToken: token,
      isDemo,
      apiUrl: import.meta.env.VITE_API_URL 
    }}>
      {!isAuthenticated ? (
        <Login onLogin={handleLogin} toast={toast} />
      ) : (
        <div id="app">
          <aside>
            <div className="top">
              <Icon n="logo" className="logo" />
              <div className="wordmark">FIELD<b>OPS</b></div>
            </div>
            <nav aria-label="Principal">
              {nav.map(([r, label, ic]) => (
                <a key={r} href={"#" + r} aria-current={hash === r ? "page" : undefined}>
                  <Icon n={ic} />{label}
                </a>
              ))}
            </nav>
            <div className="me">
              <div className="who">
                <div className="avatar">{ins ? "I" : "A"}</div>
                <div>
                  <b style={{ fontWeight: 500 }}>{userDisplayRole}</b>
                  <span>{userDisplayName}</span>
                  {isDemo && <small style={{ fontSize: "10px", opacity: 0.7 }}>Demonstração</small>}
                  {!isDemo && import.meta.env.VITE_API_URL && (
                    <small style={{ fontSize: "10px", opacity: 0.7 }}>Backend Ativo</small>
                  )}
                </div>
              </div>
              <button className="logout" onClick={handleLogout}>
                <Icon n="i-out" />Sair
              </button>
            </div>
          </aside>
          <main>{page}</main>
        </div>
      )}
      {msg && <div className="toast" role="status">{msg}</div>}
    </Ctx.Provider>
  );
}