import requests
import json

BASE_URL = "http://127.0.0.1:5002"

def print_section(title):
    print("\n" + "="*50)
    print(f" {title} ".center(50, "="))
    print("="*50)

def test_flow():
    # 1. Registrar Aluno A e Aluno B
    print_section("1. REGISTRANDO ALUNOS")
    
    import random
    rand_id = random.randint(1000, 9999)
    email_a = f"alunoa_{rand_id}@email.com"
    email_b = f"alunob_{rand_id}@email.com"
    
    resp_a = requests.post(f"{BASE_URL}/api/register", json={"email": email_a}).json()
    print("Registro Aluno A:", json.dumps(resp_a, indent=2))
    assert resp_a["status"] == "success"
    
    resp_b = requests.post(f"{BASE_URL}/api/register", json={"email": email_b}).json()
    print("Registro Aluno B:", json.dumps(resp_b, indent=2))
    assert resp_b["status"] == "success"
    
    # 2. Comprar material do Catálogo Primário com Aluno A (Física ENEM - ID "1")
    print_section("2. COMPRA PRIMÁRIA (ALUNO A COMPRA APOSTILA DO PROF. RENATO)")
    
    buy_resp = requests.post(f"{BASE_URL}/api/buy_primary", json={
        "email": email_a,
        "bookId": "1",
        "paymentMethod": "pix"
    }).json()
    print("Compra Primária Aluno A:", json.dumps(buy_resp, indent=2))
    assert buy_resp["status"] == "success"
    nft_id = buy_resp["data"]["id"]
    print(f"-> NFT Gerado com Sucesso: {nft_id}")
    
    # Verificar biblioteca do Aluno A
    lib_a = requests.get(f"{BASE_URL}/api/my_books?email={email_a}").json()
    print("Biblioteca Aluno A:", json.dumps(lib_a, indent=2))
    assert len(lib_a) == 1
    assert lib_a[0]["id"] == nft_id
 
    # 3. Anunciar para revenda no mercado secundário por R$ 50.00
    print_section("3. LISTANDO PARA REVENDA (MERCADO SECUNDÁRIO)")
    resell_resp = requests.post(f"{BASE_URL}/api/list_resell", json={
        "email": email_a,
        "nftId": nft_id,
        "price": 50.0
    }).json()
    print("Listar Revenda Aluno A:", json.dumps(resell_resp, indent=2))
    assert resell_resp["status"] == "success"
    
    # Verificar mercado secundário
    mkt = requests.get(f"{BASE_URL}/api/marketplace").json()
    print("Mercado Secundário Atual:", json.dumps(mkt, indent=2))
    assert len(mkt) == 1
    assert mkt[0]["nft_id"] == nft_id
 
    # 4. Aluno B compra o livro do mercado secundário usando PIX simulado
    print_section("4. COMPRA SECUNDÁRIA COM DIVISÃO DE ROYALTIES ATÔMICA")
    
    # Vamos verificar os saldos iniciais antes da venda
    # Autor original: renato@edu.com
    author_email = "renato@edu.com"
    wallet_author_before = requests.get(f"{BASE_URL}/api/wallet?email={author_email}").json()["data"]
    wallet_a_before = requests.get(f"{BASE_URL}/api/wallet?email={email_a}").json()["data"]
    wallet_b_before = requests.get(f"{BASE_URL}/api/wallet?email={email_b}").json()["data"]
    
    print(f"Saldos Antes da Venda Secundária (Preço: R$ 50.00):")
    print(f"  - Autor Original (Prof. Renato): R$ {wallet_author_before['balance_brl']:.2f}")
    print(f"  - Vendedor (Aluno A): R$ {wallet_a_before['balance_brl']:.2f}")
    print(f"  - Comprador (Aluno B): R$ {wallet_b_before['balance_brl']:.2f}")
    
    buy_sec_resp = requests.post(f"{BASE_URL}/api/buy_secondary", json={
        "email": email_b,
        "nftId": nft_id,
        "paymentMethod": "pix"
    }).json()
    print("Compra Secundária Aluno B:", json.dumps(buy_sec_resp, indent=2))
    assert buy_sec_resp["status"] == "success"
    
    # Verificar saldos pós-venda
    wallet_author_after = requests.get(f"{BASE_URL}/api/wallet?email={author_email}").json()["data"]
    wallet_a_after = requests.get(f"{BASE_URL}/api/wallet?email={email_a}").json()["data"]
    wallet_b_after = requests.get(f"{BASE_URL}/api/wallet?email={email_b}").json()["data"]
    
    print(f"\nSaldos Após a Venda Secundária:")
    print(f"  - Autor Original (Prof. Renato) [Devia ganhar 10% = R$ 5.00]: R$ {wallet_author_after['balance_brl']:.2f}")
    print(f"  - Vendedor (Aluno A) [Devia ganhar 90% = R$ 45.00]: R$ {wallet_a_after['balance_brl']:.2f}")
    print(f"  - Comprador (Aluno B) [Saldo inalterado se usou PIX simulado]: R$ {wallet_b_after['balance_brl']:.2f}")
    
    # Asserções de regras de negócio com Escrow ativo
    # Preço do livro: 50.0. Royalties (10%): 5.0. Vendedor (90%): 45.0
    # O saldo inicial deve entrar no pending_balance_brl de ambos
    assert wallet_author_after["pending_balance_brl"] - wallet_author_before["pending_balance_brl"] == 5.0
    assert wallet_a_after["pending_balance_brl"] - wallet_a_before["pending_balance_brl"] == 45.0
    
    # Agora chamamos o claim_escrow para ambos para liberar os fundos
    claim_author_resp = requests.post(f"{BASE_URL}/api/claim_escrow", json={"email": author_email}).json()
    assert claim_author_resp["status"] == "success"
    
    claim_a_resp = requests.post(f"{BASE_URL}/api/claim_escrow", json={"email": email_a}).json()
    assert claim_a_resp["status"] == "success"
    
    # Verifica saldos pós-claim
    wallet_author_final = requests.get(f"{BASE_URL}/api/wallet?email={author_email}").json()["data"]
    wallet_a_final = requests.get(f"{BASE_URL}/api/email={email_a}" if False else f"{BASE_URL}/api/wallet?email={email_a}").json()["data"]
    
    assert wallet_author_final["balance_brl"] - wallet_author_before["balance_brl"] == 40.0
    assert wallet_a_final["balance_brl"] - wallet_a_before["balance_brl"] == 45.0
    assert wallet_author_final["pending_balance_brl"] == 0.0
    assert wallet_a_final["pending_balance_brl"] == 0.0
    print("Saldos do Escrow liberados com sucesso pós-auditoria!")
    
    # 5. Biblioteca e Ledger
    print_section("5. VERIFICANDO TRANSFERÊNCIA DE POSSE E LEDGER")
    
    lib_a_after = requests.get(f"{BASE_URL}/api/my_books?email={email_a}").json()
    lib_b_after = requests.get(f"{BASE_URL}/api/my_books?email={email_b}").json()
    
    print(f"Biblioteca Aluno A (Após Venda - Espera-se 0): {len(lib_a_after)}")
    print(f"Biblioteca Aluno B (Após Compra - Espera-se 1): {len(lib_b_after)}")
    assert len(lib_a_after) == 0
    assert len(lib_b_after) == 1
    assert lib_b_after[0]["id"] == nft_id
    
    # 6. Testando Fluxo de Disputa / Contestação
    print_section("6. TESTANDO FLUXO DE DISPUTA E ESTORNO")
    email_c = f"alunoc_{rand_id}@email.com"
    requests.post(f"{BASE_URL}/api/register", json={"email": email_c})
    
    buy_clara = requests.post(f"{BASE_URL}/api/buy_primary", json={
        "email": email_c,
        "bookId": "2",
        "paymentMethod": "pix"
    }).json()
    assert buy_clara["status"] == "success"
    nft_c_id = buy_clara["data"]["id"]
    
    wallet_c_before = requests.get(f"{BASE_URL}/api/wallet?email={email_c}").json()["data"]
    
    dispute_resp = requests.post(f"{BASE_URL}/api/dispute", json={
        "email": email_c,
        "nftId": nft_c_id
    }).json()
    print("Resposta do Dispute:", json.dumps(dispute_resp, indent=2))
    assert dispute_resp["status"] == "success"
    
    wallet_c_after = requests.get(f"{BASE_URL}/api/wallet?email={email_c}").json()["data"]
    assert wallet_c_after["balance_brl"] - wallet_c_before["balance_brl"] == 25.0
    
    lib_c_after = requests.get(f"{BASE_URL}/api/my_books?email={email_c}").json()
    assert len(lib_c_after) == 0
    print("Fluxo de contestação e estorno verificado com 100% de sucesso!")
    
    ledger = requests.get(f"{BASE_URL}/api/ledger").json()
    print(f"\nTotal de Blocos no Ledger Imutável: {len(ledger)}")
    print("Último Bloco gravado:")
    print(json.dumps(ledger[-1], indent=2))
    
    print("\n" + "="*50)
    print(" FLUXO DE VERIFICAÇÃO CONCLUÍDO COM SUCESSO! ".center(50, "*"))
    print("="*50)

if __name__ == "__main__":
    test_flow()
