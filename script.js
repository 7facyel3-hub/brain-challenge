const questions = [
  {
    tag: "منطق ذهني",
    q: "ما هو العدد الذي إذا أضفت إليه نصفه ثم ربعه أصبح 21؟",
    options: ["10", "12", "14", "16"],
    correct: 1,
    hint: "12 + 6 + 3 = 21"
  },
  {
    tag: "ألغاز",
    q: "شيء يمشي بلا أرجل ويبكي بلا عيون، ما هو؟",
    options: ["الظل", "السحاب", "الريح", "الوقت"],
    correct: 1,
    hint: "السحاب يتحرك وينزل المطر"
  },
  {
    tag: "حساب سريع",
    q: "كم ناتج: 9 × 7 - 13؟",
    options: ["48", "50", "52", "54"],
    correct: 1,
    hint: "63 - 13 = 50"
  },
  {
    tag: "ذكاء",
    q: "كلما زاد نقص، فما هو؟",
    options: ["العمر", "الرصيد", "الظلام", "الوقود"],
    correct: 0,
    hint: "العمر"
  },
  {
    tag: "لغة",
    q: "تشابه اللفظ واختلاف المعنى يُسمّى؟",
    options: ["مرادف", "جناس", "مصدر", "كناية"],
    correct: 1,
    hint: "الجناس"
  },
  {
    tag: "تسلسل",
    q: "أكمل السلسلة: 2 ، 6 ، 12 ، 20 ، 30 ، ؟",
    options: ["36", "40", "42", "48"],
    correct: 2,
    hint: "الفرق يزيد بمقدار 2 في كل خطوة"
  },
  {
    tag: "ملاحظة",
    q: "لديك 3 تفاحات وأخذت منها 2، كم تفاحة معك؟",
    options: ["1", "2", "3", "0"],
    correct: 1,
    hint: "أنت أخذت 2، إذن معك 2"
  },
  {
    tag: "علوم",
    q: "أي كوكب يُعرف بالكوكب الأحمر؟",
    options: ["زحل", "المريخ", "عطارد", "نبتون"],
    correct: 1,
    hint: "المريخ"
  }
];

const TIME_PER_QUESTION = 20;

const el = {
  level: document.getElementById("level"),
  score: document.getElementById("score"),
  time: document.getElementById("time"),
  progress: document.getElementById("progress"),
  progressBar: document.getElementById("progressBar"),
  question: document.getElementById("question"),
  answers: document.getElementById("answers"),
  feedback: document.getElementById("feedback")
};

let index = 0;
let score = 0;
let timeLeft = TIME_PER_QUESTION;
let timerId = null;
let locked = false;

function updateStats() {
  const levelNum = Math.floor(score / 40) + 1;
  el.level.textContent = `المستوى ${levelNum}`;
  el.score.textContent = String(score);
  el.time.textContent = String(timeLeft);
  el.progress.textContent = `${Math.min(index + 1, questions.length)}/${questions.length}`;
  el.progressBar.style.width = `${(index / questions.length) * 100}%`;
}

function stopTimer() {
  if (timerId !== null) {
    clearInterval(timerId);
    timerId = null;
  }
}

function startTimer() {
  stopTimer();
  timeLeft = TIME_PER_QUESTION;
  el.time.textContent = String(timeLeft);

  timerId = setInterval(() => {
    timeLeft -= 1;
    el.time.textContent = String(timeLeft);
    if (timeLeft <= 0) {
      stopTimer();
      handleTimeout();
    }
  }, 1000);
}

function renderQuestion() {
  locked = false;
  const current = questions[index];
  const tagEl = document.querySelector(".tag");
  if (tagEl) tagEl.textContent = current.tag;

  el.question.textContent = current.q;
  el.feedback.textContent = "";
  el.answers.innerHTML = "";
  updateStats();

  current.options.forEach((opt, i) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = opt;
    btn.addEventListener("click", () => selectAnswer(i, btn));
    el.answers.appendChild(btn);
  });

  startTimer();
}

function disableAnswers() {
  el.answers.querySelectorAll("button").forEach((b) => {
    b.disabled = true;
  });
}

function selectAnswer(choice, btn) {
  if (locked) return;
  locked = true;
  stopTimer();
  disableAnswers();

  const current = questions[index];
  const buttons = el.answers.querySelectorAll("button");

  if (choice === current.correct) {
    btn.classList.add("correct");
    const bonus = Math.max(5, Math.round(timeLeft / 2));
    score += 10 + bonus;
    el.feedback.textContent = `إجابة صحيحة! +${10 + bonus} نقطة`;
  } else {
    btn.classList.add("wrong");
    if (buttons[current.correct]) {
      buttons[current.correct].classList.add("correct");
    }
    el.feedback.textContent = `تلميح: ${current.hint}`;
  }

  updateStats();
  setTimeout(nextStep, 1400);
}

function handleTimeout() {
  if (locked) return;
  locked = true;
  disableAnswers();

  const current = questions[index];
  const buttons = el.answers.querySelectorAll("button");
  if (buttons[current.correct]) {
    buttons[current.correct].classList.add("correct");
  }
  el.feedback.textContent = `انتهى الوقت! ${current.hint}`;
  setTimeout(nextStep, 1400);
}

function nextStep() {
  index += 1;
  if (index < questions.length) {
    renderQuestion();
  } else {
    finishGame();
  }
}

function finishGame() {
  stopTimer();
  el.progressBar.style.width = "100%";
  const tagEl = document.querySelector(".tag");
  if (tagEl) tagEl.textContent = "النتيجة النهائية";

  el.question.textContent = `أنهيت التحدّي بمجموع ${score} نقطة!`;
  el.answers.innerHTML = `<button class="primary" id="restartBtn" type="button">إعادة اللعب 🔄</button>`;
  el.feedback.textContent =
    score >= 120 ? "مستوى عبقري بامتياز 🔥" : score >= 70 ? "أداء ممتاز 👏" : "بداية جيدة، جرّب مرة أخرى!";

  document.getElementById("restartBtn").addEventListener("click", startGame);
}

function startGame() {
  index = 0;
  score = 0;
  locked = false;
  renderQuestion();
}

const startBtn = document.getElementById("startBtn");
if (startBtn) {
  startBtn.addEventListener("click", startGame);
}
