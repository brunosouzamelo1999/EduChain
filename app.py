import os
import hashlib
import datetime
from flask import Flask, jsonify, request, render_template

# Inicializando o Flask
app = Flask(__name__)

# --- BLOCKCHAIN LEDGER & STATE ---
# Estado em memória simulando a rede descentralizada
WALLETS = {}          # email -> { address, private_key, balance_brl, verified, pending_balance_brl }
BOOKS_CATALOG = {}    # book_id -> { id, title, author_email, price_brl, description, file_hash }
NFTS = {}             # nft_id -> { id, book_id, owner_email, original_author_email }
MARKETPLACE = {}      # nft_id -> { nft_id, price_brl, seller_email }
ESCROW = {}           # nft_id -> { nft_id, amount, buyer_email, seller_email, author_email, seller_cut, author_cut, status }
LEDGER = []           # Lista imutável de blocos gravados

# --- HELPER FUNCTIONS ---

def generate_wallet(email: str) -> dict:
    """
    Gera silenciosamente um par de chaves públicas/privadas criptográficas
    e um endereço com base no e-mail do usuário (Wallet-as-a-Service Privy Style).
    """
    email_clean = email.strip().lower()
    # Chave privada gerada de forma determinística por hash (apenas para fins de simulação segura e reproduzível)
    priv_hash = hashlib.sha256(f"{email_clean}_secret_salt_2026".encode()).hexdigest()
    # Endereço público (Chave pública simulada)
    pub_address = "0x" + hashlib.sha256(priv_hash.encode()).hexdigest()[:40]
    
    return {
        "address": pub_address,
        "private_key": priv_hash[:32],
        "balance_brl": 100.0,  # Novo usuário ganha R$ 100 de saldo inicial para testes!
        "verified": False,
        "pending_balance_brl": 0.0
    }

def add_block_to_ledger(action_type: str, details: dict) -> dict:
    """
    Grava uma nova transação imutável na blockchain (Ledger).
    """
    prev_hash = LEDGER[-1]["hash"] if LEDGER else "0" * 64
    block_index = len(LEDGER) + 1
    timestamp = str(datetime.datetime.now())
    
    block_data = {
        "index": block_index,
        "timestamp": timestamp,
        "action_type": action_type,
        "details": details,
        "previous_hash": prev_hash
    }
    
    # Gera o hash criptográfico do bloco atual (SHA-256)
    block_string = str(block_data).encode()
    block_hash = hashlib.sha256(block_string).hexdigest()
    block_data["hash"] = block_hash
    
    LEDGER.append(block_data)
    return block_data

