// dashboard.js - Unified dashboard logic for both Borrowers and Lenders

document.addEventListener('DOMContentLoaded', () => {
    // 0. Initializations
    const aadhar = localStorage.getItem('userAadhar');
    const userRole = localStorage.getItem('userRole') || 'borrower';
    const score = localStorage.getItem('peerLend_QuizScore') || "70";
    
    // Set TrustScore display
    document.getElementById('displayScore').innerText = score;
    document.getElementById('displayGrade').innerText = score > 80 ? 'A+' : 'B';

    // 1. Render Persistent System Logs
    renderLogs();
    addLog(`User Session Initialized for Aadhar: ${aadhar ? aadhar.slice(0,4) + "..." : "Guest"} [Role: ${userRole.toUpperCase()}]`, false);

    // 1b. Hook Sell Modal live calculator
    const askingInput = document.getElementById('sellAskingPrice');
    if (askingInput) {
        askingInput.addEventListener('input', () => {
            const originalVal = parseInt(document.getElementById('sellOriginalValue').value);
            const roi = document.getElementById('sellOriginalRoi').value;
            const askingVal = parseInt(askingInput.value);
            updateYieldPreview(originalVal, roi, askingVal);
        });
    }

    // 2. Dual-Role View Customization
    if (userRole === 'borrower') {
        renderBorrowerDashboard(aadhar, score);
    } else {
        renderLenderDashboard();
    }
});

