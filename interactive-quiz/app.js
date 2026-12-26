const questions = [
  { question: "Which planet is known as the Red Planet?", options: ["Venus", "Mars", "Jupiter", "Mercury"], answer: 1, explanation: "Mars looks reddish because iron minerals in its soil rust." },
  { question: "What does CSS primarily control on a web page?", options: ["Database storage", "Page styling and layout", "Server routing", "User authentication"], answer: 1, explanation: "CSS describes how HTML content should look and be arranged." },
  { question: "Which ocean is the largest on Earth?", options: ["Atlantic", "Indian", "Arctic", "Pacific"], answer: 3, explanation: "The Pacific Ocean is the largest and deepest ocean." },
  { question: "Which JavaScript keyword declares a block-scoped variable that can be reassigned?", options: ["const", "let", "static", "define"], answer: 1, explanation: "Use let for a block-scoped variable whose value may change." },
  { question: "What is the process by which plants make food using sunlight?", options: ["Respiration", "Fermentation", "Photosynthesis", "Evaporation"], answer: 2, explanation: "Photosynthesis converts light energy into chemical energy." }
];

let currentIndex = 0;
let score = 0;
let answered = false;

const questionEl = document.querySelector("#question");
const answersEl = document.querySelector("#answers");
const feedbackEl = document.querySelector("#feedback");
const nextButton = document.querySelector("#next-button");
const quizScreen = document.querySelector("#quiz-screen");
const resultScreen = document.querySelector("#result-screen");

function renderQuestion() {
  answered = false;
  const item = questions[currentIndex];
  document.querySelector("#question-count").textContent = `QUESTION ${currentIndex + 1} OF ${questions.length}`;
  document.querySelector("#score-label").textContent = `SCORE ${score}`;
  document.querySelector("#progress-bar").style.width = `${(currentIndex / questions.length) * 100}%`;
  questionEl.textContent = item.question;
  feedbackEl.textContent = "";
  feedbackEl.className = "feedback";
  nextButton.disabled = true;
  nextButton.textContent = currentIndex === questions.length - 1 ? "See my result →" : "Next question →";
  answersEl.replaceChildren();

  item.options.forEach((option, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "answer";
    button.textContent = `${String.fromCharCode(65 + index)}. ${option}`;
    button.addEventListener("click", () => chooseAnswer(index));
    answersEl.append(button);
  });
}

function chooseAnswer(selectedIndex) {
  if (answered) return;
  answered = true;
  const item = questions[currentIndex];
  const buttons = [...answersEl.querySelectorAll("button")];
  buttons.forEach((button, index) => {
    button.disabled = true;
    if (index === item.answer) button.classList.add("correct");
    else if (index === selectedIndex) button.classList.add("incorrect");
  });

  if (selectedIndex === item.answer) {
    score += 1;
    feedbackEl.textContent = `Correct! ${item.explanation}`;
  } else {
    feedbackEl.textContent = `Not quite. ${item.explanation}`;
    feedbackEl.classList.add("bad");
  }
  document.querySelector("#score-label").textContent = `SCORE ${score}`;
  nextButton.disabled = false;
}

function showResult() {
  quizScreen.classList.add("hidden");
  resultScreen.classList.remove("hidden");
  document.querySelector("#progress-bar").style.width = "100%";
  document.querySelector("#final-score").textContent = `${score}/${questions.length}`;
  const percent = score / questions.length;
  document.querySelector("#result-title").textContent =
    percent === 1 ? "Perfect score!" : percent >= .6 ? "Nicely done!" : "Keep exploring!";
  document.querySelector("#result-copy").textContent =
    percent === 1 ? "You got every question right. Brilliant work." :
    percent >= .6 ? "A strong effort. A little more practice and you’ll be unstoppable." :
    "Every question is a chance to learn something new. Give it another go!";
}

nextButton.addEventListener("click", () => {
  if (!answered) return;
  if (currentIndex === questions.length - 1) showResult();
  else {
    currentIndex += 1;
    renderQuestion();
  }
});

document.querySelector("#restart-button").addEventListener("click", () => {
  currentIndex = 0;
  score = 0;
  resultScreen.classList.add("hidden");
  quizScreen.classList.remove("hidden");
  renderQuestion();
});

renderQuestion();