# --- INITIAL DATA (SEEDING) ---
# Adicionando alguns usuários e livros iniciais para o catálogo não ficar vazio
def seed_initial_data():
    # 1. Cadastra Educadores iniciais
    WALLETS["renato@edu.com"] = generate_wallet("renato@edu.com")
    WALLETS["clara@edu.com"] = generate_wallet("clara@edu.com")
    WALLETS["thiago@edu.com"] = generate_wallet("thiago@edu.com")
    WALLETS["olavo@edu.com"] = generate_wallet("olavo@edu.com")
    
    # Define como Verificados de início
    WALLETS["renato@edu.com"]["verified"] = True
    WALLETS["clara@edu.com"]["verified"] = True
    WALLETS["thiago@edu.com"]["verified"] = True
    WALLETS["olavo@edu.com"]["verified"] = True
    
    # Ajusta saldos dos autores
    WALLETS["renato@edu.com"]["balance_brl"] = 150.0
    WALLETS["clara@edu.com"]["balance_brl"] = 90.0
    
    # 2. Publica Materiais Educacionais no Catálogo
    BOOKS_CATALOG["1"] = {
        "id": "1",
        "title": "Física para o ENEM - Apostila Completa & Aulas",
        "author_email": "renato@edu.com",
        "educator_name": "Prof. Renato",
        "educator_bio": "Mestre pela USP & Ex-Poliedro",
        "material_type": "Apostila PDF",
        "price_brl": 35.0,
        "category": "Física e Matemática",
        "rating": 4.8,
        "rating_count": 3520,
        "best_seller": True,
        "description": "Todo o conteúdo de física mecânica, óptica e eletricidade destrinchado para sua aprovação com mapas mentais.",
        "file_hash": "0x8af53a290bc3771fa3e79e70dcf546b20569ababa"
    }
    BOOKS_CATALOG["2"] = {
        "id": "2",
        "title": "Redação Nota 1000 - Guia Definitivo & Checklist",
        "author_email": "clara@edu.com",
        "educator_name": "Profª. Clara",
        "educator_bio": "Ex-corretora do ENEM & Autora de Sucesso",
        "material_type": "Apostila PDF",
        "price_brl": 25.0,
        "category": "Redação e Humanas",
        "rating": 4.9,
        "rating_count": 8100,
        "best_seller": True,
        "description": "O passo a passo para estruturar sua redação no modelo ENEM com esqueletos prontos de alta pontuação.",
        "file_hash": "0x2c6f1a8e2cb9da77c65a517f07f323a84bde11d"
    }
    BOOKS_CATALOG["3"] = {
        "id": "3",
        "title": "Dominando Python & Data Science - Pack Didático",
        "author_email": "thiago@edu.com",
        "educator_name": "Prof. Thiago",
        "educator_bio": "Tech Lead & Professor Universitário",
        "material_type": "Videoaula Pack",
        "price_brl": 49.00,
        "category": "Tecnologia",
        "rating": 4.7,
        "rating_count": 6500,
        "best_seller": False,
        "description": "Videoaulas e códigos prontos em Python, focados na análise de dados reais do mercado e inteligência artificial.",
        "file_hash": "0x491f43851e19356f14be33e844b08f402b209a8c"
    }
    BOOKS_CATALOG["4"] = {
        "id": "4",
        "title": "Introdução ao Pensamento Crítico e Filosofia",
        "author_email": "olavo@edu.com",
        "educator_name": "Mestre Olavo",
        "educator_bio": "Doutor em Filosofia & Escritor",
        "material_type": "Videoaula Pack",
        "price_brl": 29.90,
        "category": "Filosofia e Sociologia",
        "rating": 4.8,
        "rating_count": 2100,
        "best_seller": False,
        "description": "Um curso compacto guiando você nas grandes correntes filosóficas e na construção lógica do pensamento.",
        "file_hash": "0xebb5a3d8b93aa6ac490243db4cca0894d16df009"
    }
    BOOKS_CATALOG["5"] = {
        "id": "5",
        "title": "Matemática Financeira Descomplicada - Exercícios",
        "author_email": "renato@edu.com",
        "educator_name": "Prof. Renato",
        "educator_bio": "Mestre pela USP & Ex-Poliedro",
        "material_type": "Apostila PDF",
        "price_brl": 15.00,
        "category": "Física e Matemática",
        "rating": 4.6,
        "rating_count": 1780,
        "best_seller": True,
        "description": "Juros simples, compostos e tabelas de amortização explicados com exercícios resolvidos passo a passo.",
        "file_hash": "0xf47644f05f5ceccf0951aa4cb06a4e9f39472e71"
    }
    
    # 3. Grava no histórico
    add_block_to_ledger("BLOCKCHAIN_INIT", {"message": "Rede EduChain inicializada com sucesso."})
    for b_id in sorted(BOOKS_CATALOG.keys(), key=int):
        add_block_to_ledger("BOOK_PUBLISHED", BOOKS_CATALOG[b_id])

seed_initial_data()

# --- API ENDPOINTS ---

@app.route("/api/register", methods=["POST"])
def register_user():
    json_data = request.get_json() or {}
    email = json_data.get("email", "").strip().lower()
    
    if not email or "@" not in email:
        return jsonify({"status": "error", "message": "Por favor, insira um e-mail válido."}), 400
        
    if email not in WALLETS:
        WALLETS[email] = generate_wallet(email)
        add_block_to_ledger("WALLET_CREATED", {
            "email": email,
            "address": WALLETS[email]["address"]
        })
        
    return jsonify({
        "status": "success",
        "message": "Login/Cadastro efetuado com sucesso (Carteira criada silenciosamente).",
        "data": {
            "email": email,
            "address": WALLETS[email]["address"],
            "balance_brl": WALLETS[email]["balance_brl"],
            "verified": WALLETS[email].get("verified", False),
            "pending_balance_brl": WALLETS[email].get("pending_balance_brl", 0.0)
        }
    }), 200

@app.route("/api/wallet", methods=["GET"])
def get_wallet():
    email = request.args.get("email", "").strip().lower()
    if email not in WALLETS:
        return jsonify({"status": "error", "message": "Usuário não encontrado."}), 404
        
    return jsonify({
        "status": "success",
        "data": WALLETS[email]
    }), 200

