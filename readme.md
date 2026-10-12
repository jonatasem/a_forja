# 🚀 Sistema de Autenticação e Gestão de Usuários

Projeto Fullstack desenvolvido com Node.js, Express, Prisma ORM e React, oferecendo uma solução completa para cadastro de usuários, autenticação e fluxo seguro de recuperação de senha via tokens.

---

## 📷 Demonstração

![Preview do Projeto](./.github/preview.png)

> Substitua o caminho ./.github/preview.png pela imagem real do seu projeto.

---

## 🛠️ Tecnologias Utilizadas

### *Backend*
- *Node.js* com *TypeScript*
- *Fastify* (Framework HTTP)
- *Prisma ORM* (Integração com Banco de Dados)
- *BcryptJS* (Hash e criptografia de senhas)
- *Crypto* (Geração de tokens seguros de recuperação)

### *Frontend*
- *React* (com Hooks e TypeScript)
- *Axios* (Cliente HTTP para integração)
tailwindcss
react-router
lucide-react

---

## 🎯 Funcionalidades

- [x] *Cadastro de Clientes*:
  - Validação de e-mail e telefone únicos no banco.
  - Criptografia de senha antes de salvar.
  - Atribuição automática da role padrão (CLIENT).

- [x] *Criar agendamento*
- [x] *Buscar barbeiros ativos*
- [x] *buscar serviços oferecidos pela barbearia(ativos)*
- [x] *Buscar os horarios disponíveis dos barbeiros (ativos)*

(em desenvolviemento "pagina do administador"

{

    funconalidades em andamento
    
   (cliente) visualizar seus agendamentos realizados.

   (admin) visualizar todos os agendamentos, ver a lista de clientes, ao clicar, e abrir um pop up passando o id e mostrando a lista de todos os agemdamentos daquela pessoa, incluindo um grafico simples de metrica mostrando quanto aquele cliente gastou, ou, a quantos dias ele nao vem(calculo que sera desenvolvido com base nos ultimos agendamentos, fazer uma media da frequencia.)

   ter opções de clientes vip etec...
}) 

- [x] *Recuperação de Senha*:
  - *Solicitação*: Geração de token com validade de 1 hora.
  - *Redefinição*: Troca de senha usando o token gerado e expiração automática após o uso.

---

## ⚙️ Como Executar o Projeto

### *Pré-requisitos*
- Node.js (v18 ou superior)
- Gerenciador de pacotes (npm ou yarn)
- Banco de dados PostgreSQL (ou SQLite/MySQL configurado no Prisma)

---

### 1️⃣ Backend

```bash
# Entre na pasta do backend
cd backend

# Instale as dependências
npm install

# Execute as migrações do Prisma
npx prisma migrate dev

# Inicie o servidor de desenvolvimento
npm run dev