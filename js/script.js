// Online Test System - asosiy JavaScript kodi

const questions = {
  html: [
    { question: "HTML nima?", answers: ["Dasturlash tili", "Belgilash tili", "Ma'lumotlar bazasi", "Operatsion tizim"], correct: 1 },
    { question: "HTML fayl kengaytmasi qaysi?", answers: [".css", ".js", ".html", ".php"], correct: 2 },
    { question: "Eng katta sarlavha tegi qaysi?", answers: ["<p>", "<h1>", "<h6>", "<head>"], correct: 1 },
    { question: "Rasm qo'shish uchun qaysi teg ishlatiladi?", answers: ["<image>", "<picture>", "<img>", "<src>"], correct: 2 },
    { question: "Havola yaratish uchun qaysi teg kerak?", answers: ["<a>", "<link>", "<href>", "<url>"], correct: 0 }
  ],
  css: [
    { question: "CSS nima uchun ishlatiladi?", answers: ["Sayt dizayni uchun", "Ma'lumot saqlash uchun", "Server yaratish uchun", "Hisoblash uchun"], correct: 0 },
    { question: "Matn rangini o'zgartirish xususiyati qaysi?", answers: ["font", "color", "background", "size"], correct: 1 },
    { question: "Element fon rangini qaysi xususiyat o'zgartiradi?", answers: ["text-color", "font-size", "background-color", "border"], correct: 2 },
    { question: "Flexboxni yoqish uchun qaysi qoida ishlatiladi?", answers: ["display: flex", "position: flex", "flex: block", "display: box"], correct: 0 },
    { question: "Elementning tashqi oralig'i qaysi?", answers: ["padding", "margin", "border", "width"], correct: 1 }
  ],
  javascript: [
    { question: "JavaScript nima?", answers: ["Ma'lumotlar bazasi", "Dasturlash tili", "Brauzer", "Operatsion tizim"], correct: 1 },
    { question: "O'zgarmas bo'lmagan o'zgaruvchini e'lon qilish uchun qaysi kalit so'z ishlatiladi?", answers: ["style", "html", "let", "body"], correct: 2 },
    { question: "Konsolga ma'lumot chiqarish usuli qaysi?", answers: ["console.log()", "print.html()", "document.css()", "write.console()"], correct: 0 },
    { question: "Array nima?", answers: ["Funksiya", "Massiv", "Shart", "Sikl"], correct: 1 },
    { question: "Funksiya e'lon qilish uchun qaysi kalit so'z ishlatiladi?", answers: ["class", "if", "function", "for"], correct: 2 }
  ]
};

const $ = (selector) => document.querySelector(selector);
const startScreen = $("#start-screen");
const quizScreen = $("#quiz-screen");
const resultScreen = $("#result-screen");
const startButton = $("#start-btn");
const nextButton = $("#next-btn");

let currentQuestions = [];
let currentIndex = 0;
let score = 0;
let selectedAnswer = null;
let playerName = "";
let timeLeft = 60;
let timerId = null;
let quizFinished = false;

startButton.addEventListener("click", startQuiz);
nextButton.addEventListener("click", handleNext);
$("#restart-btn").addEventListener("click", returnToStart);
$("#clear-history").addEventListener("click", clearHistory);

function startQuiz() {
  playerName = $("#username").value.trim();
  if (!playerName) {
    $("#error").textContent = "Iltimos, ismingizni kiriting.";
    $("#username").focus();
    return;
  }

  $("#error").textContent = "";
  currentQuestions = [...questions[$("#category").value]];
  currentIndex = 0;
  score = 0;
  timeLeft = 60;
  quizFinished = false;

  startScreen.classList.add("hidden");
  resultScreen.classList.add("hidden");
  quizScreen.classList.remove("hidden");

  showQuestion();
  updateTimerDisplay();
  clearInterval(timerId);
  timerId = setInterval(() => {
    timeLeft -= 1;
    updateTimerDisplay();
    if (timeLeft <= 0) finishQuiz();
  }, 1000);
}