@app.route("/api/publish", methods=["POST"])
def publish_book():
    json_data = request.get_json() or {}
    email = json_data.get("email", "").strip().lower()
    title = json_data.get("title", "").strip()
    price = float(json_data.get("price", 0.0))
    description = json_data.get("description", "").strip()
    category = json_data.get("category", "Literatura e Ficção").strip()
    educator_name = json_data.get("educator_name", "").strip()
    educator_bio = json_data.get("educator_bio", "").strip()
    material_type = json_data.get("material_type", "Apostila PDF").strip()
    file_hash = json_data.get("file_hash", "").strip()
    
    if email not in WALLETS:
        return jsonify({"status": "error", "message": "Por favor, faça login primeiro."}), 401
    if not title or price <= 0:
        return jsonify({"status": "error", "message": "Preencha todos os campos corretamente."}), 400
        
    if not file_hash:
        file_hash = "0x" + hashlib.sha256(f"{title}_{email}_{datetime.datetime.now()}".encode()).hexdigest()
        
    # Verificação Anti-plágio
    for existing_book in BOOKS_CATALOG.values():
        if existing_book.get("file_hash") == file_hash:
            return jsonify({
                "status": "error",
                "message": f"Violação de Direitos Autorais: A assinatura digital deste arquivo (hash {file_hash[:10]}...) já existe na EduChain. A publicação foi impedida e registrada para auditoria."
            }), 400
            
    if not educator_name:
        educator_name = "Prof. " + email.split("@")[0].capitalize()
    if not educator_bio:
        educator_bio = "Educador verificado na EduChain"
        
    book_id = str(len(BOOKS_CATALOG) + 1)
    book_data = {
        "id": book_id,
        "title": title,
        "author_email": email,
        "educator_name": educator_name,
        "educator_bio": educator_bio,
        "material_type": material_type,
        "price_brl": price,
        "description": description,
        "category": category,
        "rating": 5.0,
        "rating_count": 1,
        "best_seller": False,
        "file_hash": file_hash
    }
    
    BOOKS_CATALOG[book_id] = book_data
    add_block_to_ledger("BOOK_PUBLISHED", book_data)
    
    return jsonify({
        "status": "success",
        "message": f"Material didático '{title}' publicado com sucesso no catálogo primário!",
        "data": book_data
    }), 201

@app.route("/api/buy_primary", methods=["POST"])
def buy_primary():
    """
    Smart Contract de Compra Direta do Autor com Custódia Escrow Segura.
    Cunha (Mint) um novo NFT exclusivo direto na carteira do leitor e bloqueia os fundos em garantia.
    """
    json_data = request.get_json() or {}
    buyer_email = json_data.get("email", "").strip().lower()
    book_id = json_data.get("bookId", "").strip()
    payment_method = json_data.get("paymentMethod", "pix")  # 'pix', 'card' ou 'crypto'
    
    if buyer_email not in WALLETS:
        return jsonify({"status": "error", "message": "Faça login para comprar."}), 401
    if book_id not in BOOKS_CATALOG:
        return jsonify({"status": "error", "message": "Material didático não encontrado."}), 404
        
    book = BOOKS_CATALOG[book_id]
    price = book["price_brl"]
    author_email = book["author_email"]
    
    # Simulação de Custódia e Dedução de Saldo
    if payment_method == "crypto":
        if WALLETS[buyer_email]["balance_brl"] < price:
            return jsonify({"status": "error", "message": "Saldo insuficiente na carteira."}), 400
        WALLETS[buyer_email]["balance_brl"] -= price
        # O valor entra no saldo pendente do autor sob custódia Escrow
        WALLETS[author_email]["pending_balance_brl"] += price
        payment_status = "Pago com saldo da carteira digital. Fundos retidos em garantia."
    else:
        # Paga com PIX ou Cartão (Simulado) - entra no saldo pendente do Autor
        WALLETS[author_email]["pending_balance_brl"] += price
        payment_status = f"Pago via {payment_method.upper()} simulado. Fundos retidos em garantia."

    # MINT DO NFT (Cunhagem Criptográfica)
    nft_id = "nft_" + hashlib.md5(f"{book_id}_{buyer_email}_{datetime.datetime.now()}".encode()).hexdigest()[:12]
    nfts_data = {
        "id": nft_id,
        "book_id": book_id,
        "title": book["title"],
        "owner_email": buyer_email,
        "original_author_email": author_email,
        "price_brl": price
    }
    
    NFTS[nft_id] = nfts_data
    
    # Registra no Escrow da Blockchain
    ESCROW[nft_id] = {
        "nft_id": nft_id,
        "amount": price,
        "buyer_email": buyer_email,
        "seller_email": None,
        "author_email": author_email,
        "seller_cut": 0.0,
        "author_cut": price,
        "status": "locked"
    }
    
    # Gravação no histórico da blockchain
    tx = add_block_to_ledger("NFT_MINTED", {
        "nft_id": nft_id,
        "book_id": book_id,
        "buyer_email": buyer_email,
        "author_email": author_email,
        "price_brl": price,
        "payment_method": payment_method
    })
    
    return jsonify({
        "status": "success",
        "message": f"Material didático adquirido! NFT #{nft_id} cunhado na sua carteira. Os fundos do professor estão protegidos em garantia Escrow.",
        "payment_status": payment_status,
        "data": nfts_data,
        "transaction": tx
    }), 201

