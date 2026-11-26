import { useState } from "react";
import { Icon, EMAIL } from "../ui";
import { API } from "../api";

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
      // Modo demonstração - verificar se estamos sem backend
      if (!import.meta.env.VITE_API_URL) {
        console.log("Modo demonstração: usando dados mock");
        // Simulação de login com delay
        await new Promise(resolve => setTimeout(resolve, 500));
        const role = /^instrutor/i.test(email.trim()) ? "instrutor" : "admin";
        if (rememberMe) {
          localStorage.setItem('demoUser', JSON.stringify({ email, role }));
        }
        onLogin(role);
        return;
      }
      
      // Modo real com backend
      const response = await API.login(email.trim(), password);
      
      if (response && response.token && response.role) {
        if (rememberMe) {
          localStorage.setItem('authToken', response.token);
          localStorage.setItem('userRole', response.role);
          localStorage.setItem('userEmail', email.trim());
        } else {
          sessionStorage.setItem('authToken', response.token);
          sessionStorage.setItem('userRole', response.role);
          sessionStorage.setItem('userEmail', email.trim());
        }
        
        // Recupera o perfil baseado na role da resposta
        let frontendRole = "admin";
        if (response.role.toLowerCase().includes("technician") || 
            response.role.toLowerCase().includes("instrutor") ||
            /^instrutor/i.test(email.trim())) {
          frontendRole = "instrutor";
        }
        
        onLogin(frontendRole);
      } else {
        setError("Credenciais inválidas ou erro na resposta do servidor.");
      }
    } catch (error) {
      console.error("Login error:", error);
      setError(error.message || "Erro ao fazer login. Tente novamente.");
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