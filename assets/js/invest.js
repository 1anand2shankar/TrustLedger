// invest.js - Marketplace logic for lenders to explore and fund dynamic loans

const defaultLoans = [
    {
        id: 'AD-9012',
        borrowerAadhar: 'Mock Borrower A',
        title: 'Education Expansion',
        amount: 50000,
        tenure: 12,
        roi: '14%',
        grade: 'A+',
        trustScore: 92,
        description: 'Funding school books, computers, and visual aids for primary schools.',
        fundedAmount: 35000,
        remainingAmount: 15000,
        status: 'Funding'
    },
    {
        id: 'AD-4432',
        borrowerAadhar: 'Mock Borrower B',
        title: 'Startup Inventory',
        amount: 100000,
        tenure: 24,
        roi: '18%',
        grade: 'B',
        trustScore: 68,
        description: 'Purchasing hardware components and raw inventory for direct-to-consumer electronics.',
        fundedAmount: 25000,
        remainingAmount: 75000,
        status: 'Funding'
    }
];

document.addEventListener('DOMContentLoaded', () => {
    // Initialize Wallet balance (User-Specific)
    const aadhar = localStorage.getItem('userAadhar') || 'Guest';
    const walletKey = `peerLend_WalletBalance_${aadhar}`;
    let walletBalance = localStorage.getItem(walletKey);
    if (walletBalance === null) {
        walletBalance = 12400; // default ₹12,400
        localStorage.setItem(walletKey, walletBalance);
    } else {
        walletBalance = parseInt(walletBalance);
    }
    
    const balanceEl = document.getElementById('balance');
    if (balanceEl) {
        balanceEl.innerText = '₹' + walletBalance.toLocaleString('en-IN');
    }

    // Load and render loans
    renderMarketplace();
});

function renderMarketplace() {
    const container = document.getElementById('marketContainer');
    if (!container) return;

    // Load loans or fallback to defaults (safely parsed and merged)
    let loans = null;
    try {
        loans = JSON.parse(localStorage.getItem('peerLend_LoanRequests'));
    } catch (e) {
        console.error("Error parsing loans from local storage:", e);
        loans = null;
    }

    if (loans === null || !Array.isArray(loans)) {
        loans = [...defaultLoans];
        localStorage.setItem('peerLend_LoanRequests', JSON.stringify(loans));
    } else {
        // Ensure that mock default loans are always merged and present in the dynamic registry
        defaultLoans.forEach(def => {
            if (!loans.some(l => l.id === def.id)) {
                loans.push(def);
            }
        });
        localStorage.setItem('peerLend_LoanRequests', JSON.stringify(loans));
    }

    // Filter only those in funding stage
    const activeMarketLoans = loans.filter(l => l.status === 'Funding');

    if (activeMarketLoans.length === 0) {
        container.innerHTML = `
            <div style="text-align: center; width: 100%; padding: 60px 20px; color: var(--text-grey);">
                <i class="fas fa-cubes" style="font-size: 4rem; color: var(--border-color); margin-bottom: 20px; display: block;"></i>
                <h2>MARKETPLACE SETTLED</h2>
                <p style="margin-top: 10px;">All active credit contracts are fully funded. Check back later for new issuances.</p>
            </div>
        `;
        return;
    }

    let html = '';
    activeMarketLoans.forEach(loan => {
        const fundedPercent = Math.min(Math.round((loan.fundedAmount / loan.amount) * 100), 100);
        const gradeClass = loan.grade.replace('+', '').toLowerCase(); // "a" or "b" or "c"
        
        html += `
            <div class="loan-card-3d" data-id="${loan.id}">
                <div class="card-content">
                    <div class="card-top-flex" style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 15px;">
                        <span class="grade-pill grade-${gradeClass}" style="background: rgba(255,183,0,0.1); border:1px solid var(--accent-gold); color:var(--accent-gold); padding:2px 8px; border-radius:4px; font-size:0.75rem; font-weight:bold;">GRADE ${loan.grade}</span>
                        <span class="trust-score-mini" style="font-size:0.75rem; color:var(--text-grey); font-weight:bold;"><i class="fas fa-bolt" style="color:var(--accent-gold);"></i> ${loan.trustScore}% Trust</span>
                    </div>
                    
                    <h3 class="loan-title">${loan.title}</h3>
                    <p class="id-tag"><i class="fas fa-fingerprint"></i> ID: ${loan.id}</p>
                    <p style="font-size:0.8rem; color:var(--text-grey); margin-bottom:15px; min-height:40px; display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;line-height:1.4;">${loan.description}</p>

                    <div class="stats-row">
                        <div class="stat">
                            <label style="display:block; font-size:0.65rem; color:var(--text-grey); margin-bottom:5px;">TOTAL REQ</label>
                            <div class="val" style="font-size:1.1rem; font-weight:bold;">₹${loan.amount.toLocaleString('en-IN')}</div>
                        </div>
                        <div class="stat" style="text-align:right;">
                            <label style="display:block; font-size:0.65rem; color:var(--text-grey); margin-bottom:5px;">EST. ROI</label>
                            <div class="val gold" style="font-size:1.1rem; font-weight:bold; color:var(--accent-gold);">${loan.roi}</div>
                        </div>
                    </div>

                    <div class="progress-section" style="margin-top:15px;">
                        <div class="bar-container" style="width:100%; height:6px; background:#000; border-radius:3px; overflow:hidden;">
                            <div class="bar-fill" style="width: ${fundedPercent}%; height:100%; background:var(--accent-gold); transition:0.5s;"></div>
                        </div>
                        <div class="progress-labels" style="display:flex; justify-content:space-between; margin-top:8px; font-size:0.75rem; color:var(--text-grey);">
                            <span>${fundedPercent}% Funded</span>
                            <span>₹${loan.remainingAmount.toLocaleString('en-IN')} Left</span>
                        </div>
                    </div>

                    <div class="investment-form" style="margin-top:20px; display:flex; gap:10px;">
                        <input type="number" id="amt_${loan.id}" placeholder="Min ₹5,000" style="background:#000; border:1px solid var(--border-color); color:#fff; padding:10px; border-radius:6px; width:55%;">
                        <button class="btn-3d" onclick="handleFractionalInvest('${loan.id}', ${loan.remainingAmount})" style="background:var(--accent-gold); color:black; border:none; padding:10px; border-radius:6px; font-weight:900; cursor:pointer; flex-grow:1;">FUND PART</button>
                    </div>
                </div>
                <div class="card-shadow"></div>
            </div>
        `;
    });
    
    container.innerHTML = html;
}

