document.addEventListener('DOMContentLoaded', () => {
    const aadhar = localStorage.getItem('userAadhar');
    const displayAadhar = aadhar ? aadhar.slice(0, 4) + "..." : "Guest";
    const navAadhar = document.getElementById('navAadhar');
    if (navAadhar) {
        navAadhar.innerHTML = `<i class="fas fa-user-shield"></i> ${displayAadhar}`;
    }

    // Initialize Wallet balance
    let walletBalance = localStorage.getItem('peerLend_WalletBalance');
    if (walletBalance === null) {
        walletBalance = 12400; // default ₹12,400
        localStorage.setItem('peerLend_WalletBalance', walletBalance);
    } else {
        walletBalance = parseInt(walletBalance);
    }
    
    const balanceEl = document.getElementById('balance');
    if (balanceEl) {
        balanceEl.innerText = '₹' + walletBalance.toLocaleString('en-IN');
    }
});

function handleInvest(total, remaining, loanId) {
    const amount = document.getElementById(loanId).value;
    const amtInt = parseInt(amount);

    if (!amtInt || amtInt < 5000) {
        alert("MINIMUM INVESTMENT: ₹5,000 required for Fractional Lending.");
        return;
    }

    if (amtInt > remaining) {
        alert(`LIMIT EXCEEDED: You can only fund up to the remaining ₹${remaining}.`);
        return;
    }

    let walletBalance = parseInt(localStorage.getItem('peerLend_WalletBalance') || "12400");
    const balanceEl = document.getElementById('balance');

    if (amtInt <= walletBalance) {
        // Direct wallet payment!
        walletBalance -= amtInt;
        localStorage.setItem('peerLend_WalletBalance', walletBalance);
        
        if (balanceEl) {
            balanceEl.innerText = '₹' + walletBalance.toLocaleString('en-IN');
        }
        
        alert(`SUCCESS: ₹${amtInt.toLocaleString('en-IN')} successfully funded directly from your secure PeerLend Wallet balance!`);
        updateLoanStatus(loanId, amtInt);
    } else {
        // Insufficient balance, pay the difference via Razorpay
        const difference = amtInt - walletBalance;
        const confirmGateway = confirm(`INSUFFICIENT WALLET BALANCE:\nYour current wallet balance is ₹${walletBalance.toLocaleString('en-IN')}.\n\nWould you like to complete the remaining ₹${difference.toLocaleString('en-IN')} via Razorpay secure gate?`);
        
        if (confirmGateway) {
            const options = {
                "key": "rzp_test_YOUR_KEY", 
                "amount": difference * 100, // Pay the remaining amount in paise
                "currency": "INR",
                "name": "PeerLend AI",
                "description": `Fractional Funding gap for Loan ID: ${loanId}`,
                "handler": function (response) {
                    // Deduct all wallet money, the rest paid by card
                    localStorage.setItem('peerLend_WalletBalance', 0);
                    if (balanceEl) {
                        balanceEl.innerText = '₹0';
                    }
                    alert(`SUCCESS: secure gateway transaction ID: ${response.razorpay_payment_id} approved. Combined funding complete!`);
                    updateLoanStatus(loanId, amtInt);
                },
                "theme": { "color": "#ffb700" }
            };
            const rzp1 = new Razorpay(options);
            rzp1.open();
        }
    }
}

function updateLoanStatus(id, amt) {
    const inputEl = document.getElementById(id);
    const cardEl = inputEl.closest('.loan-card-3d');
    if (cardEl) {
        const barFill = cardEl.querySelector('.bar-fill');
        const labels = cardEl.querySelectorAll('.progress-labels span');
        
        let total = id === 'amt1' ? 50000 : 100000;
        let prevRemaining = id === 'amt1' ? 15000 : 75000;
        
        let newRemaining = prevRemaining - amt;
        let newFunded = total - newRemaining;
        let percent = Math.min(Math.round((newFunded / total) * 100), 100);
        
        if (barFill) {
            barFill.style.width = percent + '%';
        }
        if (labels.length >= 2) {
            labels[0].innerText = `${percent}% Funded`;
            labels[1].innerText = `₹${(newRemaining/1000).toFixed(0)}k Left`;
        }
    }
    
    // Clear input
    inputEl.value = '';
}