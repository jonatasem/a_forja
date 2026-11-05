# Usa a imagem oficial do Node.js baseada em Alpine
FROM node:20-alpine AS builder

# Define o diretório de trabalho dentro do container
WORKDIR /app

# DECLARA O ARGUMENTO DE BUILD QUE VEM DO COMPOSE
ARG NEXT_PUBLIC_API_URL
# TRANSFORMA EM VARIÁVEL DE AMBIENTE PARA O NEXT.JS ENXERGAR NO BUILD
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL

# Copia os arquivos de dependências
COPY package*.json ./

# Instala todas as dependências do projeto
RUN npm install

# Copia o restante do código do frontend
COPY . .

# Compila a aplicação Next.js para produção (gera a pasta .next)
RUN npm run build

# Estágio de Produção
FROM node:20-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production

# Copia apenas os arquivos necessários para rodar a aplicação compilada
COPY --from=builder /app/public ./public
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static

# Expõe a porta padrão do Next.js
EXPOSE 3000

# Comando para iniciar o Next.js
CMD ["node", "server.js"]