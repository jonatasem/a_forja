FROM node:20-alpine

WORKDIR /app

# Copia os arquivos de dependência e a pasta do prisma primeiro
COPY package*.json ./
COPY prisma ./prisma/

# Instala todas as dependências (precisa das devDependencies para o 'npm run build' compilar o TS)
RUN npm install
RUN npx prisma generate

# Copia o restante do código do backend
COPY . .

# Compila o TypeScript (gera a pasta 'dist')
RUN npm run build

EXPOSE 3333

# Comando para iniciar o servidor compilado em produção
CMD ["npm", "start"]