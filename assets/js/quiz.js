const questions = [
    { q: "If you receive an unexpected cash windfall, what is your first instinct?", a: ["Save/Invest", "Clear small debts", "Luxury purchase", "Daily expenses"], scores: [20, 15, 5, 10] },
    { q: "How often do you set monthly financial budgets?", a: ["Always", "Sometimes", "Rarely", "Never"], scores: [20, 10, 5, 0] },
    { q: "I prioritize paying bills even if it limits my social life.", a: ["Strongly Agree", "Agree", "Disagree", "Strongly Disagree"], scores: [20, 15, 5, 0] },
    { q: "How do you handle a late payment notification?", a: ["Pay immediately", "Pay within 2 days", "Wait for reminder", "Ignore it"], scores: [20, 15, 5, 0] },
    { q: "I believe in borrowing only for essential needs.", a: ["Yes, absolutely", "Mostly yes", "Sometimes", "No, for lifestyle too"], scores: [20, 15, 10, 0] }
];

let currentQ = 0;
let totalScore = 0;

function loadQuestion() {
    const container = document.getElementById('quiz-container');
    const item = questions[currentQ];
    
    container.innerHTML = `
        <div class="question-block">
            <p class="question-text">${item.q}</p>
            <div class="options">
                ${item.a.map((opt, i) => `
                    <label class="option-label" onclick="selectOption(this, ${item.scores[i]})">
                        <input type="radio" name="quiz_opt"> ${opt}
                    </label>
                `).join('')}
            </div>
        </div>
    `;
}

function selectOption(el, score) {
    document.querySelectorAll('.option-label').forEach(l => l.classList.remove('selected'));
    el.classList.add('selected');
    el.dataset.tempScore = score;
}

document.getElementById('nextBtn').addEventListener('click', () => {
    if (currentQ >= questions.length) {
        window.location.href = 'details.html';
        return;
    }

    const selected = document.querySelector('.option-label.selected');
    if(!selected) return alert("Please select an option to continue analysis.");

    totalScore += parseInt(selected.dataset.tempScore);
    updateGauge();

    if(currentQ < questions.length - 1) {
        currentQ++;
        loadQuestion();
    } else {
        currentQ++; // Mark as finished
        finishQuiz();
    }
});

function updateGauge() {
    const percentage = (totalScore / ((currentQ + 1) * 20)) * 100;
    const offset = 283 - (283 * percentage) / 100;
    document.getElementById('scoreCircle').style.strokeDashoffset = offset;
    document.getElementById('scoreNumber').innerText = Math.round(percentage);
    
    // Update Grade
    let grade = "C";
    if(percentage > 80) grade = "A+";
    else if(percentage > 60) grade = "B";
    document.getElementById('gradeValue').innerText = grade;
}

function finishQuiz() {
    localStorage.setItem('peerLend_QuizScore', Math.round((totalScore/100)*100));
    document.getElementById('quiz-container').innerHTML = `
        <div class="question-block text-center">
            <i class="fas fa-check-circle" style="font-size: 4rem; color: var(--accent-gold);"></i>
            <h2 style="margin-top:20px;">Analysis Complete</h2>
            <p>Your Behavioral Reliability has been synced with your Aadhar profile.</p>
        </div>
    `;
    document.getElementById('nextBtn').innerText = "PROCEED TO DETAILS";
}

loadQuestion();