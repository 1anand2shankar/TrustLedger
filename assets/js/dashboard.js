document.addEventListener('DOMContentLoaded', () => {
    // 0. Set navAadhar
    const aadhar = localStorage.getItem('userAadhar');
    const displayAadhar = aadhar ? aadhar.slice(0, 4) + "..." : "Guest";
    const navAadhar = document.getElementById('navAadhar');
    if (navAadhar) {
        navAadhar.innerHTML = `<i class="fas fa-user-shield"></i> ${displayAadhar}`;
    }

    // 1. Fetch Session Data
    const score = localStorage.getItem('peerLend_QuizScore') || "70";
    document.getElementById('displayScore').innerText = score;
    document.getElementById('displayGrade').innerText = score > 80 ? 'A+' : 'B';

    // 2. Add System Log
    addLog(`User Session Initialized for Aadhar: ${aadhar || "Guest"}`);
});

function payEMI(amount, loanId) {
    const options = {
        "key": "rzp_test_YOUR_KEY",
        "amount": amount * 100,
        "currency": "INR",
        "name": "EMI Repayment",
        "description": `Repayment for Loan ${loanId}`,
        "handler": function (response) {
            addLog(`RAZORPAY: Repayment Success (ID: ${response.razorpay_payment_id})`);
            updateTrustScore();
            alert("PAYMENT RECEIVED: Your TrustScore™ has been recalculated.");
        },
        "theme": { "color": "#ffb700" }
    };

    const rzp1 = new Razorpay(options);
    rzp1.open();
}

function updateTrustScore() {
    // Timely payment adds +5 to the score
    let currentScore = parseInt(localStorage.getItem('peerLend_QuizScore'));
    let newScore = Math.min(currentScore + 5, 100);
    
    localStorage.setItem('peerLend_QuizScore', newScore);
    document.getElementById('displayScore').innerText = newScore;
    addLog(`AI ENGINE: Score boosted to ${newScore} based on timely repayment.`);
}

function addLog(msg) {
    const container = document.getElementById('logContainer');
    const entry = document.createElement('p');
    entry.className = 'log-entry';
    entry.innerText = ` > [${new Date().toLocaleTimeString()}] ${msg}`;
    container.prepend(entry);
}

function logout() {
    localStorage.clear();
    window.location.href = 'index.html';
}