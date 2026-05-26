document.addEventListener('DOMContentLoaded', () => {
    // Retrieve previous quiz score
    const quizScore = localStorage.getItem('peerLend_QuizScore') || 0;
    document.getElementById('displayQuiz').innerText = quizScore + "%";

    const submitBtn = document.getElementById('submitDetails');

    // Simple listener to update icons as user types
    document.getElementById('monthlySalary').addEventListener('input', (e) => {
        const icon = document.querySelector('#val-salary i');
        if(e.target.value > 0) icon.classList.add('active', 'fa-check-circle');
    });

    document.getElementById('accNumber').addEventListener('input', (e) => {
        const icon = document.querySelector('#val-bank i');
        if(e.target.value.length > 10) icon.classList.add('active', 'fa-check-circle');
    });

    submitBtn.addEventListener('click', () => {
        const salary = document.getElementById('monthlySalary').value;
        const company = document.getElementById('companyName').value;
        const bank = document.getElementById('accNumber').value;

        if(!salary || !company || !bank) {
            alert("SYSTEM ERROR: All verification fields are mandatory for TrustScore™ generation.");
            return;
        }

        // Simulating the "AI Final Calculation"
        submitBtn.innerHTML = `CALCULATING FINAL GRADE... <i class="fas fa-microchip fa-spin"></i>`;
        
        setTimeout(() => {
            // Save details to LocalStorage
            const financialData = {
                company,
                salary,
                bankAcc: bank.slice(-4), // Only store last 4 for safety
                verified: true
            };
            localStorage.setItem('peerLend_FinData', JSON.stringify(financialData));

            alert("SUCCESS: Financial Profile Synchronized. Final Grade Generated.");
            window.location.href = 'dashboard.html';
        }, 2500);
    });
});