# 🔒 Análise de Segurança do Sistema TI Vista Ágil

**Data da Análise:** 13/10/2025  
**Versão do Sistema:** 1.0  
**Avaliação Geral:** **5/10** ⚠️

---

## 📊 Resumo Executivo

O sistema possui **fundamentos de segurança adequados**, mas tem **vulnerabilidades críticas** que precisam ser corrigidas antes de um ambiente de produção.

### Classificação por Categoria:

| Categoria                   | Nota | Status               |
| --------------------------- | ---- | -------------------- |
| **Autenticação**            | 6/10 | ⚠️ Precisa melhorias |
| **Autorização**             | 7/10 | ✅ Bom               |
| **Criptografia**            | 4/10 | ❌ Crítico           |
| **Proteção de Dados**       | 5/10 | ⚠️ Precisa melhorias |
| **Validação de Entrada**    | 7/10 | ✅ Bom               |
| **Logs e Auditoria**        | 3/10 | ❌ Insuficiente      |
| **Proteção contra Ataques** | 4/10 | ❌ Vulnerável        |
| **Configuração**            | 4/10 | ❌ Insegura          |

---

## ✅ Pontos Fortes

### 1. **Hashing de Senhas com Bcrypt** ✅

```python
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
```

- ✅ Usa bcrypt (algoritmo forte)
- ✅ Senhas nunca armazenadas em texto plano
- ✅ Salt automático

### 2. **Autenticação JWT** ✅

```python
encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
```

- ✅ Token stateless
- ✅ Expiração configurável
- ✅ Verificação de claims

### 3. **RBAC (Role-Based Access Control)** ✅

```python
def has_permission(required_permission: str):
    # Verifica permissões do usuário
```

- ✅ Sistema de funções e permissões
- ✅ Controle granular de acesso
- ✅ Verificação em rotas protegidas

### 4. **Validação de Entrada (Pydantic)** ✅

```python
class EquipamentoBase(BaseModel):
    nome: str = Field(max_length=200)
    ip: Optional[str] = Field(max_length=100, default=None)
```

- ✅ Validação automática de tipos
- ✅ Limites de tamanho
- ✅ Campos obrigatórios

### 5. **Proteção SQL Injection (ORM)** ✅

```python
db.query(Usuario).filter(Usuario.email == email).first()
```

- ✅ SQLAlchemy ORM
- ✅ Queries parametrizadas
- ✅ Sem concatenação de strings

### 6. **Verificação de Usuário Ativo** ✅

```python
if not user.ativo:
    return False
```

- ✅ Usuários desativados não podem logar

---

## ❌ Vulnerabilidades Críticas

### 🚨 1. **SECRET_KEY Hardcoded** - CRÍTICO

**Localização:** `server-py/app/auth.py:17`

```python
SECRET_KEY = "sua-chave-secreta-muito-segura-aqui"
```

**Problema:**

- ❌ Chave JWT exposta no código
- ❌ Todos os tokens podem ser forjados
- ❌ Impossível rotacionar chave

**Impacto:** 🔴 **CRÍTICO** - Permite forjar tokens de qualquer usuário

**Correção:**

```python
# auth.py
SECRET_KEY = os.getenv("SECRET_KEY")
if not SECRET_KEY:
    raise ValueError("SECRET_KEY environment variable is required")
```

```env
# .env
SECRET_KEY=sua-chave-realmente-segura-gerada-com-openssl-aqui-min-32-chars
```

**Gerar chave forte:**

```bash
python -c "import secrets; print(secrets.token_urlsafe(32))"
```

---

### 🚨 2. **Token JWT no localStorage** - ALTO RISCO

**Localização:** `src/contexts/AuthContext.tsx:106-107`

```typescript
localStorage.setItem("auth_token", data.access_token);
```

**Problema:**

- ❌ Vulnerável a XSS (Cross-Site Scripting)
- ❌ JavaScript malicioso pode roubar token
- ❌ Token acessível por qualquer script

