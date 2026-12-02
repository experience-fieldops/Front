import { useState } from "react";
import { Icon, EMAIL } from "../ui";
import { API } from "../api";

// Usuários padrão do backend (baseado no DataSeeder)
const DEFAULT_USERS = [
  { email: "admin@fieldops.com", password: "admin123", role: "admin", name: "Admin FieldOps" },
  { email: "gerente@fieldops.com", password: "gerente123", role: "admin", name: "Carlos Mendes" },
  { email: "inspetor@fieldops.com", password: "inspetor123", role: "instrutor", name: "João Silva" },
  { email: "revisor@fieldops.com", password: "revisor123", role: "admin", name: "Ana Costa" },
  { email: "mferreira@fieldops.com", password: "admin123", role: "instrutor", name: "Mariana Ferreira" },
  { email: "palmeida@fieldops.com", password: "admin123", role: "instrutor", name: "Pedro Almeida" },
  { email: "flima@fieldops.com", password: "admin123", role: "admin", name: "Fernanda Lima" },
  { email: "instrutor@fieldops.com", password: "admin123", role: "instrutor", name: "Instrutor Demo" },
];

export default function Login({ onLogin, toast }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    
    if (!EMAIL.test(email.trim())) {
      return setError("Informe um e-mail válido.");
    }
    
    if (password.length < 4) {
      return setError("A senha precisa ter ao menos 4 caracteres.");
    }
    
    setError("");
    setLoading(true);
    
    try {
      // Primeiro tenta login com backend real
      if (import.meta.env.VITE_API_URL) {
        try {
          const response = await API.login(email.trim(), password);
          
          if (response && response.token && response.user) {
            // Sucesso com backend real
            if (rememberMe) {
              localStorage.setItem('authToken', response.token);
              localStorage.setItem('userRole', response.user.role);
              localStorage.setItem('userEmail', response.user.email);
              localStorage.setItem('userName', response.user.name);
            } else {
              sessionStorage.setItem('authToken', response.token);
              sessionStorage.setItem('userRole', response.user.role);
              sessionStorage.setItem('userEmail', response.user.email);
              sessionStorage.setItem('userName', response.user.name);
            }
            
            // Mapeia role do backend para frontend
            let frontendRole = "admin";
            if (response.user.role === "INSPECTOR" || 
                response.user.role.toLowerCase().includes("inspector") ||
                /^instrutor/i.test(email.trim())) {
              frontendRole = "instrutor";
            }
            
            onLogin(frontendRole);
            return;
          }
        } catch (apiError) {
          console.log("Backend não disponível ou erro na API:", apiError.message);
          // Continua para modo demonstração
        }
      }
      
      // Modo demonstração - verifica usuários padrão
      const user = DEFAULT_USERS.find(u => 
        u.email.toLowerCase() === email.trim().toLowerCase() && 
        u.password === password
      );
      
      if (user) {
        console.log("Modo demonstração: usando usuário padrão", user.email);
        
        if (rememberMe) {
          localStorage.setItem('demoUser', JSON.stringify({ 
            email: user.email, 
            role: user.role, 
            name: user.name 
          }));
        }
        
        toast(`Bem-vindo(a), ${user.name}! (Modo demonstração)`);
        onLogin(user.role);
      } else {
        setError("Credenciais inválidas. Use um dos usuários padrão.");
      }
      
    } catch (error) {
      console.error("Login error:", error);
      setError("Erro ao fazer login. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section id="login">
      <div className="brand-panel">
        <Icon n="logo" className="logo" />
        <div className="wordmark">FIELD<b>OPS</b></div>
        <small>PLATAFORMA DE INSPEÇÃO EM CAMPO</small>
      </div>
      <div className="login-box">
        <h1>Seja bem-vindo(a)!</h1>
        <p className="sub">Realize o login para continuar</p>
        <form onSubmit={submit} noValidate>
          <label className="field">
            <Icon n="i-mail" className="ic" />
            <input 
              type="email" 
              placeholder="E-mail" 
              autoComplete="username" 
              aria-label="E-mail"
              value={email} 
              onChange={(e) => setEmail(e.target.value)}
              disabled={loading}
            />
          </label>
          <label className="field">
            <Icon n="i-lock" className="ic" />
            <input 
              type={showPassword ? "text" : "password"} 
              placeholder="Senha" 
              autoComplete="current-password"
              aria-label="Senha" 
              value={password} 
              onChange={(e) => setPassword(e.target.value)}
              disabled={loading}
            />
            <button 
              className="eye" 
              type="button" 
              aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
              onClick={() => setShowPassword(!showPassword)}
              disabled={loading}
            >
              <Icon n={showPassword ? "i-eye" : "i-eyeoff"} />
            </button>
          </label>
          
          {error && <div className="err" role="alert">{error}</div>}
          
          <label className="row">
            <span className="switch">
              <input 
                type="checkbox" 
                checked={rememberMe} 
                onChange={(e) => setRememberMe(e.target.checked)}
                disabled={loading}
              /><i></i>
            </span>
            Lembrar-me
          </label>
          
          <button 
            className="btn" 
            type="submit" 
            disabled={loading}
          >
            {loading ? "Entrando..." : "Entrar"}
          </button>
          
          <a 
            className="forgot" 
            href="#login"
            onClick={(e) => { 
              e.preventDefault(); 
              toast("Enviaremos o link de recuperação para o e-mail informado."); 
            }}
          >
            Esqueci minha senha
          </a>
          
          {!import.meta.env.VITE_API_URL && (
            <p className="sub" style={{ margin: "14px 0 0" }}>
              Modo demonstração: entre com "instrutor@fieldops.com" para abrir o painel do instrutor.
            </p>
          )}
          
          {import.meta.env.VITE_API_URL && (
            <p className="sub" style={{ margin: "14px 0 0", fontSize: "12px" }}>
              Conectado ao backend em: {import.meta.env.VITE_API_URL}
            </p>
          )}
        </form>
      </div>
    </section>
  );
}