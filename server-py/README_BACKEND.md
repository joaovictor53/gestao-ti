# Scripts de Inicialização do Backend

Este diretório contém scripts para facilitar a inicialização do backend do TI Vista Agil.

## Scripts Disponíveis

### 1. `start_backend.bat` (Batch Script)
- **Uso**: Duplo clique no arquivo ou execute `start_backend.bat` no prompt de comando
- **Compatibilidade**: Funciona em qualquer versão do Windows
- **Características**:
  - Ativa automaticamente o ambiente virtual
  - Verifica se as dependências estão instaladas
  - Inicia o servidor FastAPI com hot reload
  - Mostra URLs de acesso (local e rede)

### 2. `start_backend.ps1` (PowerShell Script)
- **Uso**: Clique com botão direito → "Executar com PowerShell" ou execute `./start_backend.ps1` no PowerShell
- **Compatibilidade**: Requer PowerShell (disponível por padrão no Windows 10+)
- **Características**:
  - Interface mais colorida e informativa
  - Melhor tratamento de erros
  - Ativa automaticamente o ambiente virtual
  - Verifica dependências e mostra mensagens claras

## Pré-requisitos

Antes de usar os scripts, certifique-se de que:

1. **Python está instalado** (versão 3.8+)
2. **Ambiente virtual foi criado**:
   ```bash
   python -m venv .venv
   ```
3. **Dependências foram instaladas**:
   ```bash
   .venv\Scripts\activate
   pip install -r requirements.txt
   ```

## URLs de Acesso

Após iniciar o backend, ele estará disponível em:

- **Local**: http://localhost:8000
- **Rede**: http://172.16.0.63:8000
- **Documentação da API**: http://localhost:8000/docs

## Solução de Problemas

### Erro: "Ambiente virtual não encontrado"
```bash
python -m venv .venv
```

### Erro: "uvicorn não está instalado"
```bash
.venv\Scripts\activate
pip install -r requirements.txt
```

### Erro: "Porta 8000 já está em uso"
- Verifique se outro processo está usando a porta 8000
- Pare o processo existente ou mude a porta no script

### PowerShell: "Execução de scripts está desabilitada"
```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

## Parar o Servidor

- Pressione `Ctrl + C` no terminal onde o servidor está rodando
- Ou feche a janela do terminal

## Logs e Debugging

O servidor roda com `--reload`, então:
- Mudanças no código são detectadas automaticamente
- O servidor reinicia quando arquivos são modificados
- Logs aparecem em tempo real no terminal