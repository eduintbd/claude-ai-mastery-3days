// ===== MCQ Selection =====
function selectOption(element, questionNum, value) {
    const question = element.closest('.mcq-question');
    if (question.classList.contains('graded')) return; // Already submitted

    // Clear previous selection
    question.querySelectorAll('.mcq-option').forEach(opt => opt.classList.remove('selected'));
    element.classList.add('selected');
    element.querySelector('input[type="radio"]').checked = true;

    // Auto-save selection
    autoSaveAnswer('mcq_q' + questionNum, value);
}

// ===== Auto-save =====
let autoSaveTimeout;
function autoSaveAnswer(key, value) {
    clearTimeout(autoSaveTimeout);
    autoSaveTimeout = setTimeout(() => {
        const page = getCurrentPage();
        const answers = Storage.get(`exam_${page}_answers`) || {};
        answers[key] = value;
        Storage.set(`exam_${page}_answers`, answers);
        showAutoSaveIndicator();
    }, 300);
}

function showAutoSaveIndicator() {
    const indicator = document.getElementById('autosave');
    if (indicator) {
        indicator.classList.add('show');
        setTimeout(() => indicator.classList.remove('show'), 1500);
    }
}

function getCurrentPage() {
    const path = window.location.pathname;
    if (path.includes('day1')) return 'day1';
    if (path.includes('day2')) return 'day2';
    if (path.includes('day3')) return 'day3';
    if (path.includes('final-exam')) return 'final';
    return 'unknown';
}

// ===== Textarea Auto-save =====
document.addEventListener('input', (e) => {
    if (e.target.tagName === 'TEXTAREA') {
        autoSaveAnswer(e.target.id, e.target.value);
    }
});

// ===== Restore Saved Answers =====
function restoreAnswers() {
    const page = getCurrentPage();
    const answers = Storage.get(`exam_${page}_answers`);
    const submitted = Storage.get(`exam_${page}_submitted`);

    if (!answers) return;

    // Restore MCQ selections
    Object.keys(answers).forEach(key => {
        if (key.startsWith('mcq_q')) {
            const qNum = key.replace('mcq_q', '');
            const question = document.querySelector(`.mcq-question[data-question="${qNum}"]`);
            if (question) {
                const value = answers[key];
                const option = question.querySelector(`input[value="${value}"]`);
                if (option) {
                    option.checked = true;
                    option.closest('.mcq-option').classList.add('selected');
                }
            }
        } else {
            // Restore textarea
            const textarea = document.getElementById(key);
            if (textarea) {
                textarea.value = answers[key];
            }
        }
    });

    // If already submitted, show graded state
    if (submitted) {
        restoreSubmittedState(page);
    }
}

function restoreSubmittedState(page) {
    if (page === 'day1') {
        gradeDay1MCQ(true);
        showModelAnswers();
        disableAllInputs();
        const submitBtn = document.getElementById('submit-day1');
        if (submitBtn) {
            submitBtn.textContent = 'Submitted ✓';
            submitBtn.disabled = true;
        }
    } else if (page === 'day2') {
        disableAllInputs();
        const submitBtn = document.getElementById('submit-day2');
        if (submitBtn) {
            submitBtn.textContent = 'Submitted ✓';
            submitBtn.disabled = true;
        }
        const scoreDisplay = document.getElementById('day2-score');
        if (scoreDisplay) scoreDisplay.classList.add('show');
    } else if (page === 'final') {
        disableAllInputs();
        const submitBtn = document.getElementById('submit-final');
        if (submitBtn) {
            submitBtn.textContent = 'Submitted ✓';
            submitBtn.disabled = true;
        }
        const scoreDisplay = document.getElementById('final-score');
        if (scoreDisplay) scoreDisplay.classList.add('show');
    }
}

