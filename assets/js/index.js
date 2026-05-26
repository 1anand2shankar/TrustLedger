// PeerLend AI - Homepage Interactions
document.addEventListener('DOMContentLoaded', () => {
    console.log("PeerLend AI V2.4 Initialized.");
    
    // Simulate minor visual scanner fluctuation
    const scoreVal = document.querySelector('.score-value');
    if (scoreVal) {
        setInterval(() => {
            const randScore = Math.floor(Math.random() * 15) + 85; // 85 to 99
            if (scoreVal.innerText === "ANALYSING...") {
                // Keep initial state for a bit, then fluctuate
                setTimeout(() => {
                    scoreVal.innerText = randScore + "%";
                }, 1000);
            } else {
                scoreVal.innerText = randScore + "%";
            }
        }, 3000);
    }
});
