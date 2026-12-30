const DURATION = 15;
const ICONS = { easy: "fa-face-smile", medium: "fa-face-meh", hard: "fa-skull" };
let audio;

function playSound(isCorrect) {
  audio ??= new AudioContext();
  const notes = isCorrect ? [660, 880] : [220, 150];
  notes.forEach((frequency, i) => {
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    const start = audio.currentTime + i * 0.15;
    osc.frequency.value = frequency;
    gain.gain.value = 0.2;
    osc.connect(gain).connect(audio.destination);
    osc.start(start);
    osc.stop(start + 0.14);
  });
}

export default class Question {
  constructor(quiz, container, onNext) {
    this.quiz = quiz;
    this.container = container;
    this.onNext = onNext;
    this.data = quiz.questions[quiz.index];

    const { type, correct_answer, incorrect_answers } = this.data;
    this.answers =
      type === "boolean"
        ? ["True", "False"]
        : [...incorrect_answers, correct_answer].sort(() => Math.random() - 0.5);
    this.correctIndex = this.answers.indexOf(correct_answer);
    this.answered = false;
    this.timeLeft = DURATION;
  }

  render() {
    const { index, questions, score } = this.quiz;
    const number = index + 1;
    const total = questions.length;
    const { category, difficulty, question } = this.data;

    this.container.innerHTML = `
      <div class="game-card question-card">
        <div class="xp-bar-container">
          <div class="xp-bar-header">
            <span class="xp-label"><i class="fa-solid fa-bolt"></i> Progress</span>
            <span class="xp-value">Question ${number}/${total}</span>
          </div>
          <div class="xp-bar">
            <div class="xp-bar-fill" style="width: ${(number / total) * 100}%"></div>
          </div>
        </div>
        <div class="stats-row">
          <div class="stat-badge category">
            <i class="fa-solid fa-bookmark"></i> <span>${category}</span>
          </div>
          <div class="stat-badge difficulty ${difficulty}">
            <i class="fa-solid ${ICONS[difficulty]}"></i> <span>${difficulty}</span>
          </div>
          <div class="stat-badge timer">
            <i class="fa-solid fa-stopwatch"></i>
            <span class="timer-value">${this.timeLeft}</span>s
          </div>
          <div class="stat-badge counter">
            <i class="fa-solid fa-gamepad"></i> <span>${number}/${total}</span>
          </div>
        </div>
        <h2 class="question-text">${question}</h2>
        <div class="answers-grid">
          ${this.answers
            .map(
              (answer, i) => `
            <button class="answer-btn">
              <span class="answer-key">${i + 1}</span>
              <span class="answer-text">${answer}</span>
            </button>`
            )
            .join("")}
        </div>
        <p class="keyboard-hint">
          <i class="fa-regular fa-keyboard"></i> Press 1-${this.answers.length} to select
        </p>
        <div class="score-panel">
          <div class="score-item">
            <div class="score-item-label">Score</div>
            <div class="score-item-value">${score}</div>
          </div>
        </div>
      </div>`;

    this.buttons = this.container.querySelectorAll(".answer-btn");
    this.buttons.forEach((btn, i) =>
      btn.addEventListener("click", () => this.check(i))
    );
    document.addEventListener("keydown", this.handleKey);
    this.startTimer();
  }

  // Arrow function keeps "this" pointing to the object
  handleKey = (e) => {
    const i = Number(e.key) - 1;
    if (i >= 0 && i < this.answers.length) this.check(i);
  };

  startTimer() {
    const badge = this.container.querySelector(".stat-badge.timer");
    const value = badge.querySelector(".timer-value");
    this.timer = setInterval(() => {
      this.timeLeft--;
      value.textContent = this.timeLeft;
      if (this.timeLeft <= 5) badge.classList.add("warning");
      if (this.timeLeft === 0) this.check(null);
    }, 1000);
  }

  // selected is the answer index, or null when time is up
  check(selected) {
    if (this.answered) return;
    this.answered = true;
    clearInterval(this.timer);
    document.removeEventListener("keydown", this.handleKey);

    const isCorrect = selected === this.correctIndex;
    if (isCorrect) this.quiz.score++;
    playSound(isCorrect);

    this.buttons.forEach((btn, i) => {
      if (i === this.correctIndex) {
        btn.classList.add(isCorrect ? "correct" : "correct-reveal");
      } else {
        btn.classList.add(i === selected ? "wrong" : "disabled");
      }
    });
    this.container.querySelector(".score-item-value").textContent = this.quiz.score;

    if (selected === null) {
      this.container.querySelector(".question-card").insertAdjacentHTML(
        "beforeend",
        `<div class="time-up-message"><i class="fa-solid fa-clock"></i> TIME'S UP!</div>`
      );
    }

    setTimeout(() => {
      this.quiz.index++;
      this.onNext();
    }, 1500);
  }
}
