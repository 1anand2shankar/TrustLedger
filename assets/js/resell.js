document.addEventListener('DOMContentLoaded', () => {
    const aadhar = localStorage.getItem('userAadhar');
    const displayAadhar = aadhar ? aadhar.slice(0, 4) + "..." : "Guest";
    const navAadhar = document.getElementById('navAadhar');
    if (navAadhar) {
        navAadhar.innerHTML = `<i class="fas fa-user-shield"></i> ${displayAadhar}`;
    }
});

function buyDebt(price, loanId) {
    // Razorpay Integration for the "Third Person"
    const options = {
        "key": "rzp_test_YOUR_KEY", 
        "amount": price * 100, 
        "currency": "INR",
        "name": "PeerLend Secondary Market",
        "description": `Purchase of Debt Asset ${loanId}`,
        "handler": function (response) {
            alert(`SUCCESS! You are now the legal owner of Loan ${loanId}.`);
            console.log("Transaction ID:", response.razorpay_payment_id);
            
            // In a real app, you would call a Firebase Function here to:
            // 1. Remove the asset from the previous owner
            // 2. Assign the asset to the current user (Third Person)
            // 3. Update the global ledger
            
            location.reload(); // Refresh to show updated ownership
        },
        "prefill": {
            "name": "Third Person Investor"
        },
        "theme": { "color": "#ffb700" }
    };

    const rzp1 = new Razorpay(options);
    rzp1.open();
}

// Optional: Simulate live price fluctuations
setInterval(() => {
    const prices = document.querySelectorAll('.accent-text');
    prices.forEach(p => {
        let current = parseInt(p.innerText.replace('₹', ''));
        // Randomly fluctuate price by +/- ₹10
        let newPrice = current + (Math.random() > 0.5 ? 10 : -10);
        p.innerText = '₹' + newPrice;
    });
}, 5000);