function handleFractionalInvest(loanId, remaining) {
    const inputEl = document.getElementById(`amt_${loanId}`);
    const amountVal = inputEl.value.trim();
    const amtInt = parseInt(amountVal);

    if (!amtInt || amtInt < 5000) {
        alert("MINIMUM INVESTMENT: ₹5,000 required for Fractional Lending.");
        return;
    }

    if (amtInt > remaining) {
        alert(`LIMIT EXCEEDED: You can only fund up to the remaining ₹${remaining.toLocaleString('en-IN')}.`);
        return;
    }

    const aadhar = localStorage.getItem('userAadhar') || 'Guest';
    const walletKey = `peerLend_WalletBalance_${aadhar}`;
    let walletBalance = parseInt(localStorage.getItem(walletKey) || "12400");
    const balanceEl = document.getElementById('balance');

    if (amtInt <= walletBalance) {
        // Direct wallet payment
        walletBalance -= amtInt;
        localStorage.setItem(walletKey, walletBalance);
        
        if (balanceEl) {
            balanceEl.innerText = '₹' + walletBalance.toLocaleString('en-IN');
        }
        
        executeFunding(loanId, amtInt);
        alert(`SUCCESS: ₹${amtInt.toLocaleString('en-IN')} successfully funded directly from your secure PeerLend Wallet balance!`);
    } else {
        // Insufficient wallet, pay the gap with Razorpay
        const difference = amtInt - walletBalance;
        const confirmGateway = confirm(`INSUFFICIENT WALLET BALANCE:\nYour current wallet balance is ₹${walletBalance.toLocaleString('en-IN')}.\n\nWould you like to complete the remaining ₹${difference.toLocaleString('en-IN')} via Razorpay secure gateway?`);
        
        if (confirmGateway) {
            const options = {
                "key": "rzp_test_YOUR_KEY", 
                "amount": difference * 100, // paise
                "currency": "INR",
                "name": "PeerLend AI",
                "description": `Fractional Funding gap for Loan ID: ${loanId}`,
                "handler": function (response) {
                    // Empty the wallet and complete payment
                    localStorage.setItem(walletKey, 0);
                    if (balanceEl) {
                        balanceEl.innerText = '₹0';
                    }
                    executeFunding(loanId, amtInt, response.razorpay_payment_id);
                    alert(`SUCCESS: Combined funding complete. secure gateway transaction ID: ${response.razorpay_payment_id} approved.`);
                },
                "theme": { "color": "#ffb700" }
            };
            const rzp1 = new Razorpay(options);
            rzp1.open();
        }
    }
}

function executeFunding(loanId, amt, gatewayTxnId = null) {
    let loans = JSON.parse(localStorage.getItem('peerLend_LoanRequests')) || [];
    const idx = loans.findIndex(l => l.id === loanId);

    if (idx !== -1) {
        const loan = loans[idx];
        
        // Update funded & remaining numbers
        loan.fundedAmount += amt;
        loan.remainingAmount = loan.amount - loan.fundedAmount;
        
        localStorage.setItem('peerLend_LoanRequests', JSON.stringify(loans));

        // Save Investment Record for Lender dashboard
        const investments = JSON.parse(localStorage.getItem('peerLend_Investments')) || [];
        investments.push({
            loanId: loanId,
            amount: amt,
            date: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),
            grade: loan.grade,
            roi: loan.roi,
            status: 'Active'
        });
        localStorage.setItem('peerLend_Investments', JSON.stringify(investments));

        // Add Log
        const logs = JSON.parse(localStorage.getItem('peerLend_SystemLogs')) || [];
        const formattedDate = new Date().toLocaleTimeString();
        if (gatewayTxnId) {
            logs.unshift(` > [${formattedDate}] [RAZORPAY] Fractional Funding gap of ₹${amt.toLocaleString('en-IN')} approved (Txn: ${gatewayTxnId})`);
        }
        logs.unshift(` > [${formattedDate}] [SYSTEM] Investor successfully funded part of ${loanId} (Allocated ₹${amt.toLocaleString('en-IN')})`);
        localStorage.setItem('peerLend_SystemLogs', JSON.stringify(logs));

        // Refresh/re-render marketplace
        renderMarketplace();
    }
}