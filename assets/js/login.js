document.addEventListener('DOMContentLoaded', () => {
    const roleBtns = document.querySelectorAll('.role-btn');
    const loginBtn = document.getElementById('loginBtn');
    const aadharInput = document.getElementById('aadharInput');
    let selectedRole = 'borrower';

    // Format Aadhar input as XXXX XXXX XXXX as the user types
    aadharInput.addEventListener('input', (e) => {
        // Strip everything except digits
        let value = e.target.value.replace(/\D/g, '');
        // Split into groups of 4 and join with spaces
        let formatted = value.match(/.{1,4}/g);
        if (formatted) {
            e.target.value = formatted.slice(0, 3).join(' ');
        } else {
            e.target.value = '';
        }
    });

    // Handle Role Switching
    roleBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            roleBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            selectedRole = btn.getAttribute('data-role');
        });
    });

    // Handle Login
    loginBtn.addEventListener('click', () => {
        const aadharValue = aadharInput.value.trim();
        const cleanAadhar = aadharValue.replace(/\s+/g, '');

        if (cleanAadhar.length !== 12 || isNaN(cleanAadhar)) {
            alert("SECURITY ALERT: Please enter a valid 12-digit Aadhar number.");
            return;
        }

        // Simulating the "AI Initialization"
        loginBtn.innerHTML = `INITIALIZING... <i class="fas fa-spinner fa-spin"></i>`;
        
        setTimeout(() => {
            // Save to LocalStorage for use in other pages (use formatted Aadhar for premium display)
            localStorage.setItem('userAadhar', aadharValue);
            localStorage.setItem('userRole', selectedRole);

            // Redirect based on role
            if (selectedRole === 'borrower') {
                window.location.href = 'quiz.html';
            } else {
                window.location.href = 'invest.html';
            }
        }, 2000);
    });
});