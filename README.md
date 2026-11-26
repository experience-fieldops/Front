# FieldOps

Plataforma de inspeção em campo (React + Vite). Telas: login, administrador (visão geral, usuários, clientes, locais, equipamentos) e instrutor (painel, atribuições, técnicos).

## Rodar

```bash
npm install
npm run dev      # desenvolvimento
npm run build    # gera a pasta dist
```

## Demonstração

Entre com qualquer e-mail válido e senha de 4+ caracteres. E-mails que começam com `instrutor` abrem o painel do instrutor; os demais abrem o do administrador. Os dados ficam em memória.

## Integração com o back-end

- Copie `.env.example` para `.env` e preencha `VITE_API_URL`.
- `src/api.js` descreve as rotas sugeridas. Hoje só o salvamento de atribuições chama a API; o login (perfil) e a leitura das listas ainda precisam ser ligados.
- O perfil (`admin` ou `instrutor`) deve vir da resposta do login (veja `src/pages/Login.jsx`).

## Estrutura

- `src/data.js` dados de exemplo e configuração das telas genéricas
- `src/pages/Crud.jsx` tela genérica (clientes, locais, equipamentos, atribuições, técnicos)
- `src/index.css` estilos (tema claro/escuro automático)
