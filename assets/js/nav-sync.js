// nav-sync.js - Dynamically synchronizes navigation bar and links based on user role and wallet balance

document.addEventListener('DOMContentLoaded', () => {
    syncNavbar();
});

function syncNavbar() {
    const navLinksContainer = document.querySelector('.nav-links');
    if (!navLinksContainer) return;

    const userRole = localStorage.getItem('userRole') || 'borrower';
    const aadhar = localStorage.getItem('userAadhar');
    const displayAadhar = aadhar ? aadhar.slice(0, 4) + "..." + aadhar.slice(-4) : "Guest";
    
    // Get current filename to highlight active link
    const path = window.location.pathname;
    const page = path.substring(path.lastIndexOf('/') + 1) || 'index.html';

    let html = '';

    if (userRole === 'borrower') {
        // Borrower Navigation
        html += `
            <span id="navAadhar" style="margin-right: 15px; font-size: 0.85rem; color: var(--accent-gold); display: flex; align-items: center; gap: 5px;">
                <i class="fas fa-user-shield"></i> ${displayAadhar}
            </span>
            <a href="dashboard.html" class="${page === 'dashboard.html' ? 'active' : ''}">Dashboard</a>
            <a href="raise-loan.html" class="${page === 'raise-loan.html' ? 'active' : ''}">Raise Loan</a>
            <button class="logout-btn" onclick="logout()" title="Logout"><i class="fas fa-power-off"></i></button>
        `;
    } else {
        // Lender / Investor Navigation (User-Specific Wallet)
        const walletKey = `peerLend_WalletBalance_${aadhar || 'Guest'}`;
        let walletBalance = localStorage.getItem(walletKey);
        if (walletBalance === null) {
            walletBalance = 12400;
            localStorage.setItem(walletKey, walletBalance);
        } else {
            walletBalance = parseInt(walletBalance);
        }

        html += `
            <div class="user-profile" style="display: inline-flex; align-items: center; gap: 15px;">
                <span style="color: var(--text-white); font-weight: bold;">
                    <i class="fas fa-wallet" style="color: var(--accent-gold); margin-right: 5px;"></i>
                    <span id="balance">₹${walletBalance.toLocaleString('en-IN')}</span>
                </span>
                <span id="navAadhar" style="font-size: 0.85rem; color: var(--accent-gold); display: flex; align-items: center; gap: 5px;">
                    <i class="fas fa-user-shield"></i> ${displayAadhar}
                </span>
            </div>
            <a href="dashboard.html" class="${page === 'dashboard.html' ? 'active' : ''}">Dashboard</a>
            <a href="invest.html" class="${page === 'invest.html' ? 'active' : ''}">Invest</a>
            <a href="resell.html" class="${page === 'resell.html' ? 'active' : ''}">Resell Market</a>
            <button class="logout-btn" onclick="logout()" title="Logout"><i class="fas fa-power-off"></i></button>
        `;
    }

    navLinksContainer.innerHTML = html;
}

// Global logout function
function logout() {
    localStorage.clear();
    window.location.href = 'index.html';
}
