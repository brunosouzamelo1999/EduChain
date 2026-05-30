document.addEventListener("DOMContentLoaded", function() {
    // --- STATE VARIABLES ---
    let userEmail = localStorage.getItem("eduChain_email") || "";
    let userWallet = null;
    let selectedBook = null;  // { id, title, price_brl, author_email, type: 'primary'|'secondary', nft_id: ... }
    let activePaymentMethod = "pix";
    
    // In-memory data for filtering
    let rawCatalog = [];
    let rawMarketplace = [];
    let rawLedger = [];
    
    // Active filters state
    let activeCategory = "todos";
    let activeSearchQuery = "";
    let filterNew = true;
    let filterUsed = true;
    let minStars = 0;
    let maxPrice = 999;
    let activeSort = "featured";

    // --- DOM ELEMENT SELECTORS ---
    const loginArea = document.getElementById("loginArea");
    const walletArea = document.getElementById("walletArea");
    const userEmailInput = document.getElementById("userEmail");
    const btnConnect = document.getElementById("btnConnect");
    const btnLogoHome = document.getElementById("btnLogoHome");
    
    const currentUserEmail = document.getElementById("currentUserEmail");
    const walletAddress = document.getElementById("walletAddress");
    const walletBalance = document.getElementById("walletBalance");
    const btnLogout = document.getElementById("btnLogout");
    const btnOpenAddFunds = document.getElementById("btnOpenAddFunds");
    
    const catalogContainer = document.getElementById("catalogContainer");
    const myLibraryContainer = document.getElementById("myLibraryContainer");
    const myBooksCount = document.getElementById("myBooksCount");
    const consoleOutput = document.getElementById("consoleOutput");
    const catalogResultsCount = document.getElementById("catalogResultsCount");
    
    // Publish Section
    const publishSection = document.getElementById("publishSection");
    const publishForm = document.getElementById("publishForm");
    const btnPublish = document.getElementById("btnPublish");
    
    // Library Section
    const myLibrarySection = document.getElementById("myLibrarySection");
    
    // Navigation Links
    const navAll = document.getElementById("navAll");
    const navPrimary = document.getElementById("navPrimary");
    const navSecondary = document.getElementById("navSecondary");
    const navMyCollection = document.getElementById("navMyCollection");
    const navPublish = document.getElementById("navPublish");
    
    // Search Bar
    const searchBarInput = document.getElementById("searchBarInput");
    const btnSearchSubmit = document.getElementById("btnSearchSubmit");
    const searchCategorySelect = document.getElementById("searchCategorySelect");
    
    // Sidebar Filters
    const chkNewBooks = document.getElementById("chkNewBooks");
    const chkUsedBooks = document.getElementById("chkUsedBooks");
    const sortSelect = document.getElementById("sortSelect");
    
    // Ledger Expandable Drawer
    const ledgerDrawer = document.getElementById("ledgerDrawer");
    const drawerHeaderToggle = document.getElementById("drawerHeaderToggle");
    const btnDrawerMinimize = document.getElementById("btnDrawerMinimize");
    const ledgerTotalBlocks = document.getElementById("ledgerTotalBlocks");

    // Checkout Modal
    const checkoutModal = document.getElementById("checkoutModal");
    const btnCloseCheckout = document.getElementById("btnCloseCheckout");
    const checkoutBookTitle = document.getElementById("checkoutBookTitle");
    const checkoutBookAuthor = document.getElementById("checkoutBookAuthor");
    const checkoutBookPrice = document.getElementById("checkoutBookPrice");
    const checkoutBookType = document.getElementById("checkoutBookType");
    const checkoutMiniCover = document.getElementById("checkoutMiniCover");
    const checkoutWalletBalance = document.getElementById("checkoutWalletBalance");
    const checkoutWalletCost = document.getElementById("checkoutWalletCost");
    const btnConfirmPurchase = document.getElementById("btnConfirmPurchase");
    
    const traditionalCheckoutArea = document.getElementById("traditionalCheckoutArea");
    const cryptoCheckoutArea = document.getElementById("cryptoCheckoutArea");
    const processingLoader = document.getElementById("processingLoader");
    const pixArea = document.getElementById("pixArea");
    const cardArea = document.getElementById("cardArea");
    
    // Add Funds Modal
    const fundsModal = document.getElementById("fundsModal");
    const btnCloseFunds = document.getElementById("btnCloseFunds");
    const fundAmount = document.getElementById("fundAmount");
    const btnConfirmFunds = document.getElementById("btnConfirmFunds");

    // KYC Biometric Modal Selectors
    const kycModal = document.getElementById("kycModal");
    const btnStartKyc = document.getElementById("btnStartKyc");
    const btnCloseKyc = document.getElementById("btnCloseKyc");
    const btnRunScanner = document.getElementById("btnRunScanner");
    const facialScannerArea = document.getElementById("facialScannerArea");
    const facialProfile = document.getElementById("facialProfile");
    const scannerProgressArea = document.getElementById("scannerProgressArea");
    const scannerProgressBar = document.getElementById("scannerProgressBar");
    const scannerTitle = document.getElementById("scannerTitle");
    const scannerDesc = document.getElementById("scannerDesc");

    // Upload Plagiarism Simulator Selectors
    const fileDragZone = document.getElementById("fileDragZone");
    const fileDragText = document.getElementById("fileDragText");
    const fileHashBadge = document.getElementById("fileHashBadge");
    const fileGeneratedHash = document.getElementById("fileGeneratedHash");
    const pubFileHash = document.getElementById("pubFileHash");

    // --- EVENT LISTENERS ---
    btnConnect.addEventListener("click", login);
    btnLogout.addEventListener("click", logout);
    btnOpenAddFunds.addEventListener("click", openAddFundsModal);
    btnCloseFunds.addEventListener("click", () => fundsModal.classList.add("hidden"));
    btnConfirmFunds.addEventListener("click", addFunds);
    
    if (btnStartKyc) btnStartKyc.addEventListener("click", () => kycModal.classList.remove("hidden"));
    if (btnCloseKyc) btnCloseKyc.addEventListener("click", () => kycModal.classList.add("hidden"));
    if (btnRunScanner) btnRunScanner.addEventListener("click", runBiometricScanner);
    
    if (fileDragZone) {
        fileDragZone.addEventListener("click", function() {
            const sampleFiles = ["apostila_enem_fisica_renato.pdf", "redacao_masterclass_clara.pdf", "python_data_science_thiago.mp4", "pensamento_critico_olavo.pdf"];
            const randomFile = sampleFiles[Math.floor(Math.random() * sampleFiles.length)];
            const simulatedHash = "0x" + Math.random().toString(16).substring(2, 10) + Math.random().toString(16).substring(2, 10) + Math.random().toString(16).substring(2, 10) + Math.random().toString(16).substring(2, 10);
            
            fileDragText.textContent = `Arquivo carregado: ${randomFile}`;
            fileGeneratedHash.textContent = simulatedHash.substring(0, 18) + "...";
            fileGeneratedHash.title = simulatedHash;
            pubFileHash.value = simulatedHash;
            fileHashBadge.classList.remove("hidden");
        });
    }

    btnPublish.addEventListener("click", publishBook);
    
    btnCloseCheckout.addEventListener("click", () => checkoutModal.classList.add("hidden"));
    btnConfirmPurchase.addEventListener("click", processPurchase);
    
    btnLogoHome.addEventListener("click", resetAllFiltersAndViews);

    // Search and Sort Triggers
    btnSearchSubmit.addEventListener("click", executeSearch);
    searchBarInput.addEventListener("keypress", function(e) {
        if (e.key === "Enter") executeSearch();
    });
    
    chkNewBooks.addEventListener("change", () => {
        filterNew = chkNewBooks.checked;
        applyFiltersAndRender();
    });
    chkUsedBooks.addEventListener("change", () => {
        filterUsed = chkUsedBooks.checked;
        applyFiltersAndRender();
    });
    sortSelect.addEventListener("change", () => {
        activeSort = sortSelect.value;
        applyFiltersAndRender();
    });

    // Subnav Links triggers
    navAll.addEventListener("click", () => switchMainView("all"));
    navPrimary.addEventListener("click", () => switchMainView("primary"));
    navSecondary.addEventListener("click", () => switchMainView("secondary"));
    navMyCollection.addEventListener("click", () => switchMainView("collection"));
    navPublish.addEventListener("click", () => switchMainView("publish"));

    // Sidebar Price Filter Triggers (Tactical Buttons Grid)
    document.querySelectorAll("#priceFilterList .price-btn").forEach(btn => {
        btn.addEventListener("click", function() {
            document.querySelectorAll("#priceFilterList .price-btn").forEach(x => x.classList.remove("active-price-btn"));
            this.classList.add("active-price-btn");
            maxPrice = parseFloat(this.getAttribute("data-price-max"));
            applyFiltersAndRender();
        });
    });

    // Sidebar Stars Filter Triggers (Tactical Stars buttons)
    document.querySelectorAll("#starFilterList .star-filter-btn").forEach(btn => {
        btn.addEventListener("click", function() {
            document.querySelectorAll("#starFilterList .star-filter-btn").forEach(x => x.classList.remove("active-star-btn"));
            this.classList.add("active-star-btn");
            minStars = parseInt(this.getAttribute("data-stars"));
            applyFiltersAndRender();
        });
    });

    // Setup payment option buttons click triggers inside modal
    document.querySelectorAll(".payment-options button").forEach(btn => {
        btn.addEventListener("click", function() {
            document.querySelectorAll(".payment-options button").forEach(x => x.classList.remove("active-payment-btn"));
            this.classList.add("active-payment-btn");
            activePaymentMethod = this.getAttribute("data-method");
            updateCheckoutDisplay();
        });
    });

    // Expandable Terminal Toggle
    drawerHeaderToggle.addEventListener("click", function() {
        if (ledgerDrawer.classList.contains("closed")) {
            ledgerDrawer.classList.remove("closed");
            ledgerDrawer.classList.add("expanded");
            btnDrawerMinimize.textContent = "▼ Minimizar";
        } else {
            ledgerDrawer.classList.remove("expanded");
            ledgerDrawer.classList.add("closed");
            btnDrawerMinimize.textContent = "▲ Expandir";
        }
    });

    // --- INITIALIZATION ---
    if (userEmail) {
        loadWalletData(userEmail);
    } else {
        loginArea.classList.remove("hidden");
        walletArea.classList.add("hidden");
    }
    
    // Fetch initial datasets
    reloadAllData();

    // --- DATA LOADING ---

    function reloadAllData() {
        Promise.all([
            fetch("/api/catalog").then(r => r.json()),
            fetch("/api/marketplace").then(r => r.json()),
            fetch("/api/ledger").then(r => r.json())
        ])
        .then(([catalogData, marketplaceData, ledgerData]) => {
            rawCatalog = catalogData;
            rawMarketplace = marketplaceData;
            rawLedger = ledgerData;
            
            // Set ledger count badge
            ledgerTotalBlocks.textContent = `${rawLedger.length} Bloco${rawLedger.length === 1 ? "" : "s"}`;
            
            // DYNAMIC CATEGORIES EXTRACTION & INJECTION
            compileDynamicCategories();
            
            applyFiltersAndRender();
            renderLedger();
        })
        .catch(err => {
            console.error("Error loading EduChain data:", err);
        });
    }

    function loadWalletData(email) {
        fetch(`/api/wallet?email=${email}`)
        .then(res => res.json())
        .then(resData => {
            if (resData.status === "success") {
                userWallet = resData.data;
                showLoggedInState();
                loadLibrary();
            } else {
                logout();
            }
        })
        .catch(() => logout());
    }

    // --- DYNAMIC CATEGORY COMPILATION ---
    function compileDynamicCategories() {
        const categoryListContainer = document.getElementById("categoryFilterList");
        
        // 1. Gather all unique categories from catalog and marketplace
        const categoriesSet = new Set();
        rawCatalog.forEach(b => { if (b.category) categoriesSet.add(b.category); });
        rawMarketplace.forEach(m => {
            const base = rawCatalog.find(b => b.title === m.title);
            if (base && base.category) categoriesSet.add(base.category);
        });
        
        const uniqueCategories = Array.from(categoriesSet).sort();
        
        // 2. Clear out container and render default
        categoryListContainer.innerHTML = `
            <button class="cyber-btn-pill ${activeCategory === 'todos' ? 'active-pill' : ''}" data-category="todos">Qualquer Matéria</button>
        `;
        
        // 3. Render each category button dynamically
        uniqueCategories.forEach(cat => {
            const btn = document.createElement("button");
            btn.className = `cyber-btn-pill ${activeCategory === cat ? 'active-pill' : ''}`;
            btn.setAttribute("data-category", cat);
            btn.textContent = cat;
            categoryListContainer.appendChild(btn);
        });

        // 4. Update the select category dropdown in Header Search Pill dynamically
        const searchSelect = document.getElementById("searchCategorySelect");
        const currentSelectedVal = searchSelect.value;
        searchSelect.innerHTML = `<option value="todos">Todos</option>`;
        uniqueCategories.forEach(cat => {
            const opt = document.createElement("option");
            opt.value = cat;
            opt.textContent = cat;
            searchSelect.appendChild(opt);
        });
        searchSelect.value = currentSelectedVal;

        // 5. Wire click event listeners to the dynamic buttons
        document.querySelectorAll("#categoryFilterList .cyber-btn-pill").forEach(btn => {
            btn.addEventListener("click", function() {
                document.querySelectorAll("#categoryFilterList .cyber-btn-pill").forEach(x => x.classList.remove("active-pill"));
                this.classList.add("active-pill");
                activeCategory = this.getAttribute("data-category");
                searchCategorySelect.value = activeCategory;
                applyFiltersAndRender();
            });
        });
    }

    // --- AUTHENTICATION FLOW ---

    function login() {
        const email = userEmailInput.value.trim();
        if (!email || !email.includes("@")) {
            alert("Por favor, insira um endereço de e-mail válido!");
            return;
        }

        btnConnect.disabled = true;
        btnConnect.textContent = "...";

        fetch("/api/register", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email: email })
        })
        .then(res => res.json())
        .then(resData => {
            if (resData.status === "success") {
                userEmail = email;
                localStorage.setItem("eduChain_email", email);
                userWallet = resData.data;
                
                showLoggedInState();
                logConsole(`[CONTA] Usuário <strong>${email}</strong> logado. Carteira invisível gerada: <code class="console-highlight-owner">${userWallet.address}</code>`, "block");
                
                reloadAllData();
                loadLibrary();
            } else {
                alert("Erro ao conectar: " + resData.message);
            }
        })
        .catch(err => {
            console.error("Login Error:", err);
            alert("Erro de rede ao conectar.");
        })
        .finally(() => {
            btnConnect.disabled = false;
            btnConnect.textContent = "Conectar";
        });
    }

    function showLoggedInState() {
        loginArea.classList.add("hidden");
        walletArea.classList.remove("hidden");
        
        currentUserEmail.textContent = userEmail;
        walletAddress.textContent = userWallet.address.substring(0, 8) + "..." + userWallet.address.substring(36);
        walletAddress.title = userWallet.address;
        walletBalance.textContent = "R$ " + userWallet.balance_brl.toFixed(2);
        
        // Exibe saldo pendente do escrow
        const pending = userWallet.pending_balance_brl || 0.0;
        const pendingEl = document.getElementById("walletPendingBalance");
        if (pendingEl) {
            if (pending > 0) {
                pendingEl.innerHTML = `Retido: R$ ${pending.toFixed(2)} <button class="claim-funds-btn" onclick="claimEscrowFunds()" title="Resgatar saldos após auditoria garantida">Resgatar ⚡</button>`;
            } else {
                pendingEl.textContent = "Garantia: R$ 0,00";
            }
        }
        
        // Atualiza o Status KYC do Professor no Portal
        const kycAvatarBadge = document.getElementById("kycAvatarBadge");
        const kycStatusLabel = document.getElementById("kycStatusLabel");
        const btnStartKyc = document.getElementById("btnStartKyc");
        
        if (kycAvatarBadge) {
            kycAvatarBadge.textContent = userEmail.split("@")[0].substring(0, 2).toUpperCase();
        }
        
        if (kycStatusLabel) {
            if (userWallet.verified) {
                kycStatusLabel.textContent = "Professor Verificado ✔";
                kycStatusLabel.className = "text-green-400";
                if (btnStartKyc) btnStartKyc.style.display = "none";
            } else {
                kycStatusLabel.textContent = "Não Verificada";
                kycStatusLabel.className = "text-red-400";
                if (btnStartKyc) btnStartKyc.style.display = "inline-block";
            }
        }
    }

    window.claimEscrowFunds = function() {
        if (!userEmail) return;
        
        fetch("/api/claim_escrow", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email: userEmail })
        })
        .then(res => res.json())
        .then(data => {
            if (data.status === "success") {
                alert(data.message);
                loadWalletData(userEmail);
                reloadAllData();
            } else {
                alert("Erro ao resgatar fundos: " + data.message);
            }
        })
        .catch(() => alert("Erro ao se conectar ao servidor da blockchain."));
    };

    function runBiometricScanner() {
        if (!userEmail) {
            alert("Por favor, insira e conecte seu e-mail no cabeçalho antes de verificar!");
            return;
        }

        btnRunScanner.style.display = "none";
        
        const laser = document.getElementById("scannerLaser");
        const profile = document.getElementById("facialProfile");
        const progressArea = document.getElementById("scannerProgressArea");
        const progressBar = document.getElementById("scannerProgressBar");
        const scannerTitle = document.getElementById("scannerTitle");
        const scannerDesc = document.getElementById("scannerDesc");
        
        laser.classList.add("laser-active");
        profile.style.filter = "grayscale(0) contrast(1.2)";
        profile.style.opacity = "1";
        progressArea.classList.remove("hidden");
        
        let progress = 0;
        const interval = setInterval(() => {
            progress += 5;
            progressBar.style.width = progress + "%";
            
            if (progress === 25) {
                scannerTitle.textContent = "Escaneando Vivacidade...";
                scannerDesc.textContent = "Ajustando foco óptico e capturando biometria facial 3D.";
            } else if (progress === 50) {
                scannerTitle.textContent = "Auditando Registro Acadêmico...";
                scannerDesc.textContent = "Cruzando hashes biométricos com a base de educadores MEC/Poliedro.";
            } else if (progress === 75) {
                scannerTitle.textContent = "Emitindo Selo de Prestígio...";
                scannerDesc.textContent = "Cunhando o certificado de credibilidade acadêmica na blockchain.";
            } else if (progress >= 100) {
                clearInterval(interval);
                
                fetch("/api/verify_educator", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ email: userEmail })
                })
                .then(res => res.json())
                .then(data => {
                    if (data.status === "success") {
                        scannerTitle.textContent = "Verificação Concluída!";
                        scannerDesc.textContent = "Sua conta docente foi ativada com selo verificado de prestígio acadêmico.";
                        
                        setTimeout(() => {
                            kycModal.classList.add("hidden");
                            
                            // Reset scanner modal state
                            btnRunScanner.style.display = "inline-block";
                            progressArea.classList.add("hidden");
                            progressBar.style.width = "0%";
                            laser.classList.remove("laser-active");
                            profile.style.filter = "grayscale(1)";
                            profile.style.opacity = "0.25";
                            scannerTitle.textContent = "Aguardando Início";
                            scannerDesc.textContent = "A verificação biométrica utiliza varreduras faciais contra registros acadêmicos.";
                            
                            loadWalletData(userEmail);
                            reloadAllData();
                        }, 2000);
                    } else {
                        alert("Erro de auditoria: " + data.message);
                        resetScannerError();
                    }
                })
                .catch(() => {
                    alert("Erro de conexão ao servidor de verificação.");
                    resetScannerError();
                });
            }
        }, 150);
        
        function resetScannerError() {
            btnRunScanner.style.display = "inline-block";
            progressArea.classList.add("hidden");
            progressBar.style.width = "0%";
            laser.classList.remove("laser-active");
            profile.style.filter = "grayscale(1)";
            profile.style.opacity = "0.25";
            scannerTitle.textContent = "Aguardando Início";
            scannerDesc.textContent = "A verificação biométrica utiliza varreduras faciais contra registros acadêmicos.";
        }
    }

    function logout() {
        userEmail = "";
        userWallet = null;
        localStorage.removeItem("eduChain_email");
        
        loginArea.classList.remove("hidden");
        walletArea.classList.add("hidden");
        
        logConsole("[CONTA] Carteira desconectada. Sessão encerrada.", "system");
        
        // Reset and reload lists
        myLibraryContainer.innerHTML = "<p class='muted text-center py-4' style='grid-column:1/-1;'>Faça login para ver sua biblioteca digital.</p>";
        myBooksCount.textContent = "0";
        
        reloadAllData();
    }

    // --- UI NAVIGATION & VIEWS ---

    function switchMainView(view) {
        // Toggle Active styles on subnav links
        document.querySelectorAll(".nav-btn").forEach(x => x.classList.remove("active-nav-btn"));
        publishSection.classList.add("hidden");
        myLibrarySection.classList.add("hidden");
        catalogContainer.classList.remove("hidden");
        document.querySelector(".control-deck-sidebar").classList.remove("hidden");
        
        if (view === "all") {
            navAll.classList.add("active-nav-btn");
            filterNew = true;
            filterUsed = true;
            chkNewBooks.checked = true;
            chkUsedBooks.checked = true;
            applyFiltersAndRender();
        } 
        else if (view === "primary") {
            navPrimary.classList.add("active-nav-btn");
            filterNew = true;
            filterUsed = false;
            chkNewBooks.checked = true;
            chkUsedBooks.checked = false;
            applyFiltersAndRender();
        } 
        else if (view === "secondary") {
            navSecondary.classList.add("active-nav-btn");
            filterNew = false;
            filterUsed = true;
            chkNewBooks.checked = false;
            chkUsedBooks.checked = true;
            applyFiltersAndRender();
        } 
        else if (view === "collection") {
            navMyCollection.classList.add("active-nav-btn");
            document.querySelector(".control-deck-sidebar").classList.add("hidden");
            catalogContainer.classList.add("hidden");
            myLibrarySection.classList.remove("hidden");
            loadLibrary();
        } 
        else if (view === "publish") {
            navPublish.classList.add("active-nav-btn");
            document.querySelector(".control-deck-sidebar").classList.add("hidden");
            catalogContainer.classList.add("hidden");
            publishSection.classList.remove("hidden");
        }
    }

    function resetAllFiltersAndViews() {
        activeCategory = "todos";
        activeSearchQuery = "";
        filterNew = true;
        filterUsed = true;
        minStars = 0;
        maxPrice = 999;
        
        searchBarInput.value = "";
        searchCategorySelect.value = "todos";
        chkNewBooks.checked = true;
        chkUsedBooks.checked = true;
        
        document.querySelectorAll("#categoryFilterList .cyber-btn-pill").forEach(x => x.classList.remove("active-pill"));
        const defaultCategoryBtn = document.querySelector("#categoryFilterList .cyber-btn-pill[data-category='todos']");
        if (defaultCategoryBtn) defaultCategoryBtn.classList.add("active-pill");
        
        document.querySelectorAll("#priceFilterList .price-btn").forEach(x => x.classList.remove("active-price-btn"));
        const defaultPriceBtn = document.querySelector("#priceFilterList .price-btn[data-price-max='999']");
        if (defaultPriceBtn) defaultPriceBtn.classList.add("active-price-btn");
        
        document.querySelectorAll("#starFilterList .star-filter-btn").forEach(x => x.classList.remove("active-star-btn"));
        
        switchMainView("all");
    }

    window.closePublishSection = () => switchMainView("all");
    window.closeLibrarySection = () => switchMainView("all");

    // --- SEARCH AND FILTERS LÓGICA ---

    function executeSearch() {
        activeSearchQuery = searchBarInput.value.trim().toLowerCase();
        activeCategory = searchCategorySelect.value;
        
        // Sync category sidebar active style
        document.querySelectorAll("#categoryFilterList .cyber-btn-pill").forEach(btn => {
            btn.classList.remove("active-pill");
            if (btn.getAttribute("data-category") === activeCategory) {
                btn.classList.add("active-pill");
            }
        });
        
        applyFiltersAndRender();
    }

    function getCoverThemeClass(bookId) {
        const idInt = parseInt(bookId) || 0;
        const themes = ["theme-indigo", "theme-blue", "theme-green", "theme-red", "theme-gold"];
        return themes[idInt % themes.length];
    }

    function getFoilStickerText(category) {
        if (category.includes("Física") || category.includes("Matemática")) return "EXATAS";
        if (category.includes("Redação") || category.includes("Humanas")) return "RED NOTA K";
        if (category.includes("Tecnologia")) return "WEB3 DEV";
        return "EDU NFT";
    }

    function formatPriceBRL(price) {
        const whole = Math.floor(price);
        const cents = Math.round((price - whole) * 100).toString().padStart(2, "0");
        return { whole, cents };
    }

    function renderStarVisuals(rating) {
        const rounded = Math.round(rating);
        let goldStars = "★".repeat(rounded);
        let greyStars = "☆".repeat(5 - rounded);
        return `<span class="stars-gold">${goldStars}${greyStars}</span>`;
    }

    function applyFiltersAndRender() {
        catalogContainer.innerHTML = "";
        
        let filteredItems = [];

        // 1. Process primary items (Novos)
        if (filterNew) {
            rawCatalog.forEach(book => {
                let match = true;
                
                // Category match
                if (activeCategory !== "todos" && book.category !== activeCategory) match = false;
                
                // Search query match
                if (activeSearchQuery) {
                    const titleMatch = book.title.toLowerCase().includes(activeSearchQuery);
                    const authorMatch = book.author_email.toLowerCase().includes(activeSearchQuery);
                    const nameMatch = (book.educator_name || "").toLowerCase().includes(activeSearchQuery);
                    const descMatch = book.description.toLowerCase().includes(activeSearchQuery);
                    if (!titleMatch && !authorMatch && !nameMatch && !descMatch) match = false;
                }
                
                // Stars filter match
                if (minStars > 0 && book.rating < minStars) match = false;
                
                // Price filter match
                if (book.price_brl > maxPrice) match = false;
                
                if (match) {
                    filteredItems.push({
                        ...book,
                        itemType: "primary"
                    });
                }
            });
        }

        // 2. Process secondary items (Usados)
        if (filterUsed) {
            rawMarketplace.forEach(item => {
                let match = true;
                
                // Check matching catalog base details
                const baseBook = rawCatalog.find(b => b.title === item.title) || {};
                
                // Category match
                if (activeCategory !== "todos" && baseBook.category !== activeCategory) match = false;
                
                // Search query match
                if (activeSearchQuery) {
                    const titleMatch = item.title.toLowerCase().includes(activeSearchQuery);
                    const sellerMatch = item.seller_email.toLowerCase().includes(activeSearchQuery);
                    const educatorMatch = (baseBook.educator_name || "").toLowerCase().includes(activeSearchQuery);
                    const originalMatch = item.original_author_email.toLowerCase().includes(activeSearchQuery);
                    if (!titleMatch && !sellerMatch && !educatorMatch && !originalMatch) match = false;
                }
                
                // Stars filter match
                const rating = baseBook.rating || 5.0;
                if (minStars > 0 && rating < minStars) match = false;
                
                // Price filter match
                if (item.price_brl > maxPrice) match = false;
                
                if (match) {
                    filteredItems.push({
                        id: item.nft_id,
                        title: item.title,
                        author_email: item.original_author_email,
                        educator_name: baseBook.educator_name || "Prof. Colaborador",
                        educator_bio: baseBook.educator_bio || "Educador EduChain",
                        material_type: baseBook.material_type || "Apostila PDF",
                        price_brl: item.price_brl,
                        category: baseBook.category || "Estudos",
                        rating: rating,
                        rating_count: baseBook.rating_count || 10,
                        best_seller: false,
                        description: `Apostila NFT seminova revendida pelo aluno ${item.seller_email}.`,
                        seller_email: item.seller_email,
                        itemType: "secondary"
                    });
                }
            });
        }

        // 3. Apply sorting
        if (activeSort === "price-asc") {
            filteredItems.sort((a, b) => a.price_brl - b.price_brl);
        } else if (activeSort === "price-desc") {
            filteredItems.sort((a, b) => b.price_brl - a.price_brl);
        } else if (activeSort === "rating") {
            filteredItems.sort((a, b) => b.rating - a.rating);
        }

        // Render count
        catalogResultsCount.textContent = `Encontrados: ${filteredItems.length} material${filteredItems.length === 1 ? "" : "is"} didático${filteredItems.length === 1 ? "" : "s"}.`;

        if (filteredItems.length === 0) {
            catalogContainer.innerHTML = `
                <div class="col-span-3 text-center py-12 bg-[#0a0a0a] rounded-xl border border-[#262626]" style="grid-column: 1 / -1;">
                    <span style="display: inline-flex; justify-content: center; align-items: center; width: 44px; height: 44px; color: var(--accent-cyan); background: rgba(138, 186, 186, 0.05); border-radius: 50%; margin-bottom: 12px;">
                        <svg fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" style="width: 20px; height: 20px;"><path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
                    </span>
                    <h4 class="font-fancy text-white mt-2 text-sm font-bold">Nenhum material didático encontrado</h4>
                    <p class="text-xs text-slate-500 max-w-sm mx-auto mt-1">Ajuste os filtros táticos do painel ou limpe a busca.</p>
                    <button class="amazon-btn-secondary mt-4" style="max-width: 180px; margin: 15px auto 0;" onclick="resetAllFiltersAndViews()">Redefinir Painel</button>
                </div>
            `;
            return;
        }

        // 4. Render product cards
        filteredItems.forEach(book => {
            const isOwner = (book.itemType === "primary" && book.author_email === userEmail) ||
                            (book.itemType === "secondary" && book.seller_email === userEmail);
            
            const themeClass = getCoverThemeClass(book.id || book.title.length);
            const formattedPrice = formatPriceBRL(book.price_brl);
            const starVisual = renderStarVisuals(book.rating);
            const isBestSeller = book.best_seller;
            
            // Dynamic initials for educator avatar badge
            const eduName = book.educator_name || "Prof. Renato";
            const initials = eduName.split(" ").pop().substring(0, 2).toUpperCase();
            
            // Check secondary listings
            let usedOffersSnippet = "";
            if (book.itemType === "primary") {
                const matchingUsed = rawMarketplace.filter(m => m.title === book.title);
                if (matchingUsed.length > 0) {
                    const lowestPrice = Math.min(...matchingUsed.map(m => m.price_brl));
                    usedOffersSnippet = `
                        <div class="secondary-marketplace-offer">
                            <span class="used-badge-tag">Seminovo</span>
                            <span class="used-offer-link" onclick="openCheckoutFromSecondaryOffer('${matchingUsed[0].nft_id}', '${book.title}', ${lowestPrice}, '${book.author_email}', '${matchingUsed[0].seller_email}')">
                                Cópia de Aluno por R$ ${lowestPrice.toFixed(2)}
                            </span>
                        </div>
                    `;
                } else {
                    usedOffersSnippet = `
                        <div class="secondary-marketplace-offer no-used-offers">
                            <span>Sem revendas de alunos ativas</span>
                        </div>
                    `;
                }
            } else {
                usedOffersSnippet = `
                    <div class="secondary-marketplace-offer">
                        <span class="used-badge-tag" style="background:rgba(138,186,186,0.05); color:var(--accent-cyan);">Dono</span>
                        <span class="text-xxs">Aluno: <code>${book.seller_email.substring(0, 8)}...</code></span>
                    </div>
                `;
            }

            const buyBtnText = isOwner
                ? (book.itemType === "primary" ? "Sua Emissão (Professor)" : "Seu Certificado")
                : (book.itemType === "primary" ? "Adquirir Licença" : "Comprar Usado (Smart Contract)");
                
            const buyBtnAction = isOwner
                ? ""
                : (book.itemType === "primary" 
                    ? `openCheckout('primary', '${book.id}', '${book.title}', ${book.price_brl}, '${book.author_email}')`
                    : `openCheckout('secondary', '${book.id}', '${book.title}', ${book.price_brl}, '${book.author_email}', '${book.seller_email}')`);

            const card = document.createElement("div");
            card.className = "product-card";
            card.innerHTML = `
                ${bestSellerCorner(book.itemType, isBestSeller)}
                
                <!-- Educator Profile Badge -->
                <div class="educator-profile-badge">
                    <div class="educator-avatar" style="position: relative;">
                        ${initials}
                        ${book.author_verified ? `
                        <div class="glowing-verified-seal" title="Educador Verificado Criptograficamente" style="position: absolute; bottom: -2px; right: -2px; width: 14px; height: 14px; border-radius: 50%; background: #ffd700; border: 1px solid #000000; display: flex; align-items: center; justify-content: center; box-shadow: 0 0 8px #ffd700; z-index: 2;">
                            <svg viewBox="0 0 24 24" fill="none" stroke="#000000" stroke-width="4" style="width: 8px; height: 8px;"><path d="M20 6L9 17l-5-5" stroke-linecap="round" stroke-linejoin="round"/></svg>
                        </div>
                        ` : ''}
                    </div>
                    <div class="educator-meta">
                        <span class="educator-name">${eduName}</span>
                        <span class="educator-bio">${book.educator_bio || "Mestre Verificado"}</span>
                    </div>
                </div>

                <!-- 3D CSS Cover -->
                <div class="book-cover-container">
                    <div class="book-3d">
                        <div class="book-spine"></div>
                        <div class="book-front ${themeClass}">
                            <div class="book-front-title">${book.title}</div>
                            <div class="foil-sticker">${getFoilStickerText(book.category)}</div>
                            <div class="book-front-author">${book.material_type || "Apostila"}</div>
                        </div>
                    </div>
                </div>
                
                <!-- Details -->
                <div class="product-details-area">
                    <h3 class="product-title" title="${book.title}">${book.title}</h3>
                    <div class="flex items-center space-x-2 mt-1">
                        <span class="material-tag">${book.material_type || "Apostila PDF"}</span>
                        <span class="product-category-tag" style="margin-top:0;">${book.category}</span>
                    </div>
                    <div class="rating-row">
                        ${starVisual}
                        <span class="rating-count">(${book.rating_count})</span>
                    </div>
                </div>
                
                <!-- Pricing & Action -->
                <div class="price-row">
                    <span class="price-type-label">${book.itemType === "primary" ? "Licença de Estudo (Nova)" : "Revenda de Aluno (Usado)"}</span>
                    <div class="amazon-price-format">
                        <span class="amazon-price-symbol">R$</span>
                        <span class="amazon-price-whole">${formattedPrice.whole}</span>
                        <span class="amazon-price-cents">,${formattedPrice.cents}</span>
                    </div>
                    
                    ${usedOffersSnippet}
                    
                    <button class="amazon-btn-primary" ${isOwner ? "disabled style='filter:grayscale(1); opacity:0.4; cursor:not-allowed;'" : ""} onclick="${buyBtnAction}">
                        ${buyBtnText}
                    </button>
                </div>
            `;
            catalogContainer.appendChild(card);
        });
    }

    function bestSellerCorner(type, isBestSeller) {
        if (type === "secondary") {
            return `<div class="card-badge-top"><span class="best-seller-badge" style="border-color:#00cbff; color:#00cbff; background:rgba(0,203,255,0.05)">Seminovo</span></div>`;
        }
        if (isBestSeller) {
            return `<div class="card-badge-top"><span class="best-seller-badge">Mais Vendido</span></div>`;
        }
        return "";
    }

    window.openCheckoutFromSecondaryOffer = function(nftId, title, price, authorEmail, sellerEmail) {
        openCheckout('secondary', nftId, title, price, authorEmail, sellerEmail);
    };

    // --- REVOLUTIONARY LEDGER AUDITOR ---

    function logConsole(message, type = "system") {
        const timestamp = new Date().toLocaleTimeString();
        const p = document.createElement("p");
        p.className = `console-${type}`;
        p.innerHTML = `<span style="color: var(--text-muted)">[${timestamp}]</span> ${message}`;
        consoleOutput.appendChild(p);
        consoleOutput.scrollTop = consoleOutput.scrollHeight;
    }

    function renderLedger() {
        consoleOutput.innerHTML = "";
        
        if (rawLedger.length === 0) {
            logConsole("Aguardando inicialização do Ledger...");
            return;
        }
        
        rawLedger.forEach(block => {
            if (block.action_type === "BLOCKCHAIN_INIT") {
                logConsole(`[LEDGER] Bloco #${block.index} criado. ${block.details.message}`, "system");
            } 
            else if (block.action_type === "WALLET_CREATED") {
                logConsole(`[LEDGER] Bloco #${block.index} [WALLET CREATED] Carteira gerada silenciosamente para e-mail <strong>${block.details.email}</strong>. Hash do bloco: <code class='console-highlight-addr'>${block.hash.substring(0, 16)}...</code>`, "system");
            }
            else if (block.action_type === "BOOK_PUBLISHED") {
                logConsole(`[LEDGER] Bloco #${block.index} [MATERIAL PUBLISHED] Novo material educacional publicado! Material ID #${block.details.id}: <strong>${block.details.title}</strong> pelo professor <code>${block.details.author_email}</code>.`, "block");
            }
            else if (block.action_type === "NFT_MINTED") {
                logConsole(`[LEDGER] Bloco #${block.index} [MINT LICENSE] <strong>[SMART CONTRACT ACIONADO]</strong><br>
                           - **Ação**: Compra de Licença Primária.<br>
                           - **Material**: <strong>${block.details.book_id}</strong><br>
                           - **Aluno**: <span class='console-highlight-owner'>${block.details.buyer_email}</span><br>
                           - **Pagamento**: <span class='console-highlight-val'>R$ ${block.details.price_brl.toFixed(2)}</span> via ${block.details.payment_method.toUpperCase()}<br>
                           - **Cunhagem**: Licença de Estudo NFT ID <code class='console-highlight-owner'>${block.details.nft_id}</code> gerado na carteira do aluno.<br>
                           - **Liquidação**: 100% repassado à conta do professor <code>${block.details.author_email}</code>.<br>
                           - **Hash do Bloco**: <code class='console-highlight-addr'>${block.hash}</code>`, "block-success");
            }
            else if (block.action_type === "NFT_LISTED_FOR_RESELL") {
                logConsole(`[LEDGER] Bloco #${block.index} [LISTED FOR RESELL] O aluno <code>${block.details.seller_email}</code> listou a apostila NFT <code>${block.details.nft_id.substring(0, 10)}...</code> para revenda por <span class='console-highlight-val'>R$ ${block.details.price_brl.toFixed(2)}</span>. A licença está bloqueada em garantia no Smart Contract.`, "system");
            }
            else if (block.action_type === "NFT_RESOLD") {
                logConsole(`[LEDGER] Bloco #${block.index} [NFT CIRCULAR RESOLD] <strong>[REVENDA LIQUIDADA COM ROYALTY]</strong><br>
                           - **Ação**: Transferência de Posse da Licença e Liquidação Dividida.<br>
                           - **NFT**: <code>${block.details.nft_id}</code><br>
                           - **De Aluno**: <code>${block.details.seller_email}</code> ➔ **Para Aluno**: <span class='console-highlight-owner'>${block.details.buyer_email}</span><br>
                           - **Valor da Revenda**: <span class='console-highlight-val'>R$ ${block.details.price_brl.toFixed(2)}</span><br>
                           - **Divisão Criptográfica Atômica**:<br>
                             - **90% Ex-Aluno Vendedor**: <span class='console-highlight-val'>R$ ${block.details.seller_cut_brl.toFixed(2)}</span> enviados para o vendedor.<br>
                             - **10% Royalties Docente**: <span class='console-highlight-roy'>R$ ${block.details.author_royalties_brl.toFixed(2)}</span> enviados diretamente para a carteira do professor original <code>${block.details.author_email}</code>.<br>
                           - **Hash do Bloco**: <code class='console-highlight-addr'>${block.hash}</code>`, "block-success");
            }
            else if (block.action_type === "FUNDS_ADDED") {
                logConsole(`[LEDGER] Bloco #${block.index} [FUNDS ADDED] R$ ${block.details.amount.toFixed(2)} adicionados via ${block.details.payment_method.toUpperCase()} para a conta <code>${block.details.email}</code>.`, "system");
            }
            else if (block.action_type === "EDUCATOR_VERIFIED") {
                logConsole(`[LEDGER] Bloco #${block.index} [EDUCATOR VERIFIED] 👤 Selo de prestígio acadêmico emitido para o educador <code>${block.details.email}</code> na carteira <code>${block.details.address.substring(0, 10)}...</code>.`, "system");
            }
            else if (block.action_type === "ESCROW_FUNDS_CLAIMED") {
                logConsole(`[LEDGER] Bloco #${block.index} [ESCROW FUNDS CLAIMED] 🔓 Custódia liberada! R$ ${block.details.amount_released_brl.toFixed(2)} transferidos para o saldo disponível de <code>${block.details.email}</code> após expiração da garantia.`, "system");
            }
            else if (block.action_type === "ESCROW_DISPUTED_REFUND") {
                logConsole(`[LEDGER] Bloco #${block.index} [ESCROW DISPUTED REFUND] 🚨 <strong>[DISPUTA E ESTORNO ATÔMICO]</strong><br>
                           - **Licença NFT**: <code>${block.details.nft_id}</code> cancelada e queimada.<br>
                           - **Aluno Reembolsado**: <span class='console-highlight-owner'>${block.details.buyer_email}</span><br>
                           - **Estorno Total**: <span class='console-highlight-val'>R$ ${block.details.refund_amount_brl.toFixed(2)}</span> devolvidos de forma imediata à carteira do aluno.<br>
                           - **Hash do Bloco**: <code class='console-highlight-addr'>${block.hash}</code>`, "block-error");
            }
        });
    }

    // --- PUBLISH A BOOK (AUTHOR AREA) ---

    function publishBook() {
        if (!userEmail) {
            alert("Por favor, conecte seu e-mail no cabeçalho antes de publicar!");
            return;
        }

        const title = document.getElementById("pubTitle").value.trim();
        const price = parseFloat(document.getElementById("pubPrice").value);
        const description = document.getElementById("pubDescription").value.trim();
        const category = document.getElementById("pubCategory").value.trim();
        const educatorName = document.getElementById("pubEducatorName").value.trim();
        const educatorBio = document.getElementById("pubEducatorBio").value.trim();
        const materialType = document.getElementById("pubMaterialType").value;
        const fileHash = document.getElementById("pubFileHash").value;

        if (!title || isNaN(price) || price <= 0 || !description || !category || !educatorName || !educatorBio) {
            alert("Por favor, preencha todos os campos do formulário!");
            return;
        }

        if (!fileHash) {
            alert("Por favor, simule o upload do seu material didático clicando na área de upload para gerar a assinatura digital (hash SHA-256) antes de emitir na blockchain!");
            return;
        }

        btnPublish.disabled = true;
        btnPublish.textContent = "Publicando material didático...";

        fetch("/api/publish", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                email: userEmail,
                title: title,
                price: price,
                description: description,
                category: category,
                educator_name: educatorName,
                educator_bio: educatorBio,
                material_type: materialType,
                file_hash: fileHash
            })
        })
        .then(res => res.json())
        .then(data => {
            if (data.status === "success") {
                alert(`Material didático publicado com sucesso! O contrato docente foi registrado na EduChain.`);
                
                // Reset form
                document.getElementById("pubTitle").value = "";
                document.getElementById("pubPrice").value = "";
                document.getElementById("pubDescription").value = "";
                document.getElementById("pubCategory").value = "";
                document.getElementById("pubEducatorName").value = "";
                document.getElementById("pubEducatorBio").value = "";
                
                // Reset file drag simulator
                document.getElementById("pubFileHash").value = "";
                document.getElementById("fileDragText").textContent = "Clique para selecionar ou arraste o PDF/Vídeo de estudos aqui";
                document.getElementById("fileHashBadge").classList.add("hidden");
                
                reloadAllData();
                switchMainView("all");
            } else {
                alert("Falha ao publicar: " + data.message);
            }
        })
        .catch(() => alert("Erro ao se conectar ao servidor da blockchain."))
        .finally(() => {
            btnPublish.disabled = false;
            btnPublish.textContent = "Emitir Material na Blockchain 🚀";
        });
    }

    // --- PERSONAL LIBRARY SECTION (MY NFTS) ---

    function loadLibrary() {
        if (!userEmail) {
            myLibraryContainer.innerHTML = "<p class='muted text-center py-4' style='grid-column:1/-1;'>Por favor, conecte-se no topo para carregar seus materiais didáticos.</p>";
            myBooksCount.textContent = "0";
            return;
        }

        fetch(`/api/my_books?email=${userEmail}`)
        .then(res => res.json())
        .then(data => {
            myLibraryContainer.innerHTML = "";
            myBooksCount.textContent = data.length.toString();
            
            if (data.length === 0) {
                myLibraryContainer.innerHTML = "<p class='muted text-center py-4' style='grid-column:1/-1;'>Você ainda não possui licenças de materiais didáticos na sua conta.</p>";
                return;
            }
            
            data.forEach(nft => {
                const themeClass = getCoverThemeClass(nft.id || nft.title.length);
                const card = document.createElement("div");
                card.className = "my-book-card-item";
                
                let actionButtonOrBadgeHtml = "";
                if (nft.escrow_status === "locked") {
                    actionButtonOrBadgeHtml = `
                        <div style="margin-top: 8px;">
                            <span class="escrow-active-badge">Garantia Escrow Ativa</span>
                            <button class="escrow-dispute-btn" onclick="disputePurchase('${nft.id}')">
                                Contestar Transação (Disputa) ⚠️
                            </button>
                        </div>
                    `;
                } else {
                    actionButtonOrBadgeHtml = `
                        <button class="amazon-btn-secondary mt-4 text-xs py-2" style="width:100%;" onclick="resellBook('${nft.id}', '${nft.title}')">
                            Anunciar Revenda (Secundário) 🔄
                        </button>
                    `;
                }

                card.innerHTML = `
                    <div class="my-book-top">
                        <!-- Mini visual cover -->
                        <div class="my-book-cover-mini ${themeClass} flex items-center justify-center p-1 text-[7px] text-white text-center font-bold" style="width:50px; height:75px; font-family:var(--font-fancy);">
                            ${nft.title.substring(0, 15)}...
                        </div>
                        <div class="my-book-details">
                            <h4 style="font-family:var(--font-fancy);">${nft.title}</h4>
                            <p class="text-xs text-slate-500">Educador: ${nft.original_author_email}</p>
                            <code>LICENÇA ID: ${nft.id}</code>
                        </div>
                    </div>
                    ${actionButtonOrBadgeHtml}
                `;
                myLibraryContainer.appendChild(card);
            });
        });
    }

    window.resellBook = function(nftId, title) {
        const resellPrice = prompt(`Defina o preço de revenda em Reais (R$) para o material didático NFT "${title}":\n\n(Lembre-se: o Smart Contract de revenda reterá automaticamente 10% do valor para pagar royalties perpétuos ao professor original do material!)`);
        if (resellPrice === null) return;
        
        const priceFloat = parseFloat(resellPrice);
        if (isNaN(priceFloat) || priceFloat <= 0) {
            alert("Insira um valor numérico válido maior que R$ 0.00!");
            return;
        }

        fetch("/api/list_resell", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                email: userEmail,
                nftId: nftId,
                price: priceFloat
            })
        })
        .then(res => res.json())
        .then(data => {
            if (data.status === "success") {
                alert(`Material didático anunciado! O NFT foi bloqueado em garantia no Smart Contract e está disponível para outros alunos.`);
                reloadAllData();
                switchMainView("all");
            } else {
                alert("Falha ao listar: " + data.message);
            }
        })
        .catch(() => alert("Erro ao se conectar ao servidor da blockchain."));
    };

    window.disputePurchase = function(nftId) {
        if (!confirm("Você tem certeza de que deseja contestar esta transação? A garantia Escrow será acionada, os fundos serão estornados à sua carteira e a licença digital será cancelada.")) return;
        
        fetch("/api/dispute", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                email: userEmail,
                nftId: nftId
            })
        })
        .then(res => res.json())
        .then(data => {
            if (data.status === "success") {
                alert(data.message);
                loadWalletData(userEmail);
                reloadAllData();
            } else {
                alert("Falha ao abrir disputa: " + data.message);
            }
        })
        .catch(() => alert("Erro ao se conectar ao servidor da blockchain."));
    };

    // --- CHECKOUT & TRANSACTION GATEWAYS ---

    window.openCheckout = function(type, id, title, price, authorEmail, sellerEmail = "") {
        if (!userEmail) {
            alert("Por favor, conecte seu e-mail no cabeçalho antes de fechar pedido!");
            return;
        }

        selectedBook = {
            type: type, // 'primary' ou 'secondary'
            id: id,     // book_id ou nft_id
            title: title,
            price_brl: price,
            author_email: authorEmail,
            seller_email: sellerEmail
        };

        // Populate checkout fields
        checkoutBookTitle.textContent = title;
        checkoutBookAuthor.textContent = type === "primary" ? `Educador Original: ${authorEmail}` : `Mestre: ${authorEmail} | Vendedor: ${sellerEmail}`;
        checkoutBookPrice.textContent = "R$ " + price.toFixed(2);
        checkoutBookType.textContent = type === "primary" ? "Licença de Estudo Original" : "Licença de Estudo Circular (Seminovo)";
        
        // Mini cover
        const coverTheme = getCoverThemeClass(id || title.length);
        checkoutMiniCover.className = `mini-cover-placeholder ${coverTheme}`;
        
        // Set payment methods
        activePaymentMethod = "pix";
        document.querySelectorAll(".payment-options button").forEach(btn => {
            btn.classList.remove("active-payment-btn");
            if (btn.getAttribute("data-method") === "pix") btn.classList.add("active-payment-btn");
        });

        checkoutModal.classList.remove("hidden");
        updateCheckoutDisplay();
    };

    function updateCheckoutDisplay() {
        if (activePaymentMethod === "crypto") {
            traditionalCheckoutArea.classList.add("hidden");
            cryptoCheckoutArea.classList.remove("hidden");
            
            checkoutWalletBalance.textContent = "R$ " + userWallet.balance_brl.toFixed(2);
            checkoutWalletCost.textContent = "- R$ " + selectedBook.price_brl.toFixed(2);
        } else {
            traditionalCheckoutArea.classList.remove("hidden");
            cryptoCheckoutArea.classList.add("hidden");
            
            if (activePaymentMethod === "pix") {
                pixArea.classList.remove("hidden");
                cardArea.classList.add("hidden");
            } else {
                pixArea.classList.add("hidden");
                cardArea.classList.remove("hidden");
            }
        }
    }

    function processPurchase() {
        if (!selectedBook) return;

        btnConfirmPurchase.disabled = true;
        
        // Toggle elements to loading screen
        traditionalCheckoutArea.classList.add("hidden");
        cryptoCheckoutArea.classList.add("hidden");
        document.querySelector(".payment-selector").classList.add("hidden");
        processingLoader.classList.remove("hidden");

        const targetEndpoint = selectedBook.type === "primary" ? "/api/buy_primary" : "/api/buy_secondary";
        const requestBody = selectedBook.type === "primary" 
            ? { email: userEmail, bookId: selectedBook.id, paymentMethod: activePaymentMethod }
            : { email: userEmail, nftId: selectedBook.id, paymentMethod: activePaymentMethod };

        // Animates simulated transaction processing latency
        setTimeout(() => {
            fetch(targetEndpoint, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(requestBody)
            })
            .then(res => res.json())
            .then(data => {
                if (data.status === "success") {
                    alert(`Compra efetuada com sucesso!\n\n${data.payment_status}\n\nO certificado criptográfico da sua licença de estudo já está disponível na sua conta.`);
                    
                    checkoutModal.classList.add("hidden");
                    
                    // Reset modal structure
                    document.querySelector(".payment-selector").classList.remove("hidden");
                    processingLoader.classList.add("hidden");
                    
                    // Reload states
                    loadWalletData(userEmail);
                    reloadAllData();
                } else {
                    alert("Falha no Smart Contract: " + data.message);
                    resetModalAfterError();
                }
            })
            .catch(() => {
                alert("Erro de rede ao processar transação.");
                resetModalAfterError();
            })
            .finally(() => {
                btnConfirmPurchase.disabled = false;
            });
        }, 1500);
    }

    function resetModalAfterError() {
        document.querySelector(".payment-selector").classList.remove("hidden");
        processingLoader.classList.add("hidden");
        updateCheckoutDisplay();
    }

    // --- WALLET RECARGA FUNDOS (PIX/CARTÃO) ---

    function openAddFundsModal() {
        if (!userEmail) return;
        fundsModal.classList.remove("hidden");
    }

    let fundsMethod = "pix";
    window.setFundsMethod = function(method) {
        fundsMethod = method;
        document.getElementById("btnFundsPix").classList.remove("active-payment-btn");
        document.getElementById("btnFundsCard").classList.remove("active-payment-btn");
        if (method === "pix") document.getElementById("btnFundsPix").classList.add("active-payment-btn");
        else document.getElementById("btnFundsCard").classList.add("active-payment-btn");
    };

    function addFunds() {
        const amount = parseFloat(fundAmount.value);
        if (isNaN(amount) || amount <= 0) {
            alert("Por favor, informe um valor de recarga válido maior que R$ 0!");
            return;
        }

        btnConfirmFunds.disabled = true;
        btnConfirmFunds.textContent = "Processando...";

        fetch("/api/add_funds", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                email: userEmail,
                amount: amount,
                paymentMethod: fundsMethod
            })
        })
        .then(res => res.json())
        .then(data => {
            if (data.status === "success") {
                alert(`Recarga simulada com sucesso! R$ ${amount.toFixed(2)} foram adicionados à sua carteira invisível.`);
                fundsModal.classList.add("hidden");
                loadWalletData(userEmail);
                reloadAllData();
            } else {
                alert("Falha ao recarregar: " + data.message);
            }
        })
        .catch(() => alert("Erro ao recarregar."))
        .finally(() => {
            btnConfirmFunds.disabled = false;
            btnConfirmFunds.textContent = "Confirmar Recarga Simulada";
        });
    }
});
