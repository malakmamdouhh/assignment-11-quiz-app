export default class Quiz {
  constructor({ playerName, category, difficulty, amount }) {
    this.playerName = playerName || "Player";
    this.category = category;
    this.difficulty = difficulty;
    this.amount = amount;
    this.questions = [];
    this.index = 0;
    this.score = 0;
  }

  async getQuestions() {
    const params = new URLSearchParams({ amount: this.amount });
    if (this.category) params.set("category", this.category);
    if (this.difficulty) params.set("difficulty", this.difficulty);

    const res = await fetch(`https://opentdb.com/api.php?${params}`);
    if (res.status === 429) throw new Error("Please wait 5 seconds and try again.");
    if (!res.ok) throw new Error("Failed to load questions.");

    const data = await res.json();
    if (data.response_code === 1) {
      throw new Error("Not enough questions. Try a smaller number.");
    }
    if (data.response_code !== 0) throw new Error("Failed to load questions.");
    this.questions = data.results;
  }

  get percentage() {
    return Math.round((this.score / this.questions.length) * 100);
  }
  saveScore() {
    let scores = [];
    try {
      scores = JSON.parse(localStorage.getItem("quizScores")) || [];
    } catch {}

    const isRecord = this.percentage > (scores[0]?.percentage ?? 0);
    scores.push({ name: this.playerName, percentage: this.percentage });
    scores.sort((a, b) => b.percentage - a.percentage);
    scores = scores.slice(0, 5);

    try {
      localStorage.setItem("quizScores", JSON.stringify(scores));
    } catch {}
    return { scores, isRecord };
  }
}