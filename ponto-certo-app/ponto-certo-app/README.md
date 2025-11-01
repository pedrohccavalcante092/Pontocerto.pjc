# Ponto Certo - React Native App

App mobile para conectar vendedores ambulantes e clientes próximos em tempo real.

## 🚀 Tecnologias

- React Native + Expo
- Expo Router (navegação)
- Supabase (backend, auth, database, realtime)
- React Native Maps (Google Maps)
- Expo Location (geolocalização)

## 📋 Pré-requisitos

- Node.js 18+
- Expo CLI (`npm install -g expo-cli`)
- Conta no Supabase
- Google Maps API Key (para Android/iOS)

## 🔧 Instalação

1. Clone o repositório e entre na pasta do app React Native:
\`\`\`bash
cd react-native-app
\`\`\`

2. Instale as dependências:
\`\`\`bash
npm install
\`\`\`

3. Configure as variáveis de ambiente:
\`\`\`bash
cp .env.example .env
\`\`\`

Edite o arquivo `.env` com suas credenciais do Supabase:
\`\`\`
EXPO_PUBLIC_SUPABASE_URL=https://seu-projeto.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=sua-chave-anon
\`\`\`

4. Configure o Google Maps API Key no `app.json`:
- Obtenha uma chave em: https://console.cloud.google.com/
- Substitua `YOUR_GOOGLE_MAPS_API_KEY` no arquivo `app.json`

5. Execute o banco de dados (use os scripts SQL da pasta `/scripts` do projeto Next.js)

## 🎯 Executar o App

\`\`\`bash
# Iniciar o servidor Expo
npm start

# Executar no Android
npm run android

# Executar no iOS
npm run ios

# Executar na web
npm run web
\`\`\`

## 📱 Estrutura do App

\`\`\`
app/
├── _layout.tsx          # Layout raiz com navegação
├── index.tsx            # Tela de boas-vindas
├── auth/
│   ├── register.tsx     # Cadastro
│   └── login.tsx        # Login
├── (client)/
│   └── map.tsx          # Mapa para clientes
├── (vendor)/
│   ├── panel.tsx        # Painel do vendedor
│   └── products.tsx     # Gerenciar produtos
└── profile.tsx          # Perfil do usuário

lib/
├── supabase.ts          # Cliente Supabase
├── types.ts             # TypeScript types
└── location-service.ts  # Serviços de geolocalização
\`\`\`

## 🗺️ Funcionalidades

### Cliente
- Ver vendedores ativos no mapa em tempo real
- Filtrar por categoria
- Ver cardápio dos vendedores
- Contatar via WhatsApp
- Calcular distância

### Vendedor
- Ativar/desativar modo de venda
- Compartilhar localização em tempo real
- Gerenciar cardápio (adicionar, editar, excluir produtos)
- Ver estatísticas

## 🔐 Segurança

- Autenticação via Supabase Auth
- Row Level Security (RLS) no banco de dados
- Permissões de localização solicitadas ao usuário

## 📦 Build para Produção

\`\`\`bash
# Android
eas build --platform android

# iOS
eas build --platform ios
\`\`\`

## 🤝 Contribuindo

Contribuições são bem-vindas! Sinta-se à vontade para abrir issues e pull requests.

## 📄 Licença

Este projeto está sob a licença MIT.
