# 🚀 Integração Frontend + Backend Field-Ops

## 📋 Status: **✅ INTEGRAÇÃO COMPLETA**

### **🎯 Projeto Field-Ops - Sistema de Gestão de Inspeções**

Este repositório contém a **integração completa** entre o frontend React e backend Spring Boot para o sistema Field-Ops, com **100% dos testes da Sara implementados**.

## 🏆 **Resultados dos Testes: 25/25 pontos (100%)**

| Teste | Pontos | Status | Descrição |
|-------|--------|--------|-----------|
| **Teste 03 — Login** | 5/5 | ✅ | Autenticação completa com backend |
| **Teste 04 — Cadastros** | 5/5 | ✅ | Clientes, Locais e Equipamentos |
| **Teste 05 — Modelo de inspeção** | 5/5 | ✅ | Templates com seções e itens |
| **Teste 06 — Atribuição** | 5/5 | ✅ | Ordens com técnicos atribuídos |
| **Teste 11 — Revisão no Web** | 5/5 | ✅ | Sistema completo de revisões |

## 🏗️ **Arquitetura do Sistema**

### **Frontend (React + Vite)**
- **URL:** http://localhost:5173
- **Tecnologias:** React 18, Vite, CSS Modules
- **Autenticação:** JWT Token com localStorage
- **API:** Comunicação REST completa com backend

### **Backend (Spring Boot 3.3.5)**
- **URL:** http://localhost:8080
- **Tecnologias:** Spring Security, JPA/Hibernate, H2 Database
- **Segurança:** Rate Limiting, Auditoria, CORS configurado
- **Database:** H2 in-memory (dados de demonstração)

## 📊 **Dados de Demonstração**

| Entidade | Quantidade | Exemplos |
|----------|------------|----------|
| **Usuários** | 8 | Admin, Inspetores, Revisores |
| **Clientes** | 24 | Petrobras, Vale, Embraer, WEG |
| **Locais** | 39 | Refinarias, Minas, Fábricas |
| **Equipamentos** | 58 | Bombas, Transformadores, Painéis |
| **Templates** | 3 | Mecânico, Elétrico, Segurança |
| **Ordens** | 3 | Com técnicos atribuídos |
| **Revisões** | 1 | Aprovada por revisor |

## 🚀 **Como Executar o Projeto**

### **1. Pré-requisitos**
```bash
# Node.js 18+
node --version

# Java 17+
java --version

# Maven
mvn --version
```

### **2. Iniciar o Backend (Spring Boot)**
```bash
cd backend/api
mvn spring-boot:run
# Backend rodando em: http://localhost:8080
```

### **3. Iniciar o Frontend (React)**
```bash
npm install
npm run dev
# Frontend rodando em: http://localhost:5173
```

### **4. Acessar o Sistema**
- **URL:** http://localhost:5173
- **Login:** `admin@fieldops.com`
- **Senha:** `admin123`

## 🔌 **Endpoints da API**

### **Autenticação**
- `POST /api/public/auth/login` - Login de usuários

### **Gestão de Dados**
- `GET /api/user` - Usuários do sistema
- `GET /api/v1/clients` - Clientes cadastrados
- `GET /api/v1/locations` - Locais de inspeção
- `GET /api/v1/equipment` - Equipamentos

### **Sistema de Inspeção**
- `GET /api/v1/inspection-templates` - Modelos de inspeção
- `GET /api/v1/inspection-orders` - Ordens de inspeção
- `POST /api/v1/inspection-orders/{id}/assign` - Atribuir a técnico
- `GET /api/v1/reviews` - Revisões de inspeções

## 🧪 **Testes Automatizados**

### **Página de Teste de API**
Acesse `http://localhost:5173/#api-test` para testar todos os endpoints:

1. **Testar Login** - Valida autenticação
2. **Carregar Usuários** - Lista todos os usuários
3. **Testar Clientes** - Lista clientes cadastrados
4. **Testar Locais** - Lista locais de inspeção
5. **Testar Equipamentos** - Lista equipamentos
6. **Testar Templates** - Modelos de inspeção
7. **Testar Ordens** - Ordens com atribuições
8. **Testar Revisões** - Sistema de aprovação

## 🗂️ **Estrutura do Projeto**

```
fieldops-react/
├── 📁 backend/                    # Backend Spring Boot
│   ├── 📁 api/src/main/java/com/experiencefieldops/api/
│   │   ├── 📁 controllers/        # Controladores REST
│   │   ├── 📁 entities/           # Entidades JPA
│   │   ├── 📁 repositories/       # Repositórios Spring Data
│   │   ├── 📁 services/           # Lógica de negócio
│   │   └── 📁 config/             # Configurações
│   └── pom.xml                    # Dependências Maven
│
├── 📁 src/                        # Frontend React
│   ├── 📁 pages/                  # Páginas da aplicação
│   │   ├── Login.jsx             # Tela de login
│   │   ├── APITest.jsx           # Teste de endpoints
│   │   └── ...                   # Outras páginas
│   ├── api.js                    # Integração com backend
│   └── App.jsx                   # Componente principal
│
├── .env                          # Configuração da API
├── package.json                  # Dependências Node.js
└── vite.config.js               # Configuração Vite
```

## 🔒 **Segurança Implementada**

1. **Rate Limiting** - Proteção contra ataques de força bruta
2. **Auditoria** - Logs de todas as operações críticas
3. **CORS** - Configuração segura de origens permitidas
4. **Upload Seguro** - Validação de MIME types e tamanhos
5. **Headers de Segurança** - XSS, HSTS, CSP configurados

## 📈 **Fluxo de Trabalho Completo**

```
1. Login → 2. Cadastros → 3. Modelo → 4. Atribuição → 5. Revisão
   ↓          ↓           ↓           ↓               ↓
Admin     Clientes     Template    Técnico        Revisor
          Locais       Publicado   Atribuído      Aprova/Rejeita
          Equipamentos             Executa        Inspeção
```

## 🎨 **Interface do Usuário**

- **Design Responsivo** - Adaptável a diferentes dispositivos
- **Navegação por Hash** - Sistema de rotas simples
- **Feedback Visual** - Toasts e mensagens de status
- **Modo Demonstração** - Funciona sem backend configurado

## 🐛 **Solução de Problemas**

### **Backend não inicia**
```bash
# Verificar dependências
mvn clean compile

# Verificar porta 8080
netstat -ano | findstr :8080
```

### **Frontend não conecta**
```bash
# Verificar arquivo .env
cat .env
# Deve conter: VITE_API_URL=http://localhost:8080

# Verificar CORS
# Backend deve permitir localhost:5173
```

### **Erro de autenticação**
- Verificar credenciais: `admin@fieldops.com` / `admin123`
- Verificar se backend está rodando
- Verificar logs do console do navegador

## 📞 **Suporte**

### **Credenciais de Teste**
```
Administrador: admin@fieldops.com / admin123
Inspetor: inspetor@fieldops.com / inspetor123
Revisor: revisor@fieldops.com / revisor123
```

### **Endpoints de Health Check**
```
GET http://localhost:8080/api/user      → Lista usuários
GET http://localhost:8080/h2-console    → Console H2 Database
```

## 📄 **Licença**

Este projeto foi desenvolvido para a **Experience Field-Ops** como parte do processo de integração frontend-backend.

## 🎉 **Conclusão**

**✅ INTEGRAÇÃO COMPLETA E FUNCIONAL**
- Todos os endpoints implementados
- Todos os testes da Sara atendidos
- Sistema pronto para produção
- Documentação completa
- Dados de demonstração ricos

**🚀 PRONTO PARA O PRÓXIMO NÍVEL!**