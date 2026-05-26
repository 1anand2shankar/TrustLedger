// resell.js - Dynamic Secondary Debt Market Trading Floor logic

const defaultSellRequests = [
    {
        id: "SR-9012",
        loanId: "LN-9012",
        sellerAadhar: "Mock Seller A",
        grade: "A",
        originalValue: 10000,
        askingPrice: 9200,
        yield: "14.2% XIRR",
        risk: "LOW",
        status: "Active"
    },
    {
        id: "SR-4432",
        loanId: "LN-4432",
        sellerAadhar: "Mock Seller B",
        grade: "B",
        originalValue: 5000,
        askingPrice: 4100,
        yield: "18.5% XIRR",
        risk: "HIGH",
        status: "Active"
    }
];

document.addEventListener('DOMContentLoaded', () => {
    // 1. Aadhar Navigation sync helper (precautionary fallback)
    const aadhar = localStorage.getItem('userAadhar');
    const displayAadhar = aadhar ? aadhar.slice(0, 4) + "..." : "Guest";
    const navAadhar = document.getElementById('navAadhar');
    if (navAadhar) {
        navAadhar.innerHTML = `<i class="fas fa-user-shield"></i> ${displayAadhar}`;
    }

    // Initialize Wallet balance if needed (User-Specific)
    const walletKey = `peerLend_WalletBalance_${aadhar || 'Guest'}`;
    let walletBalance = localStorage.getItem(walletKey);
    if (walletBalance === null) {
        walletBalance = 12400;
        localStorage.setItem(walletKey, walletBalance);
    }
    const balanceEl = document.getElementById('balance');
    if (balanceEl) {
        balanceEl.innerText = '₹' + parseInt(walletBalance).toLocaleString('en-IN');
    }

    // 2. Render Secondary Marketplace
    renderSecondaryMarket();

    // 3. Optional: Dynamic price fluctuations for aesthetic premium effect
    startPriceFluctuations();
});