function showQuestion() {
  selectedAnswer = null;
  nextButton.disabled = true;

  const current = currentQuestions[currentIndex];
  $("#question-number").textContent = `Savol ${currentIndex + 1} / ${currentQuestions.length}`;
  $("#progress-bar").style.width = `${((currentIndex + 1) / currentQuestions.length) * 100}%`;
  $("#question").textContent = current.question;
  $("#answers").replaceChildren();

  current.answers.forEach((answer, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "answer";
    button.textContent = answer;
    button.addEventListener("click", () => selectAnswer(index, button));
    $("#answers").appendChild(button);
  });

  nextButton.innerHTML = currentIndex === currentQuestions.length - 1
    ? 'Testni yakunlash <span>✓</span>'
    : 'Keyingi savol <span>→</span>';
}

function selectAnswer(index, selectedButton) {
  selectedAnswer = index;
  document.querySelectorAll(".answer").forEach(button => button.classList.remove("selected"));
  selectedButton.classList.add("selected");
  nextButton.disabled = false;
}

function handleNext() {
  if (selectedAnswer === null || quizFinished) return;

  if (selectedAnswer === currentQuestions[currentIndex].correct) score += 1;
  currentIndex += 1;

  if (currentIndex < currentQuestions.length) {
    showQuestion();
  } else {
    finishQuiz();
  }
}

function updateTimerDisplay() {
  $("#timer").textContent = timeLeft;
}

function finishQuiz() {
  if (quizFinished) return;
  quizFinished = true;
  clearInterval(timerId);

  const total = currentQuestions.length;
  const percent = Math.round((score / total) * 100);
  const categoryName = $("#category").selectedOptions[0].textContent;

  quizScreen.classList.add("hidden");
  resultScreen.classList.remove("hidden");

  $("#result-name").textContent = playerName;
  $("#score").textContent = `${score} / ${total}`;
  $("#percentage").textContent = `Natija: ${percent}%`;
  $("#message").textContent = percent >= 80
    ? "Ajoyib natija! Juda yaxshi ishladingiz."
    : percent >= 50
      ? "Yaxshi! Yana mashq qilsangiz, natijangiz oshadi."
      : "Harakatni davom ettiring. Keyingi safar yanada yaxshi natija bo'ladi.";

  saveResult({
    name: playerName,
    category: categoryName,
    score,
    total,
    percent,
    date: new Date().toLocaleString("uz-UZ")
  });
  showHistory();
}

function getHistory() {
  try {
    const stored = JSON.parse(localStorage.getItem("onlineTestHistory") || "[]");
    return Array.isArray(stored) ? stored : [];
  } catch {
    return [];
  }
}

function saveResult(result) {
  const history = getHistory();
  history.unshift(result);
  localStorage.setItem("onlineTestHistory", JSON.stringify(history.slice(0, 20)));
}

function showHistory() {
  const list = $("#history-list");
  list.replaceChildren();
  const history = getHistory();

  if (history.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty-state";
    empty.textContent = "Hozircha natijalar mavjud emas.";
    list.appendChild(empty);
    return;
  }

  history.forEach(item => {
    const row = document.createElement("div");
    row.className = "history-item";

    const info = document.createElement("div");
    const name = document.createElement("strong");
    name.textContent = item.name;
    const details = document.createElement("small");
    details.textContent = `${item.category} · ${item.score}/${item.total} · ${item.date}`;
    info.append(name, details);

    const percent = document.createElement("span");
    percent.className = "history-percent";
    percent.textContent = `${item.percent}%`;

    row.append(info, percent);
    list.appendChild(row);
  });
}

function clearHistory() {
  if (!getHistory().length) return;
  const confirmed = confirm("Barcha test natijalarini o'chirishni xohlaysizmi?");
  if (!confirmed) return;
  localStorage.removeItem("onlineTestHistory");
  showHistory();
}

function returnToStart() {
  resultScreen.classList.add("hidden");
  startScreen.classList.remove("hidden");
  $("#username").value = "";
  $("#username").focus();
}

showHistory();