// --- Borrower Dashboard View ---
function renderBorrowerDashboard(aadhar, score) {
    // Customize statistics cards
    document.getElementById('statCard1Label').innerText = "CURRENT TRUSTSCORE™";
    document.getElementById('statCard2Label').innerText = "TOTAL BORROWED AMOUNT";
    document.getElementById('statCard3Label').innerText = "ACTIVE LOAN REQUESTS";
    
    const requests = JSON.parse(localStorage.getItem('peerLend_LoanRequests')) || [];
    const borrowerRequests = requests.filter(r => r.borrowerAadhar === aadhar);

    // Calculate dynamic stats
    const totalBorrowed = borrowerRequests.reduce((sum, r) => sum + r.amount, 0);
    const activeCount = borrowerRequests.filter(r => r.status === 'Funding' || r.status === 'Active').length;

    document.getElementById('totalValue').innerText = totalBorrowed.toLocaleString('en-IN');
    document.getElementById('displayCurrency').innerText = "₹";
    
    const activeLabelEl = document.getElementById('statCard2Sub');
    if (borrowerRequests.some(r => r.status === 'Active')) {
        activeLabelEl.innerText = "ACTIVE DISBURSEMENT";
        activeLabelEl.className = "status-indicator green-text";
    } else if (borrowerRequests.some(r => r.status === 'Funding')) {
        activeLabelEl.innerText = "FUNDING IN PROGRESS";
        activeLabelEl.className = "status-indicator";
    } else {
        activeLabelEl.innerText = "NO DISBURSEMENTS YET";
        activeLabelEl.className = "status-indicator";
    }

    document.getElementById('activeLoans').innerText = activeCount.toString().padStart(2, '0');
    document.getElementById('statCard3Sub').innerText = `${borrowerRequests.filter(r => r.status === 'Funding').length} IN FUNDING STAGE`;

    // Render transactions / loan cards
    const transactionList = document.getElementById('transactionList');
    if (borrowerRequests.length === 0) {
        transactionList.innerHTML = `
            <div style="text-align: center; padding: 40px 20px; color: var(--text-grey);">
                <i class="fas fa-hand-holding-usd" style="font-size: 3rem; color: var(--border-color); margin-bottom: 15px; display: block;"></i>
                <p style="margin-bottom: 20px;">You have not raised any credit requests yet.</p>
                <button class="btn-glow" onclick="location.href='raise-loan.html'" style="padding: 10px 20px; font-size: 0.85rem; font-weight: bold; margin: 0 auto; display: block; box-shadow: none;">RAISE LOAN NOW</button>
            </div>
        `;
    } else {
        let html = '';
        borrowerRequests.forEach(loan => {
            const fundedPercent = Math.min(Math.round((loan.fundedAmount / loan.amount) * 100), 100);
            
            // Generate customized elements based on loan status
            let actionHtml = '';
            let statusPill = '';

            if (loan.status === 'Funding') {
                if (fundedPercent >= 100) {
                    statusPill = `<span class="status-pill green-text" style="background: rgba(0, 255, 65, 0.1); border: 1px solid #00ff41; padding: 2px 8px; border-radius: 4px; font-size: 0.7rem;">FULLY FUNDED</span>`;
                    actionHtml = `<button class="btn-pay" style="background: var(--accent-gold); color: black;" onclick="withdrawFunds('${loan.id}')">WITHDRAW FUNDS</button>`;
                } else {
                    statusPill = `<span class="status-pill" style="background: rgba(255, 183, 0, 0.1); border: 1px solid var(--accent-gold); padding: 2px 8px; border-radius: 4px; font-size: 0.7rem; color: var(--accent-gold);">COLLECTING...</span>`;
                    actionHtml = `<div style="text-align: right;"><span class="amount" style="color: var(--accent-gold); font-size: 1.1rem; font-weight: bold; display: block;">${fundedPercent}%</span><small style="color: var(--text-grey); font-size: 0.7rem;">₹${(loan.amount - loan.fundedAmount).toLocaleString('en-IN')} Left</small></div>`;
                }
            } else if (loan.status === 'Active') {
                statusPill = `<span class="status-pill green-text" style="background: rgba(0, 255, 65, 0.1); border: 1px solid #00ff41; padding: 2px 8px; border-radius: 4px; font-size: 0.7rem;">ACTIVE DEBT</span>`;
                
                // Calculate dynamic monthly EMI
                const roiRate = parseInt(loan.roi);
                const monthlyRate = roiRate / 12 / 100;
                const emi = Math.round(loan.amount * monthlyRate * Math.pow(1 + monthlyRate, loan.tenure) / (Math.pow(1 + monthlyRate, loan.tenure) - 1));
                
                actionHtml = `
                    <div style="text-align: right;">
                        <span class="amount" style="font-size: 1.1rem; font-weight: bold; color: var(--accent-gold); display: block; margin-bottom: 5px;">₹${emi.toLocaleString('en-IN')}</span>
                        <button class="btn-pay" onclick="payEMI(${emi}, '${loan.id}')">PAY EMI</button>
                    </div>
                `;
            } else if (loan.status === 'Paid') {
                statusPill = `<span class="status-pill" style="background: rgba(255, 255, 255, 0.1); border: 1px solid var(--text-grey); padding: 2px 8px; border-radius: 4px; font-size: 0.7rem; color: var(--text-grey);">SETTLED</span>`;
                actionHtml = `<span class="green-text" style="font-weight: 900; font-size: 0.85rem;"><i class="fas fa-check-double"></i> FULLY REPAID</span>`;
            }

            html += `
                <div class="trans-item" style="display: grid; grid-template-columns: 1.5fr 1fr; gap: 15px; align-items: center;">
                    <div class="trans-info">
                        <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 5px;">
                            <span style="font-weight: bold; margin-bottom: 0;">${loan.title}</span>
                            ${statusPill}
                        </div>
                        <small style="color: var(--text-grey); display: block; margin-bottom: 8px;">ID: ${loan.id} | Req: ₹${loan.amount.toLocaleString('en-IN')} @ ${loan.roi} | Tenure: ${loan.tenure}M</small>
                        
                        <div style="width: 100%; height: 4px; background: #000; border-radius: 2px; overflow: hidden; margin-top: 5px;">
                            <div style="width: ${fundedPercent}%; height: 100%; background: var(--accent-gold);"></div>
                        </div>
                        <small style="color: var(--text-grey); font-size: 0.7rem; margin-top: 3px; display: block;">Fractional funding: ${fundedPercent}% completed</small>
                    </div>
                    <div class="trans-action" style="display: flex; justify-content: flex-end; align-items: center;">
                        ${actionHtml}
                    </div>
                </div>
            `;
        });
        transactionList.innerHTML = html;
    }
}

