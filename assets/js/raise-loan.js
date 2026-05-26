// raise-loan.js - Business logic for raising borrower loan request and syncing state

document.addEventListener('DOMContentLoaded', () => {
    // 1. Authenticate user
    const aadhar = localStorage.getItem('userAadhar');
    const userRole = localStorage.getItem('userRole');

    if (!aadhar || userRole !== 'borrower') {
        alert("SECURITY ACCESS VIOLATION: verified borrower authentication required.");
        window.location.href = 'login.html';
        return;
    }

    // 2. Retrieve quiz score and calculate grade
    const score = parseInt(localStorage.getItem('peerLend_QuizScore')) || 70;
    const grade = score > 80 ? 'A+' : 'B';
    const roiRate = score > 80 ? 12 : 16; // 12% for Grade A+, 16% for Grade B

    // 3. Update preview card values
    document.getElementById('previewGrade').innerText = `GRADE ${grade}`;
    document.getElementById('previewROI').innerText = `${roiRate}% p.a.`;

    const amountInput = document.getElementById('loanAmount');
    const tenureSelect = document.getElementById('loanTenure');
    const submitBtn = document.getElementById('submitLoanBtn');

    // 4. Register live EMI calculations on inputs
    amountInput.addEventListener('input', updateEMIPreview);
    tenureSelect.addEventListener('change', updateEMIPreview);

    function updateEMIPreview() {
        const amount = parseInt(amountInput.value);
        const tenure = parseInt(tenureSelect.value);

        if (!amount || amount < 5000 || amount > 200000) {
            document.getElementById('previewEMI').innerText = '₹0';
            document.getElementById('previewTotal').innerText = '₹0';
            return;
        }

        // EMI formula: P * r * (1+r)^n / ((1+r)^n - 1)
        // r = annual interest rate / 12 / 100
        const annualRate = roiRate;
        const monthlyRate = annualRate / 12 / 100;
        
        let emi = 0;
        let totalRepay = 0;

        if (monthlyRate === 0) {
            emi = amount / tenure;
            totalRepay = amount;
        } else {
            emi = amount * monthlyRate * Math.pow(1 + monthlyRate, tenure) / (Math.pow(1 + monthlyRate, tenure) - 1);
            totalRepay = emi * tenure;
        }

        document.getElementById('previewEMI').innerText = `₹${Math.round(emi).toLocaleString('en-IN')}`;
        document.getElementById('previewTotal').innerText = `₹${Math.round(totalRepay).toLocaleString('en-IN')}`;
    }

    // 5. Submit loan request
    submitBtn.addEventListener('click', () => {
        const amountVal = amountInput.value.trim();
        const tenureVal = tenureSelect.value;
        const purposeVal = document.getElementById('loanTitle').value;
        const descVal = document.getElementById('loanDesc').value.trim();

        if (!amountVal || isNaN(amountVal)) {
            alert("VALIDATION ERROR: Please input a valid numeric loan amount.");
            return;
        }

        const amt = parseInt(amountVal);
        if (amt < 5000 || amt > 200000) {
            alert("CREDIT POLICY RESTRICTION: Loan amount must be between ₹5,000 and ₹2,00,000.");
            return;
        }

        if (descVal.length < 15) {
            alert("VALIDATION ERROR: Please provide a meaningful explanation (minimum 15 characters) to convince lenders.");
            return;
        }

        // Simulating the secure credit contract generation
        submitBtn.disabled = true;
        document.getElementById('btnText').innerHTML = `DEPLOYING TO LEDGER... <i class="fas fa-network-wired fa-spin"></i>`;

        setTimeout(() => {
            const loanId = "LN-" + Math.floor(1000 + Math.random() * 9000);
            
            // Construct the loan request object
            const newRequest = {
                id: loanId,
                borrowerAadhar: aadhar,
                title: purposeVal,
                amount: amt,
                tenure: parseInt(tenureVal),
                roi: `${roiRate}%`,
                grade: grade,
                trustScore: score,
                description: descVal,
                fundedAmount: 0,
                remainingAmount: amt,
                status: "Funding", // Funding, Active, Paid
                date: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
            };

            // Get existing requests or initialize
            const existingRequests = JSON.parse(localStorage.getItem('peerLend_LoanRequests')) || [];
            existingRequests.unshift(newRequest); // Add new request at the top
            localStorage.setItem('peerLend_LoanRequests', JSON.stringify(existingRequests));

            // Log action in decentralized registry logs
            const logs = JSON.parse(localStorage.getItem('peerLend_SystemLogs')) || [];
            logs.unshift(`[SYSTEM] New Debt Issuance deployed: ID ${loanId} for ₹${amt.toLocaleString('en-IN')}`);
            logs.unshift(`[AI ENGINE] Credit Contract generated for borrower ${aadhar.slice(0, 4)}... with ROI ${roiRate}%`);
            localStorage.setItem('peerLend_SystemLogs', JSON.stringify(logs));

            alert(`SUCCESS: Loan Request ${loanId} deployed to decentralized TrustLedger marketplace!`);
            window.location.href = 'dashboard.html';
        }, 2000);
    });
});