function renderSecondaryMarket() {
    const tbody = document.getElementById('resellBody');
    if (!tbody) return;

    let requests = null;
    try {
        requests = JSON.parse(localStorage.getItem('peerLend_SellRequests'));
    } catch (e) {
        console.error("Error parsing sell requests from local storage:", e);
        requests = null;
    }

    if (requests === null || !Array.isArray(requests)) {
        requests = [...defaultSellRequests];
        localStorage.setItem('peerLend_SellRequests', JSON.stringify(requests));
    } else {
        // Ensure that mock default sell requests are always merged and present in the dynamic registry
        defaultSellRequests.forEach(def => {
            if (!requests.some(r => r.id === def.id)) {
                requests.push(def);
            }
        });
        localStorage.setItem('peerLend_SellRequests', JSON.stringify(requests));
    }

    const activeRequests = requests.filter(r => r.status === 'Active');

    if (activeRequests.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="6" style="text-align: center; padding: 40px; color: var(--text-grey);">
                    <i class="fas fa-gavel" style="font-size: 2.5rem; color: var(--border-color); margin-bottom: 15px; display: block;"></i>
                    No debt assets are currently listed for resale. Check back later!
                </td>
            </tr>
        `;
        return;
    }

    let html = '';
    activeRequests.forEach(req => {
        const riskClass = req.risk.toLowerCase(); // "low" or "high"
        
        html += `
            <tr data-request-id="${req.id}">
                <td>
                    <div class="asset-info">
                        <span style="font-weight: bold; color: var(--text-white);">#${req.loanId}</span>
                        <small style="color: var(--text-grey); display: block; font-size: 0.75rem;">Seller: Grade ${req.grade}</small>
                    </div>
                </td>
                <td style="font-weight: bold;">₹${req.originalValue.toLocaleString('en-IN')}</td>
                <td class="accent-text" style="color: var(--accent-gold); font-weight: 900;" data-asking="${req.askingPrice}">₹${req.askingPrice.toLocaleString('en-IN')}</td>
                <td class="green-text" style="color: #00ff41; font-weight: bold;">${req.yield}</td>
                <td><span class="status-pill ${riskClass}" style="padding: 4px 8px; border-radius: 4px; font-size: 0.7rem; font-weight: bold; background: ${riskClass === 'high' ? 'rgba(255, 68, 68, 0.1)' : 'rgba(0, 255, 65, 0.1)'}; color: ${riskClass === 'high' ? '#ff4444' : '#00ff41'}; border: 1px solid ${riskClass === 'high' ? '#ff4444' : '#00ff41'};">${req.risk}</span></td>
                <td>
                    <button class="btn-buy" onclick="buyDebtRequest('${req.id}')" style="background: var(--accent-gold); color: black; border: none; padding: 8px 15px; font-weight: 900; font-size: 0.75rem; border-radius: 4px; cursor: pointer; transition: 0.2s;">BUY DEBT</button>
                </td>
            </tr>
        `;
    });
    tbody.innerHTML = html;
}

function buyDebtRequest(requestId) {
    let requests = JSON.parse(localStorage.getItem('peerLend_SellRequests')) || [];
    const req = requests.find(r => r.id === requestId);

    if (!req) {
        alert("SYSTEM ERROR: Debt contract not found in ledger database.");
        return;
    }

    const price = req.askingPrice;

    // Razorpay Integration
    const options = {
        "key": "rzp_test_YOUR_KEY", 
        "amount": price * 100, 
        "currency": "INR",
        "name": "PeerLend Secondary Market",
        "description": `Purchase of Debt Asset Part: ${req.loanId}`,
        "handler": function (response) {
            executePurchase(requestId, response.razorpay_payment_id);
        },
        "prefill": {
            "name": "Acquiring Investor"
        },
        "theme": { "color": "#ffb700" }
    };

    const rzp1 = new Razorpay(options);
    rzp1.open();
}

function executePurchase(requestId, txnId) {
    let requests = JSON.parse(localStorage.getItem('peerLend_SellRequests')) || [];
    const idx = requests.findIndex(r => r.id === requestId);

    if (idx !== -1) {
        const req = requests[idx];
        
        // 1. Mark request as Sold
        req.status = 'Sold';
        localStorage.setItem('peerLend_SellRequests', JSON.stringify(requests));

        // 2. Transfer asset to buyer's dynamic investments list
        const investments = JSON.parse(localStorage.getItem('peerLend_Investments')) || [];
        investments.push({
            loanId: req.loanId,
            amount: req.originalValue,
            date: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),
            grade: req.grade,
            roi: req.risk === 'HIGH' ? '18.5%' : '14%',
            status: 'Active'
        });
        localStorage.setItem('peerLend_Investments', JSON.stringify(investments));

        // 3. Simulate wallet deduction if using buyer's balance, or just log Razorpay combined payment
        // Log transaction
        const logs = JSON.parse(localStorage.getItem('peerLend_SystemLogs')) || [];
        const formattedTime = new Date().toLocaleTimeString();
        logs.unshift(` > [${formattedTime}] [RAZORPAY] Debt asset ${req.loanId} purchased for ₹${req.askingPrice.toLocaleString('en-IN')} (Txn: ${txnId})`);
        logs.unshift(` > [${formattedTime}] [SYSTEM] ownership of debt contract ${req.loanId} transferred to new investor.`);
        localStorage.setItem('peerLend_SystemLogs', JSON.stringify(logs));

        alert(`SUCCESS:\nYou are now the legal owner of Debt Contract Part #${req.loanId}!\nYield has been locked into your active assets.`);
        location.reload();
    }
}

function startPriceFluctuations() {
    setInterval(() => {
        const rows = document.querySelectorAll('#resellBody tr');
        rows.forEach(row => {
            const priceEl = row.querySelector('.accent-text');
            const yieldEl = row.querySelector('.green-text');
            if (!priceEl || !yieldEl) return;

            const baseAsking = parseInt(priceEl.dataset.asking || priceEl.innerText.replace(/\D/g, ''));
            // Save base in dataset if not there
            if (!priceEl.dataset.asking) {
                priceEl.dataset.asking = baseAsking;
            }

            // Slight fluctuation (+/- ₹15)
            const change = Math.floor(Math.random() * 31) - 15;
            const newPrice = Math.max(1000, baseAsking + change);
            
            priceEl.innerText = '₹' + newPrice.toLocaleString('en-IN');

            // Recalculate yield visually
            const originalVal = parseInt(row.querySelector('td:nth-child(2)').innerText.replace(/\D/g, ''));
            const riskLevel = row.querySelector('.status-pill').innerText;
            const baseRoi = riskLevel === 'HIGH' ? 18.5 : 14.0;
            const newYield = baseRoi * (originalVal / newPrice);
            
            yieldEl.innerText = newYield.toFixed(1) + '% XIRR';
        });
    }, 5000);
}