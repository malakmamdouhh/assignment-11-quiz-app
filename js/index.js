import Quiz from "./quiz.js";
import Question from "./question.js";

const form = document.getElementById("quizOptions");
const container = document.getElementById("questionsContainer");
const startBtn = document.getElementById("startQuiz");

const escapeHtml = (text) =>
  text.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

function showFormError(message) {
  form.querySelector(".form-error")?.remove();
  form.insertAdjacentHTML(
    "beforeend",
    `<div class="form-error"><i class="fa-solid fa-circle-exclamation"></i> ${message}</div>`,
  );
}

async function startQuiz() {
  const amount = Number(document.getElementById("questionsNumber").value);
  if (!Number.isInteger(amount) || amount < 1 || amount > 50) {
    showFormError("Please enter a number of questions from 1 to 50.");
    return;
  }
  form.querySelector(".form-error")?.remove();

  const quiz = new Quiz({
    playerName: document.getElementById("playerName").value.trim(),
    category: document.getElementById("categoryMenu").value,
    difficulty: document.getElementById("difficultyOptions").value,
    amount,
  });

  form.style.display = "none";
  container.innerHTML = `
    <div class="loading-overlay">
      <div class="loading-spinner"></div>
      <p class="loading-text">Loading Questions...</p>
    </div>`;

  try {
    await quiz.getQuestions();
    showQuestion(quiz);
  } catch (error) {
    showError(error.message);
  }
}

function showQuestion(quiz) {
  if (quiz.index === quiz.questions.length) return showResults(quiz);
  new Question(quiz, container, () => showQuestion(quiz)).render();
}

function showResults(quiz) {
  const { scores, isRecord } = quiz.saveScore();
  const medals = ["gold", "silver", "bronze"];

  container.innerHTML = `
    <div class="game-card results-card">
      <h2 class="results-title">Quiz Complete!</h2>
      <p class="results-score-display">${quiz.score}/${quiz.questions.length}</p>
      <p class="results-percentage">${quiz.percentage}% Accuracy</p>
      ${isRecord ? `<div class="new-record-badge"><i class="fa-solid fa-star"></i> New High Score!</div>` : ""}
      <div class="leaderboard">
        <h4 class="leaderboard-title"><i class="fa-solid fa-trophy"></i> Leaderboard</h4>
        <ul class="leaderboard-list">
          ${scores
            .map(
              (s, i) => `
            <li class="leaderboard-item ${medals[i] ?? ""}">
              <span class="leaderboard-rank">#${i + 1}</span>
              <span class="leaderboard-name">${escapeHtml(s.name)}</span>
              <span class="leaderboard-score">${s.percentage}%</span>
            </li>`,
            )
            .join("")}
        </ul>
      </div>
      <div class="action-buttons">
        <button class="btn-restart"><i class="fa-solid fa-rotate-right"></i> Play Again</button>
      </div>
    </div>`;

  container.querySelector(".btn-restart").addEventListener("click", showForm);
}

function showError(message) {
  container.innerHTML = `
    <div class="game-card error-card">
      <div class="error-icon"><i class="fa-solid fa-triangle-exclamation"></i></div>
      <h3 class="error-title">Oops! Something went wrong</h3>
      <p class="error-message">${message}</p>
      <button class="btn-play retry-btn"><i class="fa-solid fa-rotate-right"></i> Try Again</button>
    </div>`;

  container.querySelector(".retry-btn").addEventListener("click", showForm);
}

function showForm() {
  container.innerHTML = "";
  form.style.display = "";
}

startBtn.addEventListener("click", startQuiz);
form.addEventListener("submit", (e) => e.preventDefault());
