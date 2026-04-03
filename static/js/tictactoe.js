// StudyLight tictactoe.js — self-contained tic-tac-toe game

(function() {
  let board = Array(9).fill(null);
  let gameOver = false;

  function showTicTacToe() {
    const container = document.getElementById('tictactoe-container');
    if (!container) return;
    container.style.display = 'block';
    renderGame(container);
  }

  function hideTicTacToe() {
    const container = document.getElementById('tictactoe-container');
    if (container) container.style.display = 'none';
  }

  function renderGame(container) {
    board = Array(9).fill(null);
    gameOver = false;
    container.innerHTML = '';

    const wrapper = document.createElement('div');
    wrapper.style.cssText = 'text-align:center;';

    const title = document.createElement('p');
    title.textContent = 'Play while you wait!';
    title.style.cssText = 'color:var(--text-secondary);margin-bottom:0.75rem;font-size:0.9rem;';
    wrapper.appendChild(title);

    const grid = document.createElement('div');
    grid.id = 'ttt-grid';
    grid.style.cssText = 'display:grid;grid-template-columns:repeat(3,60px);gap:6px;justify-content:center;margin-bottom:0.75rem;';

    for (let i = 0; i < 9; i++) {
      const cell = document.createElement('button');
      cell.style.cssText = 'width:60px;height:60px;font-size:1.4rem;font-weight:bold;display:flex;align-items:center;justify-content:center;';
      cell.dataset.index = i;
      cell.addEventListener('click', () => handlePlayerMove(i));
      grid.appendChild(cell);
    }
    wrapper.appendChild(grid);

    const msg = document.createElement('p');
    msg.id = 'ttt-msg';
    msg.style.cssText = 'color:var(--text-secondary);font-size:0.9rem;min-height:1.4em;margin-bottom:0.5rem;';
    wrapper.appendChild(msg);

    const playAgainBtn = document.createElement('button');
    playAgainBtn.textContent = 'Play again';
    playAgainBtn.style.cssText = 'font-size:0.85rem;padding:0.4rem 1rem;display:none;';
    playAgainBtn.id = 'ttt-play-again';
    playAgainBtn.addEventListener('click', () => renderGame(container));
    wrapper.appendChild(playAgainBtn);

    container.appendChild(wrapper);
  }

  function handlePlayerMove(index) {
    if (gameOver || board[index]) return;

    board[index] = 'X';
    updateGrid();

    const winner = checkWinner();
    if (winner) {
      setMessage(winner === 'X' ? 'You win! 🎉' : 'Computer wins!');
      gameOver = true;
      showPlayAgain();
      return;
    }
    if (board.every(c => c)) {
      setMessage("It's a draw!");
      gameOver = true;
      showPlayAgain();
      return;
    }

    // Computer plays
    setTimeout(() => {
      const empty = board.map((v, i) => v === null ? i : null).filter(i => i !== null);
      if (empty.length === 0) return;
      const pick = empty[Math.floor(Math.random() * empty.length)];
      board[pick] = 'O';
      updateGrid();

      const w = checkWinner();
      if (w) {
        setMessage(w === 'X' ? 'You win! 🎉' : 'Computer wins!');
        gameOver = true;
        showPlayAgain();
      } else if (board.every(c => c)) {
        setMessage("It's a draw!");
        gameOver = true;
        showPlayAgain();
      }
    }, 300);
  }

  function updateGrid() {
    const cells = document.querySelectorAll('#ttt-grid button');
    cells.forEach((cell, i) => {
      cell.textContent = board[i] || '';
      cell.style.color = board[i] === 'X' ? 'var(--text-primary)' : 'var(--text-secondary)';
    });
  }

  function checkWinner() {
    const lines = [
      [0,1,2],[3,4,5],[6,7,8],
      [0,3,6],[1,4,7],[2,5,8],
      [0,4,8],[2,4,6]
    ];
    for (const [a,b,c] of lines) {
      if (board[a] && board[a] === board[b] && board[a] === board[c]) return board[a];
    }
    return null;
  }

  function setMessage(text) {
    const msg = document.getElementById('ttt-msg');
    if (msg) msg.textContent = text;
  }

  function showPlayAgain() {
    const btn = document.getElementById('ttt-play-again');
    if (btn) btn.style.display = 'inline-block';
  }

  // Expose to global scope so api.js can call them
  window.showTicTacToe = showTicTacToe;
  window.hideTicTacToe = hideTicTacToe;

})();