// --- Lender Dashboard View ---
function renderLenderDashboard() {
    // Customize stats
    document.getElementById('statCard1Label').innerText = "PORTFOLIO CREDIT GRADE";
    document.getElementById('statCard2Label').innerText = "TOTAL INVESTMENT PORTFOLIO";
    document.getElementById('statCard3Label').innerText = "ACTIVE DEBT ASSETS";

    const investments = JSON.parse(localStorage.getItem('peerLend_Investments')) || [];
    const totalInvested = investments.reduce((sum, i) => sum + i.amount, 0);

    const aadhar = localStorage.getItem('userAadhar') || 'Guest';
    const walletKey = `peerLend_WalletBalance_${aadhar}`;
    let walletBalance = localStorage.getItem(walletKey);
    if (walletBalance === null) {
        walletBalance = 12400;
    } else {
        walletBalance = parseInt(walletBalance);
    }

    const portfolioVal = walletBalance + totalInvested;
    document.getElementById('totalValue').innerText = portfolioVal.toLocaleString('en-IN');
    document.getElementById('displayCurrency').innerText = "₹";
    
    const profit = Math.round(totalInvested * 0.14); // 14% mock dynamic ROI
    document.getElementById('statCard2Sub').innerText = `+₹${profit.toLocaleString('en-IN')} EST. INTEREST`;
    document.getElementById('statCard2Sub').className = "status-indicator green-text";

    document.getElementById('activeLoans').innerText = investments.length.toString().padStart(2, '0');
    document.getElementById('statCard3Sub').innerText = `${investments.filter(i => i.status === 'Active').length} GENERATING MONTHLY YIELD`;

    // Render investments
    const transactionList = document.getElementById('transactionList');
    if (investments.length === 0) {
        // Render fallback mock investments if empty to keep dashboard beautifully populated
        transactionList.innerHTML = `
            <div class="trans-item">
                <div class="trans-info">
                    <span>EMI Repayment - LN-9012</span>
                    <small>Due Date: 15 Apr 2026</small>
                </div>
                <div class="trans-action">
                    <span class="amount">₹2,450</span>
                    <div style="display: flex; gap: 10px; justify-content: flex-end; align-items: center;">
                        <span class="status-pill low" style="background: rgba(0, 255, 65, 0.1); color: #00ff41; padding: 4px 8px; border-radius: 4px; font-size: 0.7rem;">EARNING</span>
                        <button class="btn-outline-small" onclick="triggerSellModal('LN-9012', 10000, '14%', 'A')">SELL PART</button>
                    </div>
                </div>
            </div>

            <div class="trans-item">
                <div class="trans-info">
                    <span>Debt Asset Purchase - LN-4432</span>
                    <small>Third Person Acquisition</small>
                </div>
                <div class="trans-action">
                    <span class="amount">₹5,000</span>
                    <div style="display: flex; gap: 10px; justify-content: flex-end; align-items: center;">
                        <span class="status-pill low" style="background: rgba(0, 255, 65, 0.1); color: #00ff41; padding: 4px 8px; border-radius: 4px; font-size: 0.7rem;">EARNING</span>
                        <button class="btn-outline-small" onclick="triggerSellModal('LN-4432', 5000, '18.5%', 'B')">SELL PART</button>
                    </div>
                </div>
            </div>
        `;
    } else {
        let html = '';
        investments.forEach(inv => {
            html += `
                <div class="trans-item">
                    <div class="trans-info">
                        <span>Fractional Investment - ${inv.loanId}</span>
                        <small>Funded on: ${inv.date} | Grade ${inv.grade} @ ${inv.roi}</small>
                    </div>
                    <div class="trans-action" style="text-align: right;">
                        <span class="amount" style="display: block; font-size: 1.1rem; font-weight: 900; color: var(--accent-gold); margin-bottom: 5px;">₹${inv.amount.toLocaleString('en-IN')}</span>
                        <div style="display: flex; gap: 10px; justify-content: flex-end; align-items: center;">
                            <span class="status-pill" style="background: rgba(0, 255, 65, 0.1); color: #00ff41; padding: 4px 8px; border-radius: 4px; font-size: 0.7rem;">EARNING</span>
                            <button class="btn-outline-small" onclick="triggerSellModal('${inv.loanId}', ${inv.amount}, '${inv.roi}', '${inv.grade}')">SELL PART</button>
                        </div>
                    </div>
                </div>
            `;
        });
        transactionList.innerHTML = html;
    }
}

