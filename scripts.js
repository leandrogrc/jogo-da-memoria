const cards = document.querySelectorAll(".memory-card");
const timerElement = document.getElementById("timer");
const winModal = document.getElementById("win-modal");
const finalTimeElement = document.getElementById("final-time");
const playerNameInput = document.getElementById("player-name");
const saveScoreBtn = document.getElementById("save-score");
const closeBtn = document.querySelector(".close");

let hasFlippedCard = false;
let lockBoard = false;
let firstCard, secondCard;
let timer;
let startTime;
let timerRunning = false;

// Timer functions with milliseconds precision
function startTimer() {
  if (!timerRunning) {
    timerRunning = true;
    startTime = Date.now();
    timer = requestAnimationFrame(updateTimer);
  }
}

function stopTimer() {
  cancelAnimationFrame(timer);
  timerRunning = false;
}

function resetTimer() {
  stopTimer();
  timerElement.textContent = "00:00:000";
}

function updateTimer() {
  const elapsedTime = Date.now() - startTime;
  const milliseconds = Math.floor(elapsedTime % 1000);
  const seconds = Math.floor((elapsedTime / 1000) % 60);
  const minutes = Math.floor((elapsedTime / (1000 * 60)) % 60);

  const formattedMilliseconds = String(milliseconds).padStart(3, "0");
  const formattedSeconds = String(seconds).padStart(2, "0");
  const formattedMinutes = String(minutes).padStart(2, "0");

  timerElement.textContent = `${formattedMinutes}:${formattedSeconds}:${formattedMilliseconds}`;
  timer = requestAnimationFrame(updateTimer);
}

function getCurrentTime() {
  return timerElement.textContent;
}

// Game functions
function flipCard() {
  if (lockBoard) return;
  if (this === firstCard) return;

  // Start timer on first card flip
  if (!timerRunning && !hasFlippedCard) {
    startTimer();
  }

  this.classList.add("flip");

  if (!hasFlippedCard) {
    hasFlippedCard = true;
    firstCard = this;
    return;
  }

  secondCard = this;
  checkForMatch();
}

function checkForMatch() {
  let isMatch = firstCard.dataset.framework === secondCard.dataset.framework;
  isMatch ? disableCards() : unflipCards();

  if (isMatch) {
    checkForWin();
  }
}

function disableCards() {
  firstCard.removeEventListener("click", flipCard);
  secondCard.removeEventListener("click", flipCard);
  resetBoard();
}

function unflipCards() {
  lockBoard = true;
  setTimeout(() => {
    firstCard.classList.remove("flip");
    secondCard.classList.remove("flip");
    resetBoard();
  }, 500);
}

function resetBoard() {
  [hasFlippedCard, lockBoard] = [false, false];
  [firstCard, secondCard] = [null, null];
}

function checkForWin() {
  const flippedCards = document.querySelectorAll(".flip");
  if (flippedCards.length === cards.length) {
    stopTimer();
    setTimeout(() => {
      triggerConfetti();
      showWinModal();
    }, 500);
  }
}

function showWinModal() {
  finalTimeElement.textContent = getCurrentTime();
  winModal.style.display = "flex";
}

function resetGame() {
  resetTimer();
  playerNameInput.value = "";
  cards.forEach((card) => {
    card.classList.remove("flip");
    card.addEventListener("click", flipCard);
  });
  setTimeout(() => {
    shuffle();
    resetBoard();
  }, 250);
}

function shuffle() {
  cards.forEach((card) => {
    let randomPos = Math.floor(Math.random() * 12);
    card.style.order = randomPos;
  });
}

function triggerConfetti() {
  confetti({
    particleCount: 2000,
    spread: 200,
    origin: { y: 0.6 },
    colors: ["#ff0000", "#00ff00", "#0000ff", "#ffff00", "#ff00ff", "#00ffff"],
  });
}

// Event listeners
closeBtn.addEventListener("click", () => {
  winModal.style.display = "none";
  resetGame();
});

saveScoreBtn.addEventListener("click", () => {
  const playerName = playerNameInput.value.trim();
  if (playerName) {
    // Aqui você pode adicionar a lógica para salvar no banco de dados
    alert(
      `Pontuação de ${playerName} salva com sucesso! Tempo: ${finalTimeElement.textContent}`
    );
    winModal.style.display = "none";
    resetGame();
  } else {
    alert("Por favor, digite seu nome para salvar a pontuação.");
  }
});

// Initialize game
resetTimer();
shuffle();
cards.forEach((card) => card.addEventListener("click", flipCard));