@app.route("/api/list_resell", methods=["POST"])
def list_resell():
    """
    Lista um e-book NFT para revenda no mercado secundário.
    """
    json_data = request.get_json() or {}
    email = json_data.get("email", "").strip().lower()
    nft_id = json_data.get("nftId", "").strip()
    price = float(json_data.get("price", 0.0))
    
    if email not in WALLETS:
        return jsonify({"status": "error", "message": "Faça login primeiro."}), 401
    if nft_id not in NFTS:
        return jsonify({"status": "error", "message": "E-book NFT não encontrado."}), 404
    if NFTS[nft_id]["owner_email"] != email:
        return jsonify({"status": "error", "message": "Você não é o dono desse NFT."}), 403
    if price <= 0:
        return jsonify({"status": "error", "message": "Insira um preço de revenda válido."}), 400
        
    MARKETPLACE[nft_id] = {
        "nft_id": nft_id,
        "title": NFTS[nft_id]["title"],
        "price_brl": price,
        "seller_email": email,
        "original_author_email": NFTS[nft_id]["original_author_email"]
    }
    
    # Altera estado do NFT temporariamente para 'em mercado'
    NFTS[nft_id]["owner_email"] = "[EM_MERCADO_SECUNDARIO]"
    
    tx = add_block_to_ledger("NFT_LISTED_FOR_RESELL", {
        "nft_id": nft_id,
        "seller_email": email,
        "price_brl": price
    })
    
    return jsonify({
        "status": "success",
        "message": "E-book anunciado com sucesso no mercado secundário!",
        "transaction": tx
    }), 200

@app.route("/api/buy_secondary", methods=["POST"])
def buy_secondary():
    """
    Smart Contract de Revenda com Divisão de Royalties Automáticos sob Custódia Escrow Segura.
    Executa a regra Web3 atômica:
      - 90% vai para o vendedor anterior (bloqueado em garantia)
      - 10% vai para o autor original do livro (bloqueado em garantia)
      - O NFT é transferido para o comprador.
    """
    json_data = request.get_json() or {}
    buyer_email = json_data.get("email", "").strip().lower()
    nft_id = json_data.get("nftId", "").strip()
    payment_method = json_data.get("paymentMethod", "pix")
    
    if buyer_email not in WALLETS:
        return jsonify({"status": "error", "message": "Faça login para comprar."}), 401
    if nft_id not in MARKETPLACE:
        return jsonify({"status": "error", "message": "Este livro não está mais à venda."}), 404
        
    item = MARKETPLACE[nft_id]
    price = item["price_brl"]
    seller_email = item["seller_email"]
    author_email = item["original_author_email"]
    
    if buyer_email == seller_email:
        return jsonify({"status": "error", "message": "Você não pode comprar seu próprio livro."}), 400
        
    # Executa a divisão do Smart Contract (90% vendedor / 10% autor)
    royalties_brl = round(price * 0.10, 2)
    seller_brl = round(price * 0.90, 2)
    
    # Processa dedução do saldo se pagar com carteira
    if payment_method == "crypto":
        if WALLETS[buyer_email]["balance_brl"] < price:
            return jsonify({"status": "error", "message": "Saldo insuficiente na carteira."}), 400
        WALLETS[buyer_email]["balance_brl"] -= price
        payment_status = "Pago com saldo de saldo da carteira. Fundos retidos em garantia Escrow."
    else:
        payment_status = f"Pago com sucesso via {payment_method.upper()} simulado. Fundos retidos em garantia Escrow."
        
    # Liquidação Criptográfica (Deposita nos saldos pendentes sob garantia)
    WALLETS[seller_email]["pending_balance_brl"] += seller_brl
    WALLETS[author_email]["pending_balance_brl"] += royalties_brl
    
    # Transfere a posse real do NFT
    NFTS[nft_id]["owner_email"] = buyer_email
    
    # Remove do marketplace
    del MARKETPLACE[nft_id]
    
    # Registra no Escrow da Blockchain
    ESCROW[nft_id] = {
        "nft_id": nft_id,
        "amount": price,
        "buyer_email": buyer_email,
        "seller_email": seller_email,
        "author_email": author_email,
        "seller_cut": seller_brl,
        "author_cut": royalties_brl,
        "status": "locked"
    }
    
    # Grava na blockchain
    tx = add_block_to_ledger("NFT_RESOLD", {
        "nft_id": nft_id,
        "seller_email": seller_email,
        "buyer_email": buyer_email,
        "author_email": author_email,
        "price_brl": price,
        "seller_cut_brl": seller_brl,
        "author_royalties_brl": royalties_brl,
        "payment_method": payment_method
    })
    
    return jsonify({
        "status": "success",
        "message": "Compra secundária concluída! NFT transferido. Os saldos do vendedor e royalties do professor estão retidos sob custódia Escrow.",
        "payment_status": payment_status,
        "details": {
            "seller_received": seller_brl,
            "author_royalties": royalties_brl
        },
        "transaction": tx
    }), 200

