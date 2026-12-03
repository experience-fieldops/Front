# USUÁRIOS DO BACKEND PARA POSTMAN

## Endpoint de Login:
**POST** `http://localhost:8085/api/public/auth/login`

## Credenciais disponíveis:

### 1. ADMIN FieldOps
- **Email:** `admin@fieldops.com`
- **Senha:** `Admin123`
- **Role:** `ADMIN`
- **Nome:** Admin FieldOps
- **Status:** Ativo

### 2. Desenvolvedor (use este)
- **Email:** `dev@fieldops.com`
- **Senha:** `Admin@123`
- **Role:** `ADMIN`
- **Nome:** Desenvolvedor
- **Status:** Ativo

### 3. Gerente
- **Email:** `gerente@fieldops.com`
- **Senha:** `gerente123`
- **Role:** `MANAGER`
- **Nome:** Carlos Mendes
- **Status:** Ativo

### 4. Inspetor 1
- **Email:** `inspetor@fieldops.com`
- **Senha:** `inspetor123`
- **Role:** `INSPECTOR`
- **Nome:** João Silva
- **Status:** Ativo

### 5. Revisor
- **Email:** `revisor@fieldops.com`
- **Senha:** `revisor123`
- **Role:** `REVIEWER`
- **Nome:** Ana Costa
- **Status:** Ativo

### 6. Inspetor 2
- **Email:** `mferreira@fieldops.com`
- **Senha:** `admin123`
- **Role:** `INSPECTOR`
- **Nome:** Mariana Ferreira
- **Status:** Ativo

### 7. Inspetor 3
- **Email:** `palmeida@fieldops.com`
- **Senha:** `admin123`
- **Role:** `INSPECTOR`
- **Nome:** Pedro Almeida
- **Status:** Ativo

### 8. Gerente 2
- **Email:** `flima@fieldops.com`
- **Senha:** `admin123`
- **Role:** `MANAGER`
- **Nome:** Fernanda Lima
- **Status:** Ativo

### 9. Inspetor 4 (Inativo)
- **Email:** `rsouza@fieldops.com`
- **Senha:** `admin123`
- **Role:** `INSPECTOR`
- **Nome:** Ricardo Souza
- **Status:** Inativo

## Como testar no Postman:

### 1. Login
```
POST http://localhost:8085/api/public/auth/login
Content-Type: application/json

{
    "email": "dev@fieldops.com",
    "password": "Admin@123"
}
```

### 2. Usar o token retornado
No header das próximas requisições:
```
Authorization: Bearer <token-retornado>
Content-Type: application/json
```

### 3. Endpoints disponíveis:
- **GET** `/api/user` - Listar usuários
- **POST** `/api/user` - Criar usuário
- **PUT** `/api/user/{id}` - Atualizar usuário
- **DELETE** `/api/user/{id}` - Excluir usuário
- **GET** `/api/v1/clients` - Listar clientes (24)
- **GET** `/api/v1/locations` - Listar locais (39)
- **GET** `/api/v1/equipment` - Listar equipamentos (58)
- **GET** `/api/v1/inspection-templates` - Templates de inspeção
- **GET** `/api/v1/inspection-orders` - Ordens de inspeção
- **GET** `/api/v1/reviews` - Revisões

## Recomendação para testes:
Use **`dev@fieldops.com`** com senha **`Admin@123`** - tem permissões ADMIN completas.

---

**Nota:** Todos os usuários (exceto Ricardo Souza) estão **Ativos**. Ricardo Souza está **Inativo** para demonstração.