// ===== Day 1 Exam Submit =====
function submitDay1Exam() {
    // Check if all MCQs are answered
    const mcqQuestions = document.querySelectorAll('.mcq-question');
    let allAnswered = true;
    mcqQuestions.forEach(q => {
        const selected = q.querySelector('input[type="radio"]:checked');
        if (!selected) allAnswered = false;
    });

    // Check textareas
    const q6 = document.getElementById('short-q6');
    const q7 = document.getElementById('short-q7');

    if (!allAnswered || !q6.value.trim() || !q7.value.trim()) {
        alert('Please answer all questions!');
        return;
    }

    // Grade MCQs
    const score = gradeDay1MCQ(false);

    // Show model answers
    showModelAnswers();

    // Save to localStorage
    Storage.set('exam_day1_mcq_score', score);
    Storage.set('exam_day1_submitted', true);

    // Save all answers
    const answers = Storage.get('exam_day1_answers') || {};
    answers['short-q6'] = q6.value;
    answers['short-q7'] = q7.value;
    Storage.set('exam_day1_answers', answers);

    // Disable inputs
    disableAllInputs();

    // Update button
    const submitBtn = document.getElementById('submit-day1');
    submitBtn.textContent = 'Submitted ✓';
    submitBtn.disabled = true;

    // Show score
    const scoreDisplay = document.getElementById('day1-score');
    document.getElementById('day1-score-number').textContent = score + '/5';
    scoreDisplay.classList.add('show');

    // Scroll to score
    scoreDisplay.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function gradeDay1MCQ(isRestore) {
    let score = 0;
    const mcqQuestions = document.querySelectorAll('.mcq-question');

    mcqQuestions.forEach(q => {
        const correct = q.dataset.correct;
        const selected = q.querySelector('input[type="radio"]:checked');
        const feedback = q.querySelector('.mcq-feedback');

        q.classList.add('graded');

        if (selected) {
            const answer = selected.value;
            if (answer === correct) {
                score++;
                q.classList.add('correct');
                selected.closest('.mcq-option').classList.add('correct-answer');
                if (feedback) {
                    feedback.textContent = '✓ Correct!';
                    feedback.className = 'mcq-feedback show correct';
                }
            } else {
                q.classList.add('incorrect');
                selected.closest('.mcq-option').classList.add('wrong-answer');
                // Highlight correct answer
                q.querySelectorAll('.mcq-option').forEach(opt => {
                    if (opt.querySelector('input').value === correct) {
                        opt.classList.add('correct-answer');
                    }
                });
                if (feedback) {
                    feedback.textContent = '✗ Wrong! Correct answer: ' + correct;
                    feedback.className = 'mcq-feedback show incorrect';
                }
            }
        }
    });

    if (isRestore) {
        const savedScore = Storage.get('exam_day1_mcq_score');
        if (savedScore !== null) score = savedScore;
        const scoreDisplay = document.getElementById('day1-score');
        if (scoreDisplay) {
            document.getElementById('day1-score-number').textContent = score + '/5';
            scoreDisplay.classList.add('show');
        }
    }

    return score;
}

function showModelAnswers() {
    document.querySelectorAll('.model-answer').forEach(el => {
        el.classList.add('show');
    });
}

// ===== Day 2 Exam Submit =====
function submitDay2Exam() {
    const task1 = document.getElementById('day2-task1');
    const task2 = document.getElementById('day2-task2');

    if (!task1.value.trim() || !task2.value.trim()) {
        alert('Please complete all tasks!');
        return;
    }

    // Save answers
    const answers = {
        'day2-task1': task1.value,
        'day2-task2': task2.value
    };
    Storage.set('exam_day2_answers', answers);
    Storage.set('exam_day2_submitted', true);

    // Disable inputs
    disableAllInputs();

    // Update button
    const submitBtn = document.getElementById('submit-day2');
    submitBtn.textContent = 'Submitted ✓';
    submitBtn.disabled = true;

    // Show score
    const scoreDisplay = document.getElementById('day2-score');
    if (scoreDisplay) scoreDisplay.classList.add('show');
}

// ===== Final Exam Submit =====
function submitFinalExam() {
    // Check required fields (Section 1 & 2)
    const requiredFields = [
        'final-task1', 'final-task2', 'final-task3',
        'final-prompt1', 'final-prompt2', 'final-prompt3'
    ];

    let allFilled = true;
    requiredFields.forEach(id => {
        const el = document.getElementById(id);
        if (!el || !el.value.trim()) allFilled = false;
    });

    if (!allFilled) {
        alert('Please answer all questions in Section 1 and Section 2!');
        return;
    }

    // Show confirmation modal
    showModal();
}

function confirmFinalSubmit() {
    hideModal();

    // Save all answers
    const answers = {};
    const fields = [
        'final-task1', 'final-task2', 'final-task3',
        'final-prompt1', 'final-prompt2', 'final-prompt3',
        'final-challenge'
    ];
    fields.forEach(id => {
        const el = document.getElementById(id);
        if (el) answers[id] = el.value;
    });

    Storage.set('exam_final_answers', answers);
    Storage.set('exam_final_submitted', true);

    // Disable inputs
    disableAllInputs();

    // Update button
    const submitBtn = document.getElementById('submit-final');
    submitBtn.textContent = 'Submitted ✓';
    submitBtn.disabled = true;

    // Stop timer if running
    if (timerInterval) {
        clearInterval(timerInterval);
    }

    // Show score
    const scoreDisplay = document.getElementById('final-score');
    if (scoreDisplay) scoreDisplay.classList.add('show');

    scoreDisplay.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

// ===== Modal =====
function showModal() {
    const modal = document.getElementById('confirm-modal');
    if (modal) modal.classList.add('show');
}

function hideModal() {
    const modal = document.getElementById('confirm-modal');
    if (modal) modal.classList.remove('show');
}

// ===== Timer =====
let timerInterval = null;
let timerEndTime = null;

function startTimer(durationMinutes, displayId) {
    const display = document.getElementById(displayId);
    if (!display) return;

    // Check if timer already started
    const savedEnd = Storage.get('timer_' + displayId);
    if (savedEnd) {
        timerEndTime = savedEnd;
    } else {
        timerEndTime = Date.now() + (durationMinutes * 60 * 1000);
        Storage.set('timer_' + displayId, timerEndTime);
    }

    timerInterval = setInterval(() => {
        const remaining = timerEndTime - Date.now();

        if (remaining <= 0) {
            clearInterval(timerInterval);
            display.textContent = '00:00';
            display.classList.remove('warning');
            display.classList.add('expired');
            Storage.remove('timer_' + displayId);
            return;
        }

        const minutes = Math.floor(remaining / 60000);
        const seconds = Math.floor((remaining % 60000) / 1000);
        display.textContent = String(minutes).padStart(2, '0') + ':' + String(seconds).padStart(2, '0');

        // Warning when < 2 minutes
        if (remaining < 120000) {
            display.classList.add('warning');
        }
    }, 1000);
}

// ===== Disable All Inputs =====
function disableAllInputs() {
    document.querySelectorAll('.exam-section textarea').forEach(ta => {
        ta.disabled = true;
    });
    document.querySelectorAll('.exam-section input[type="radio"]').forEach(radio => {
        radio.disabled = true;
    });
    document.querySelectorAll('.mcq-option').forEach(opt => {
        opt.style.pointerEvents = 'none';
    });
}

// ===== Initialize on Page Load =====
document.addEventListener('DOMContentLoaded', () => {
    restoreAnswers();
});