**Impacto:** 🔴 **ALTO** - Roubo de sessão via XSS

**Correção:**

```typescript
// Usar httpOnly cookies (requer mudança no backend)
// Backend deve enviar cookie httpOnly:
response.set_cookie(
    key="auth_token",
    value=token,
    httponly=True,  # Não acessível via JavaScript
    secure=True,    # Apenas HTTPS
    samesite="strict"  # Proteção CSRF
)
```

---

### 🚨 3. **Sem Rate Limiting** - ALTO RISCO

**Problema:**

- ❌ Sem limite de tentativas de login
- ❌ Vulnerável a brute force
- ❌ Sem proteção contra ataques DDoS

**Impacto:** 🔴 **ALTO** - Ataques de força bruta

**Correção:**

```python
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded

limiter = Limiter(key_func=get_remote_address)
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

@app.post("/login")
@limiter.limit("5/minute")  # Máximo 5 tentativas por minuto
async def login(request: Request, ...):
    ...
```

---

### ⚠️ 4. **CORS Muito Permissivo** - MÉDIO RISCO

**Localização:** `server-py/app/main.py:34-52`

```python
allow_origins=[
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    # ... muitos outros
],
allow_methods=["*"],
allow_headers=["*"],
```

**Problema:**

- ⚠️ Aceita qualquer método HTTP
- ⚠️ Aceita qualquer header
- ⚠️ Múltiplos origins (dev + produção)

**Impacto:** 🟡 **MÉDIO** - Possível CSRF

**Correção:**

```python
import os

ALLOWED_ORIGINS = os.getenv("ALLOWED_ORIGINS", "").split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,  # Apenas origins necessários
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "PATCH"],  # Explícito
    allow_headers=["Content-Type", "Authorization"],  # Explícito
)
```

---

### ⚠️ 5. **Sem Proteção CSRF** - MÉDIO RISCO

**Problema:**

- ❌ Sem tokens CSRF
- ❌ Requisições podem ser forjadas
- ❌ Sem validação de origem

**Impacto:** 🟡 **MÉDIO** - Cross-Site Request Forgery

**Correção:**

```python
from fastapi_csrf_protect import CsrfProtect

@app.post("/equipamentos")
async def create_equipment(
    request: Request,
    csrf_protect: CsrfProtect = Depends(),
    ...
):
    await csrf_protect.validate_csrf(request)
    ...
```

---

### ⚠️ 6. **Sem Logs de Segurança** - MÉDIO RISCO

**Problema:**

- ❌ Sem log de tentativas de login
- ❌ Sem log de acessos negados
- ❌ Sem auditoria de ações críticas

**Impacto:** 🟡 **MÉDIO** - Dificulta detecção de ataques

**Correção:**

```python
import logging

security_logger = logging.getLogger("security")

def authenticate_user(db: Session, email: str, password: str):
    user = db.query(Usuario).filter(Usuario.email == email).first()
    if not user:
        security_logger.warning(f"Login failed: user not found - {email}")
        return False
    if not verify_password(password, user.senha):
        security_logger.warning(f"Login failed: wrong password - {email}")
        return False
    security_logger.info(f"Login successful - {email}")
    return user
```

---

### ⚠️ 7. **Sem Validação de Força de Senha** - BAIXO RISCO

**Problema:**

- ❌ Aceita senhas fracas
- ❌ Sem requisitos mínimos
- ❌ Sem verificação de senhas comuns

**Impacto:** 🟢 **BAIXO** - Senhas fracas

**Correção:**

