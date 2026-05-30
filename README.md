# EduChain 🎓🔗

> **Plataforma Web3 Educacional:** Distribuição de materiais didáticos digitais via NFTs, protegidos por Smart Contracts, com divisão automática de royalties e custódia segura por garantia Escrow.

O **EduChain** é uma aplicação completa (Full-Stack) construída em Python (Flask) no backend e HTML/CSS/JS moderno no frontend. Ele simula o funcionamento de uma blockchain descentralizada, com transações imutáveis gravadas em um Ledger público, permitindo que professores monetizem suas apostilas e videoaulas de forma segura, e alunos comprem e revendam esses materiais didáticos como licenças digitais protegidas por NFTs.

---

## 🌟 Funcionalidades Principais

*   **Wallet-as-a-Service (Estilo Privy):** Geração determinística e silenciosa de chaves públicas, privadas e endereços hexadecimais de carteiras baseadas apenas no e-mail do usuário.
*   **Publicação de Materiais Didáticos:** Professores podem catalogar apostilas em PDF e packs de videoaulas com preços definidos em reais (BRL).
*   **Proteção e Anti-Plágio (Assinatura Digital):** O sistema impede a publicação de materiais duplicados comparando a assinatura digital (hash SHA-256) dos arquivos na blockchain.
*   **Smart Contract de Compra Direta (Escrow):** O valor da compra fica retido em garantia (Escrow). O aluno tem um período seguro para contestar se o material for inválido.
*   **Cunhagem (Mint) de NFTs de Propriedade:** Cada compra gera um NFT exclusivo atrelado à carteira do aluno, servindo como a sua licença de uso do material didático.
*   **Mercado Secundário (Revenda de Licenças):** Alunos podem anunciar seus NFTs no mercado secundário por novos preços.
*   **Royalties Automáticos:** O Smart Contract de revenda repassa automaticamente **90%** do valor para o aluno vendedor e **10%** como direito autoral (royalties) perpétuo para o professor que criou o material.
*   **Histórico Imutável (Ledger Público):** Um explorador de blocos interativo mostra todas as transações, mints, transferências, disputas e validações ocorrendo na rede EduChain em tempo real.

---

## 🛠️ Tecnologias Utilizadas

*   **Backend:** Python 3, Flask, Hashlib (simulação da criptografia e mineração de blocos).
*   **Frontend:** HTML5 semântico, CSS3 personalizado (layout moderno com Dark Mode), JavaScript moderno (Vanilla JS para chamadas de API assíncronas).
*   **Segurança Criptográfica:** SHA-256 para criação de chaves e hashes de blocos, MD5 para identidades de NFTs.

---

## 📂 Estrutura do Projeto

```
EduChain/
├── app.py                  # Servidor backend Flask e lógica dos Smart Contracts
├── verify_educhain.py      # Script utilitário para auditar e verificar o Ledger da Blockchain
├── RODAR_PLATAFORMA.bat    # Atalho facilitador para iniciar o projeto no Windows
├── LICENSE                 # Licença MIT oficial de direitos autorais
├── .gitignore              # Configuração de arquivos ignorados pelo Git
├── templates/
│   └── index.html          # Interface de usuário unificada (SPA)
└── static/
    ├── styles.css          # Estilização visual (Layout Responsivo & Premium)
    └── app.js              # Lógica de interação frontend e integração com a API
```

---

## 🚀 Como Rodar o Projeto Localmente

### Pré-requisitos
Certifique-se de ter o Python 3 instalado no seu computador.

### Passo 1: Iniciar o Servidor
Você pode iniciar a aplicação de duas formas no Windows:

*   **Opção A (Atalho fácil):** Dê dois cliques no arquivo `RODAR_PLATAFORMA.bat`.
*   **Opção B (Via terminal):** Abra o terminal na pasta do projeto e execute:
    ```powershell
    py app.py
    ```

### Passo 2: Acessar a Plataforma
Abra o seu navegador (Chrome, Edge ou Firefox) e acesse o endereço:
👉 [**http://localhost:5002**](http://localhost:5002)

*(Nota: O projeto roda na porta 5002 por padrão para não entrar em conflito com outros servidores locais).*

---

## ⚖️ Licença

Este projeto está sob a licença **MIT**. Veja o arquivo [LICENSE](LICENSE) para obter mais informações.

Copyright © 2026 **Bruno Souza Melo**
