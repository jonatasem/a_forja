# 🚀 Sistema para gestão de barbearia

Projeto desenvolvido para barbearia, permite cadastro de clientes, criar agendamentos, assim como a gestão desses agendamentos, clientes e serviços. 

---

## 📷 Demonstração

![Preview do Projeto](./.github/a_forja.png)

---

## 🛠️ Tecnologias Utilizadas

### *Backend*
- *Node.js* com *TypeScript*
- *Fastify* (Framework HTTP)
- *Prisma ORM* (Mapeamento de objeto relacional)
- *MongoDB* (Integração com Banco de Dados)
- *BcryptJS* (Hash e criptografia de senhas)
- *Crypto* (Geração de tokens seguros de recuperação)
- *Jest* (Testes unitários nos services)

### *Frontend*
- *Next.js* com *TypeScript*
- *Axios* (Cliente HTTP para integração)
- *Tailwind CSS* (Framework para estilização)
- *App Router* (Gerenciamento de rotas)
- *Lucide React* (Biblioteca de ícones)

---

## 🎯 1. Funcionalidades do Sistema

### 🔐 Autenticação e Usuários

* [x] **Cadastro de Clientes**:
* Validação de e-mail e telefone únicos no banco de dados.
* Criptografia de senha (*Bcrypt*) antes de salvar.
* Atribuição automática da role padrão (`CLIENT`).

* [x] **Recuperação de Senha**:
* **Solicitação**: Geração de token com validade de 1 hora.
* **Redefinição**: Troca de senha utilizando o token gerado e expiração automática após o uso.

* [x] **Perfil do Usuário**:
* Atualização da foto de perfil.

### 📅 Agendamentos e Catálogo

* [x] **Criar Agendamento**: Reserva de horário vinculada a um serviço e barbeiro.
* [x] **Listagem de Barbeiros**: Buscar apenas barbeiros ativos.
* [x] **Listagem de Serviços**: Buscar serviços oferecidos pela barbearia (ativos).
* [x] **Consulta de Horários**: Buscar os horários disponíveis dos barbeiros ativos para uma data específica.
* [x] **Visualização do Cliente**: Visualizar histórico e agendamentos futuros realizados pelo próprio cliente.

### 👑 Painel do Administrador (Em Desenvolvimento)

* [x] **Gestão de Agendamentos**:
* Visualizar todos os agendamentos da barbearia.
* Atualizar o status de um agendamento (Confirmado, Concluído, Cancelado).

* [x] **Gestão de Clientes e Métricas**:
* Visualizar a lista completa de clientes cadastrados.
* [x] **Pop-up de Detalhes do Cliente** (ao clicar em um cliente):
* Exibe o ID e histórico de todos os agendamentos daquela pessoa.
* Gráfico simples de métricas:
* Valor total gasto pelo cliente.
* Tempo de ausência (há quantos dias ele não frequenta a barbearia, calculado com base na média de frequência dos últimos agendamentos).

* [x] **Cadastros Administrativos**:
* Cadastrar novos serviços.
* Cadastrar horários de trabalho e folgas dos barbeiros.

---

## ⚙️ Como Executar o Projeto

### *Pré-requisitos*
 
- Docker (versão 29.9.2)
