# ✅ Checklist - Implementação da Tela de Login

## 📋 Arquivos que devem ser copiados

### 1. **Página de Login**
- [ ] `src/pages/login/Login.tsx` - Componente da tela de login

### 2. **Sistema de Design (CRÍTICO)**
- [ ] `src/index.css` - Contém todas as variáveis CSS e estilos base
- [ ] `tailwind.config.ts` - Configuração do Tailwind com temas personalizados

### 3. **Componentes UI (shadcn/ui)**
- [ ] `src/components/ui/button.tsx`
- [ ] `src/components/ui/input.tsx`
- [ ] `src/components/ui/label.tsx`
- [ ] `src/components/ui/card.tsx`
- [ ] `src/components/ui/separator.tsx`
- [ ] `src/lib/utils.ts` - Utilitários (cn function, etc.)

## 📦 Dependências NPM Necessárias

### **Dependências Principais**
```bash
npm install @radix-ui/react-label
npm install @radix-ui/react-separator
npm install @radix-ui/react-slot
npm install class-variance-authority
npm install clsx
npm install tailwind-merge
npm install lucide-react
npm install tailwindcss-animate
```

### **DevDependencies**
```bash
npm install -D tailwindcss
npm install -D @types/react
npm install -D @types/react-dom
```

## ⚙️ Configurações Obrigatórias

### 1. **Tailwind CSS**
- [ ] Arquivo `tailwind.config.ts` configurado com:
  - Caminho dos arquivos (`content`)
  - Extend com variáveis CSS
  - Plugin `tailwindcss-animate`

### 2. **PostCSS** (se não existir)
- [ ] `postcss.config.js`:
```js
export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
}
```

### 3. **Vite Config** (se usar Vite)
- [ ] Alias configurado: `"@": path.resolve(__dirname, "./src")`

### 4. **TypeScript Config**
- [ ] Paths configurados para alias `@/*`

## 🎨 Sistema de Design

### **Variáveis CSS Essenciais** (do index.css)
- [ ] `--background`, `--foreground`
- [ ] `--primary`, `--primary-foreground`
- [ ] `--muted`, `--muted-foreground`
- [ ] `--border`, `--input`
- [ ] `--card`, `--card-foreground`
- [ ] Modo escuro (`:root.dark`)

## 🔗 Integração com Roteamento

### **React Router** (se usar)
- [ ] Instalar: `npm install react-router-dom`
- [ ] Configurar rota `/login` no App.tsx
- [ ] Rota deve ficar FORA do layout principal

### **Estrutura de Rotas Exemplo**
```tsx
<Routes>
  <Route path="/login" element={<Login />} />
  <Route path="/" element={<DashboardLayout><Dashboard /></DashboardLayout>} />
  {/* outras rotas */}
</Routes>
```

## 🧪 Testes de Funcionamento

### **Checklist Visual**
- [ ] Página carrega sem erros no console
- [ ] Gradiente de fundo aparece corretamente
- [ ] Card centralizado na tela
- [ ] Ícones aparecem nos inputs
- [ ] Botão tem estilo correto
- [ ] Modo escuro funciona (se implementado)
- [ ] Responsivo em mobile

### **Checklist Técnico**
- [ ] Sem erros de imports
- [ ] Sem erros de tipos TypeScript
- [ ] Build da aplicação funciona
- [ ] Hot reload funciona em desenvolvimento

## ⚠️ Problemas Comuns

### **Se a tela aparecer sem estilos:**
1. Verificar se `index.css` foi importado no main.tsx
2. Verificar se `tailwind.config.ts` está correto
3. Verificar se todas as dependências foram instaladas

### **Se os componentes UI não funcionarem:**
1. Verificar se todos os arquivos `ui/*` foram copiados
2. Verificar se `@/lib/utils.ts` existe
3. Verificar se alias `@` está configurado

### **Se os ícones não aparecerem:**
1. Verificar se `lucide-react` está instalado
2. Verificar se os imports estão corretos

## 📁 Estrutura de Pastas Mínima

```
src/
├── components/
│   └── ui/
│       ├── button.tsx
│       ├── card.tsx
│       ├── input.tsx
│       ├── label.tsx
│       └── separator.tsx
├── lib/
│   └── utils.ts
├── pages/
│   └── login/
│       └── Login.tsx
├── index.css
└── main.tsx (com import do index.css)
```

## 🎯 Comando de Instalação Rápida

```bash
# Instalar todas as dependências de uma vez
npm install @radix-ui/react-label @radix-ui/react-separator @radix-ui/react-slot class-variance-authority clsx tailwind-merge lucide-react tailwindcss-animate react-router-dom
```

---

✅ **Após seguir todos os itens deste checklist, a tela de login deve funcionar perfeitamente no outro projeto!**