// --- Action Functions ---
function withdrawFunds(loanId) {
    const requests = JSON.parse(localStorage.getItem('peerLend_LoanRequests')) || [];
    const idx = requests.findIndex(r => r.id === loanId);
    
    if (idx !== -1) {
        // Change status to Active
        requests[idx].status = 'Active';
        localStorage.setItem('peerLend_LoanRequests', JSON.stringify(requests));
        
        // Add log
        addLog(`[SYSTEM] Disbursed ₹${requests[idx].amount.toLocaleString('en-IN')} to verified bank account (penny-drop verified ID: pay_wd_${loanId})`);
        
        alert("PENNY DROP VERIFICATION APPROVED:\nFunds have been securely routed and disbursed to your registered bank account.");
        location.reload();
    }
}

function payEMI(amount, loanId) {
    const options = {
        "key": "rzp_test_YOUR_KEY",
        "amount": amount * 100,
        "currency": "INR",
        "name": "EMI Repayment",
        "description": `Repayment for Loan ${loanId}`,
        "handler": function (response) {
            addLog(`[RAZORPAY] EMI Repayment Success for ${loanId} (ID: ${response.razorpay_payment_id})`);
            updateTrustScore();
            
            // If the user paid the last EMI or simulated paid, we can update loan status if they want, but timely payment increases score
            alert("EMI RECEIVED: Thank you! Your repayment has been synced to the global ledger and your TrustScore™ recalculated.");
        },
        "theme": { "color": "#ffb700" }
    };

    const rzp1 = new Razorpay(options);
    rzp1.open();
}

function updateTrustScore() {
    let currentScore = parseInt(localStorage.getItem('peerLend_QuizScore')) || 70;
    let newScore = Math.min(currentScore + 5, 100);
    
    localStorage.setItem('peerLend_QuizScore', newScore);
    document.getElementById('displayScore').innerText = newScore;
    document.getElementById('displayGrade').innerText = newScore > 80 ? 'A+' : 'B';
    
    addLog(`[AI ENGINE] TrustScore™ boosted to ${newScore} based on timely repayment.`, true);
}

// --- Dynamic Logs Handler ---
function addLog(msg, persist = true) {
    const container = document.getElementById('logContainer');
    if (!container) return;
    
    const formattedMsg = ` > [${new Date().toLocaleTimeString()}] ${msg}`;
    
    const entry = document.createElement('p');
    entry.className = 'log-entry';
    entry.innerText = formattedMsg;
    container.prepend(entry);

    if (persist) {
        const logs = JSON.parse(localStorage.getItem('peerLend_SystemLogs')) || [];
        logs.unshift(formattedMsg);
        localStorage.setItem('peerLend_SystemLogs', JSON.stringify(logs));
    }
}

