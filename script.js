// 設定網頁標題 (請將 XXXXX 換成你的學號)
document.title = "1132912-HW09";

const boardElement = document.getElementById("board");
const statusElement = document.getElementById("status");

let board = ["", "", "", "", "", "", "", "", ""];
let gameOver = false;
let currentPlayer = "X";

const winPatterns = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8], // 橫
  [0, 3, 6], [1, 4, 7], [2, 5, 8], // 直
  [0, 4, 8], [2, 4, 6]             // 斜
];

function createBoard() {
  boardElement.innerHTML = "";
  for (let i = 0; i < 9; i++) {
    const cell = document.createElement("div");
    cell.classList.add("cell");
    cell.dataset.index = i;

    cell.addEventListener("click", handleClick);
    boardElement.appendChild(cell);
  }
}

function handleClick(e) {
  if (gameOver) return;

  const idx = e.target.dataset.index;

  if (board[idx] !== "") return;

  // 玩家 (X) 下棋
  board[idx] = currentPlayer;
  e.target.textContent = currentPlayer;

  // 點擊玻璃縮放效果
  e.target.classList.add("clicked");
  setTimeout(() => e.target.classList.remove("clicked"), 200);

  if (checkWin()) return endGame(currentPlayer + " 贏了");
  if (board.every(c => c !== "")) return endGame("平手");

  // 換電腦 (O)
  currentPlayer = "O";
  statusElement.textContent = "電腦 (O) 思考中…";

  // 稍微延遲讓玩家感覺電腦在思考 (雖然計算很快)
  setTimeout(computerMove, 300);
}

function computerMove() {
  if (gameOver) return;

  // --- 核心修改：使用 Minimax 演算法找出最佳位置 ---
  let bestScore = -Infinity;
  let move = -1;

  // 遍歷所有空格，模擬電腦下在該格的情況
  for (let i = 0; i < 9; i++) {
    if (board[i] === "") {
      board[i] = "O"; // 試著下這步
      let score = minimax(board, 0, false); // 呼叫 minimax 計算分數
      board[i] = "";  // 復原盤面 (Backtracking)

      if (score > bestScore) {
        bestScore = score;
        move = i;
      }
    }
  }
  
  // 執行最佳的一步
  board[move] = "O";
  const cell = document.querySelector(`.cell[data-index='${move}']`);
  cell.textContent = "O";
  cell.classList.add("clicked");
  setTimeout(() => cell.classList.remove("clicked"), 200);

  if (checkWin()) return endGame("電腦 (O) 贏了");
  if (board.every(c => c !== "")) return endGame("平手");

  currentPlayer = "X";
  statusElement.textContent = "玩家 (X) 回合";
}

/**
 * Minimax 演算法
 * board: 當前盤面
 * depth: 遞迴深度 (用來優化，越快贏分數越高)
 * isMaximizing: 是否為電腦的回合 (電腦要分數最大化，玩家要分數最小化)
 */
function minimax(newBoard, depth, isMaximizing) {
  // 檢查模擬盤面的輸贏狀態
  let result = checkWinForMinimax(newBoard);
  if (result === "O") return 10 - depth; // 電腦贏 (扣除深度鼓勵快贏)
  if (result === "X") return depth - 10; // 玩家贏
  if (result === "tie") return 0;        // 平手

  if (isMaximizing) {
    // 電腦的回合 (尋找最大分)
    let bestScore = -Infinity;
    for (let i = 0; i < 9; i++) {
      if (newBoard[i] === "") {
        newBoard[i] = "O";
        let score = minimax(newBoard, depth + 1, false);
        newBoard[i] = "";
        bestScore = Math.max(score, bestScore);
      }
    }
    return bestScore;
  } else {
    // 玩家的回合 (假設玩家很聰明，會讓電腦分數最小化)
    let bestScore = Infinity;
    for (let i = 0; i < 9; i++) {
      if (newBoard[i] === "") {
        newBoard[i] = "X";
        let score = minimax(newBoard, depth + 1, true);
        newBoard[i] = "";
        bestScore = Math.min(score, bestScore);
      }
    }
    return bestScore;
  }
}

// 專門給 Minimax 用的純邏輯判斷，不操作 DOM
function checkWinForMinimax(currentBoard) {
  for (let p of winPatterns) {
    const [a, b, c] = p;
    if (currentBoard[a] && currentBoard[a] === currentBoard[b] && currentBoard[a] === currentBoard[c]) {
      return currentBoard[a]; // 回傳 'O' 或 'X'
    }
  }
  // 檢查是否有空格
  let openSpots = 0;
  for (let i = 0; i < 9; i++) {
    if (currentBoard[i] === "") openSpots++;
  }
  if (openSpots === 0) return "tie"; // 平手
  return null; // 遊戲尚未結束
}

// 這是原本的 UI 判斷勝負 (保留原本的高光效果)
function checkWin() {
  for (let p of winPatterns) {
    const [a, b, c] = p;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      // 三格高光
      highlightWin(a, b, c);
      return true;
    }
  }
  return false;
}

function highlightWin(a, b, c) {
  document.querySelector(`.cell[data-index='${a}']`).classList.add("win");
  document.querySelector(`.cell[data-index='${b}']`).classList.add("win");
  document.querySelector(`.cell[data-index='${c}']`).classList.add("win");
}

function endGame(msg) {
  gameOver = true;
  statusElement.textContent = msg;

  // 禁用所有格子
  document.querySelectorAll(".cell").forEach(c => {
    c.classList.add("disabled");
  });
}

function resetGame() {
  board = ["", "", "", "", "", "", "", "", ""];
  gameOver = false;
  currentPlayer = "X";
  statusElement.textContent = "玩家 (X) 先手";

  createBoard();
}

createBoard();