@app.route("/api/verify_educator", methods=["POST"])
def verify_educator():
    json_data = request.get_json() or {}
    email = json_data.get("email", "").strip().lower()
    
    if email not in WALLETS:
        return jsonify({"status": "error", "message": "Usuário não encontrado."}), 404
        
    WALLETS[email]["verified"] = True
    
    tx = add_block_to_ledger("EDUCATOR_VERIFIED", {
        "email": email,
        "address": WALLETS[email]["address"],
        "message": "Selo de Prestígio Docente Verificado Criptograficamente emitido."
    })
    
    return jsonify({
        "status": "success",
        "message": "Identidade acadêmica e facial auditada com sucesso! Conta verificada.",
        "data": {
            "verified": True
        },
        "transaction": tx
    }), 200

@app.route("/api/claim_escrow", methods=["POST"])
def claim_escrow():
    json_data = request.get_json() or {}
    email = json_data.get("email", "").strip().lower()
    
    if email not in WALLETS:
        return jsonify({"status": "error", "message": "Usuário não encontrado."}), 404
        
    pending = WALLETS[email]["pending_balance_brl"]
    if pending <= 0:
        return jsonify({"status": "error", "message": "Não há saldos pendentes sob custódia Escrow para liberação."}), 400
        
    # Libera os saldos pendentes de escrow
    WALLETS[email]["balance_brl"] += pending
    WALLETS[email]["pending_balance_brl"] = 0.0
    
    for escrow_item in ESCROW.values():
        if (escrow_item["author_email"] == email or escrow_item["seller_email"] == email) and escrow_item["status"] == "locked":
            escrow_item["status"] = "released"
            
    tx = add_block_to_ledger("ESCROW_FUNDS_CLAIMED", {
        "email": email,
        "amount_released_brl": pending,
        "message": "Saldos liberados da custódia de garantia pós expiração de prazo."
    })
    
    return jsonify({
        "status": "success",
        "message": f"R$ {pending:.2f} liberados para saque e transferidos para o saldo disponível com sucesso!",
        "data": {
            "balance_brl": WALLETS[email]["balance_brl"],
            "pending_balance_brl": 0.0
        },
        "transaction": tx
    }), 200