```python
import re

def validate_password_strength(password: str) -> bool:
    """
    Senha deve ter:
    - Mínimo 8 caracteres
    - Pelo menos 1 maiúscula
    - Pelo menos 1 minúscula
    - Pelo menos 1 número
    - Pelo menos 1 caractere especial
    """
    if len(password) < 8:
        raise HTTPException(400, "Senha deve ter no mínimo 8 caracteres")

    if not re.search(r"[A-Z]", password):
        raise HTTPException(400, "Senha deve ter pelo menos 1 letra maiúscula")

    if not re.search(r"[a-z]", password):
        raise HTTPException(400, "Senha deve ter pelo menos 1 letra minúscula")

    if not re.search(r"\d", password):
        raise HTTPException(400, "Senha deve ter pelo menos 1 número")

    if not re.search(r"[!@#$%^&*(),.?\":{}|<>]", password):
        raise HTTPException(400, "Senha deve ter pelo menos 1 caractere especial")

    return True
```

---

### ⚠️ 8. **Sem HTTPS Enforced** - MÉDIO RISCO

**Problema:**

- ❌ Permite HTTP
- ❌ Dados trafegam em texto plano
- ❌ Tokens podem ser interceptados

**Impacto:** 🟡 **MÉDIO** - Man-in-the-middle

**Correção:**

```python
from fastapi.middleware.httpsredirect import HTTPSRedirectMiddleware

if os.getenv("ENVIRONMENT") == "production":
    app.add_middleware(HTTPSRedirectMiddleware)
```

---

### ⚠️ 9. **Sem 2FA/MFA** - BAIXO RISCO

**Problema:**

- ❌ Apenas senha como autenticação
- ❌ Sem segundo fator

**Impacto:** 🟢 **BAIXO** - Conta comprometida se senha vazada

**Sugestão:** Implementar TOTP (Google Authenticator, Authy)

---

### ⚠️ 10. **Sem Validação de IP/MAC no Frontend** - BAIXO RISCO

**Problema:**

- ❌ Campos IP e MAC aceitam qualquer valor
- ❌ Sem validação de formato

**Impacto:** 🟢 **BAIXO** - Dados inconsistentes

**Correção:**

```typescript
const validateIP = (ip: string): boolean => {
  const regex = /^(\d{1,3}\.){3}\d{1,3}$/;
  return regex.test(ip);
};

const validateMAC = (mac: string): boolean => {
  const regex = /^([0-9A-Fa-f]{2}[:-]){5}([0-9A-Fa-f]{2})$/;
  return regex.test(mac);
};
```

---

## 🎯 Plano de Ação Recomendado

### 🔴 **Prioridade 1 - CRÍTICO (Resolver IMEDIATAMENTE)**

1. **Mover SECRET_KEY para variável de ambiente**

   - Gerar chave forte com `secrets.token_urlsafe(32)`
   - Adicionar ao `.env`
   - Remover do código

2. **Implementar Rate Limiting no login**

   - Instalar `slowapi`
   - Limitar a 5 tentativas/minuto

3. **Adicionar logs de segurança**
   - Logar tentativas de login
   - Logar acessos negados
   - Logar mudanças de permissões

---

### 🟡 **Prioridade 2 - ALTO (Resolver em 1 semana)**

4. **Migrar token para httpOnly cookies**

   - Configurar cookie httpOnly no backend
   - Remover localStorage do frontend
   - Adicionar proteção CSRF

5. **Restringir CORS**

   - Limitar origins por ambiente
   - Especificar métodos e headers
   - Usar variáveis de ambiente

6. **Implementar HTTPS**
   - Configurar certificado SSL
   - Forçar redirecionamento HTTPS
   - Configurar HSTS headers

---

### 🟢 **Prioridade 3 - MÉDIO (Resolver em 1 mês)**

7. **Validação de força de senha**

   - Mínimo 8 caracteres
   - Requisitos de complexidade
   - Verificar senhas comuns

8. **Proteção CSRF completa**

   - Implementar tokens CSRF
   - Validar em todas as rotas de escrita

9. **Auditoria completa**

   - Log de todas as ações críticas
   - Tabela de auditoria no banco
   - Dashboard de segurança

10. **Validação de formato IP/MAC**
    - Validar formato no frontend
    - Validar formato no backend
    - Normalizar formatos

---