function renderLogs() {
    const container = document.getElementById('logContainer');
    if (!container) return;

    const logs = JSON.parse(localStorage.getItem('peerLend_SystemLogs')) || [];
    
    if (logs.length === 0) {
        // Initial setup default logs
        const initialLogs = [
            ` > [${new Date().toLocaleTimeString()}] [RAZORPAY] Transaction ID: pay_123 verified...`,
            ` > [${new Date().toLocaleTimeString()}] [AI] Behavioral Quiz Score: 85% Synced...`,
            ` > [${new Date().toLocaleTimeString()}] [SYSTEM] Aadhar Authentication Successful...`
        ];
        localStorage.setItem('peerLend_SystemLogs', JSON.stringify(initialLogs));
        container.innerHTML = initialLogs.map(l => `<p class="log-entry">${l}</p>`).join('');
    } else {
        container.innerHTML = logs.map(l => `<p class="log-entry">${l}</p>`).join('');
    }
}

// --- Sell Request Modal Utilities ---
function triggerSellModal(loanId, originalValue, roi, grade) {
    document.getElementById('sellLoanId').value = loanId;
    document.getElementById('sellOriginalRoi').value = roi;
    document.getElementById('sellLoanGrade').value = grade;
    document.getElementById('sellAssetTitle').innerText = `${loanId} (${grade} Asset)`;
    document.getElementById('sellOriginalValue').value = originalValue;
    
    // Default asking price: 10% discount
    const defaultAsking = Math.round(originalValue * 0.9);
    document.getElementById('sellAskingPrice').value = defaultAsking;
    
    // Trigger dynamic yield calculation
    updateYieldPreview(originalValue, roi, defaultAsking);

    // Show modal
    document.getElementById('sellModal').classList.add('active');
}

function closeSellModal() {
    document.getElementById('sellModal').classList.remove('active');
}

function updateYieldPreview(originalValue, roi, askingPrice) {
    const roiNum = parseFloat(roi);
    if (!originalValue || !askingPrice || askingPrice <= 0) {
        document.getElementById('sellYieldVal').innerText = '--';
        return;
    }
    // Dynamic Yield formula: ROI * (Original Value / Asking Price)
    const dynamicYield = roiNum * (originalValue / askingPrice);
    document.getElementById('sellYieldVal').innerText = `${dynamicYield.toFixed(1)}% XIRR`;
}

function submitSellRequest() {
    const loanId = document.getElementById('sellLoanId').value;
    const roi = document.getElementById('sellOriginalRoi').value;
    const grade = document.getElementById('sellLoanGrade').value;
    const originalValue = parseInt(document.getElementById('sellOriginalValue').value);
    const askingPrice = parseInt(document.getElementById('sellAskingPrice').value);
    const yieldVal = document.getElementById('sellYieldVal').innerText;

    if (!askingPrice || askingPrice <= 0) {
        alert("VALIDATION ERROR: Please input a valid asking price.");
        return;
    }

    if (askingPrice > originalValue) {
        alert(`SECURITY RULE VIOLATION: Asking price cannot exceed original value of ₹${originalValue.toLocaleString('en-IN')}.`);
        return;
    }

    // Save sell request to local storage
    const sellRequests = JSON.parse(localStorage.getItem('peerLend_SellRequests')) || [];
    
    // Check if a request already exists for this loan asset
    if (sellRequests.some(r => r.loanId === loanId && r.status === 'Active')) {
        alert("SECURITY ALERT: A sell request is already active for this asset on the marketplace.");
        return;
    }

    const newSellRequest = {
        id: "SR-" + Math.floor(1000 + Math.random() * 9000),
        loanId: loanId,
        sellerAadhar: localStorage.getItem('userAadhar') || "Guest",
        grade: grade,
        originalValue: originalValue,
        askingPrice: askingPrice,
        yield: yieldVal,
        risk: parseFloat(roi) > 15 ? 'HIGH' : 'LOW',
        status: 'Active',
        date: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
    };

    sellRequests.unshift(newSellRequest);
    localStorage.setItem('peerLend_SellRequests', JSON.stringify(sellRequests));

    // Register log
    addLog(`[SYSTEM] Debt Sell Request placed: Asset ${loanId} listed for ₹${askingPrice.toLocaleString('en-IN')} (Yield: ${yieldVal})`, true);

    alert(`SUCCESS: Debt Asset ${loanId} listed on the secondary market table!`);
    closeSellModal();
}