@app.route("/api/dispute", methods=["POST"])
def dispute_purchase():
    json_data = request.get_json() or {}
    buyer_email = json_data.get("email", "").strip().lower()
    nft_id = json_data.get("nftId", "").strip()
    
    if buyer_email not in WALLETS:
        return jsonify({"status": "error", "message": "Faça login primeiro."}), 401
    if nft_id not in NFTS:
        return jsonify({"status": "error", "message": "Licença digital NFT não encontrada."}), 404
        
    nft = NFTS[nft_id]
    if nft["owner_email"] != buyer_email:
        return jsonify({"status": "error", "message": "Você não é o dono desse NFT."}), 403
        
    if nft_id not in ESCROW:
        return jsonify({"status": "error", "message": "Esta transação não está sob custódia Escrow ou já foi liquidada."}), 400
        
    escrow_item = ESCROW[nft_id]
    if escrow_item["status"] != "locked":
        return jsonify({"status": "error", "message": "Esta custódia de garantia já foi concluída."}), 400
        
    refund_amount = escrow_item["amount"]
    
    # Reembolsa o comprador
    WALLETS[buyer_email]["balance_brl"] += refund_amount
    
    # Deduz o saldo pendente dos vendedores/autores
    if escrow_item["seller_email"]:
        # Split secundário
        seller_email = escrow_item["seller_email"]
        author_email = escrow_item["author_email"]
        WALLETS[seller_email]["pending_balance_brl"] = max(0.0, WALLETS[seller_email]["pending_balance_brl"] - escrow_item["seller_cut"])
        WALLETS[author_email]["pending_balance_brl"] = max(0.0, WALLETS[author_email]["pending_balance_brl"] - escrow_item["author_cut"])
    else:
        # Compra primária
        author_email = escrow_item["author_email"]
        WALLETS[author_email]["pending_balance_brl"] = max(0.0, WALLETS[author_email]["pending_balance_brl"] - refund_amount)
        
    escrow_item["status"] = "refunded"
    
    # Queima o NFT
    NFTS[nft_id]["owner_email"] = "[DISPUTADO_E_RETORNADO]"
    
    tx = add_block_to_ledger("ESCROW_DISPUTED_REFUND", {
        "nft_id": nft_id,
        "buyer_email": buyer_email,
        "refund_amount_brl": refund_amount,
        "message": "Disputa aceita por contestação. Reembolso total atômico efetuado."
    })
    
    return jsonify({
        "status": "success",
        "message": "Contestação aceita com sucesso! Saldo estornado para sua carteira e licença digital cancelada.",
        "transaction": tx
    }), 200

@app.route("/api/add_funds", methods=["POST"])
def add_funds():
    json_data = request.get_json() or {}
    email = json_data.get("email", "").strip().lower()
    amount = float(json_data.get("amount", 0.0))
    payment_method = json_data.get("paymentMethod", "pix")
    
    if email not in WALLETS:
        return jsonify({"status": "error", "message": "Faça login primeiro."}), 404
    if amount <= 0:
        return jsonify({"status": "error", "message": "Valor inválido."}), 400
        
    WALLETS[email]["balance_brl"] += amount
    
    tx = add_block_to_ledger("FUNDS_ADDED", {
        "email": email,
        "amount": amount,
        "payment_method": payment_method
    })
    
    return jsonify({
        "status": "success",
        "message": f"R$ {amount:.2f} adicionados à carteira via {payment_method.upper()}!",
        "balance": WALLETS[email]["balance_brl"],
        "transaction": tx
    }), 200

@app.route("/api/catalog", methods=["GET"])
def get_catalog():
    catalog_list = []
    for book in BOOKS_CATALOG.values():
        book_copy = book.copy()
        author_email = book.get("author_email")
        if author_email in WALLETS:
            book_copy["author_verified"] = WALLETS[author_email].get("verified", False)
        else:
            book_copy["author_verified"] = False
        catalog_list.append(book_copy)
    return jsonify(catalog_list), 200


@app.route("/api/marketplace", methods=["GET"])
def get_marketplace():
    return jsonify(list(MARKETPLACE.values())), 200

@app.route("/api/ledger", methods=["GET"])
def get_ledger():
    return jsonify(LEDGER), 200

@app.route("/api/my_books", methods=["GET"])
def get_my_books():
    email = request.args.get("email", "").strip().lower()
    if email not in WALLETS:
        return jsonify([]), 200
        
    user_nfts = []
    for nft in NFTS.values():
        if nft["owner_email"] == email:
            user_nfts.append({
                "id": nft["id"],
                "book_id": nft["book_id"],
                "title": nft["title"],
                "owner_email": nft["owner_email"],
                "original_author_email": nft["original_author_email"],
                "price_brl": nft["price_brl"],
                "escrow_status": ESCROW.get(nft["id"], {}).get("status", "released")
            })
    return jsonify(user_nfts), 200

@app.route("/")
def home():
    # Flask renderiza o arquivo index.html da pasta templates
    return render_template("index.html")

if __name__ == "__main__":
    # Roda a EduChain na porta 5002 para evitar conflito com os outros projetos
    app.run(host="0.0.0.0", port=5002, debug=True)