### 🔵 **Prioridade 4 - BAIXO (Futuro)**

11. **Implementar 2FA/MFA**

    - TOTP com Google Authenticator
    - Backup codes
    - SMS como alternativa

12. **Política de rotação de senhas**

    - Expiração de senha em 90 dias
    - Histórico de senhas
    - Notificação de expiração

13. **Monitoramento de segurança**
    - Alertas de tentativas suspeitas
    - Análise de comportamento
    - IP whitelisting/blacklisting

---

## 📋 Checklist de Segurança

### Backend

- [ ] SECRET_KEY em variável de ambiente
- [ ] Rate limiting implementado
- [ ] Logs de segurança configurados
- [ ] HTTPS enforced
- [ ] CORS restrito
- [ ] Proteção CSRF
- [ ] Validação de força de senha
- [ ] httpOnly cookies para tokens
- [ ] Auditoria de ações críticas
- [ ] Timeouts de sessão configurados

### Frontend

- [ ] Remover token do localStorage
- [ ] Validação de formato IP/MAC
- [ ] Sanitização de inputs
- [ ] Proteção contra XSS
- [ ] Content Security Policy (CSP)
- [ ] Validação de formulários
- [ ] Mensagens de erro genéricas (não expor detalhes)

### Infraestrutura

- [ ] HTTPS configurado
- [ ] Firewall configurado
- [ ] Backup automático
- [ ] Monitoramento de logs
- [ ] Atualização de dependências
- [ ] Scan de vulnerabilidades (npm audit, pip audit)

### Processos

- [ ] Política de senhas documentada
- [ ] Treinamento de segurança para equipe
- [ ] Plano de resposta a incidentes
- [ ] Revisão de código com foco em segurança
- [ ] Testes de penetração periódicos

---

## 🔍 Ferramentas Recomendadas

### Análise de Vulnerabilidades

```bash
# Python
pip install safety
safety check

# JavaScript
npm audit
npm audit fix

# OWASP ZAP (testes de penetração)
# Burp Suite (análise de requisições)
```

### Monitoramento

- **Sentry**: Monitoramento de erros
- **Prometheus + Grafana**: Métricas
- **ELK Stack**: Análise de logs
- **fail2ban**: Bloqueio automático de IPs suspeitos

---

## 📊 Comparação com Padrões de Mercado

| Requisito OWASP Top 10            | Status | Cobertura |
| --------------------------------- | ------ | --------- |
| A01 - Broken Access Control       | ⚠️     | 70%       |
| A02 - Cryptographic Failures      | ❌     | 40%       |
| A03 - Injection                   | ✅     | 90%       |
| A04 - Insecure Design             | ⚠️     | 60%       |
| A05 - Security Misconfiguration   | ❌     | 40%       |
| A06 - Vulnerable Components       | ⚠️     | 70%       |
| A07 - Auth/Auth Failures          | ⚠️     | 60%       |
| A08 - Software/Data Integrity     | ⚠️     | 50%       |
| A09 - Logging/Monitoring          | ❌     | 30%       |
| A10 - Server-Side Request Forgery | ✅     | 80%       |

---

## 💡 Conclusão

### Nota Final: **5/10** ⚠️

O sistema está **adequado para ambiente de desenvolvimento**, mas **NÃO está pronto para produção** sem as correções críticas.

### Resumo:

- ✅ **Pontos Fortes:** RBAC, Bcrypt, JWT, ORM, Validação Pydantic
- ❌ **Pontos Críticos:** SECRET_KEY hardcoded, Token no localStorage, Sem rate limiting
- ⚠️ **Melhorias Necessárias:** Logs, CORS, CSRF, Força de senha, HTTPS

### Recomendação:

**Implementar Prioridade 1 e 2 (itens 1-6) ANTES de ir para produção.**

---

**Preparado por:** Análise Automatizada  
**Revisão Necessária:** ✅ Recomenda-se auditoria profissional antes de produção  
**Próxima Revisão:** Após implementação das correções
