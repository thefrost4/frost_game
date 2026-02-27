import styles from '@/components/MineSweeper/MineSweeper.module.css';
import { useState, useMemo, useRef, useEffect } from 'react';
import Victory from '@/components/Victory/Victory';
type CellState = number | '' | '\u{1F6A9}' | '\u{1F4A3}';
//深拷贝用于改变状态二维数组的状态
function deepCopy<T>(matrix: T[][], r: number, l: number, newValue: T) {
  const newMatrix = [...matrix];
  newMatrix[r] = [...newMatrix[r]];
  newMatrix[r][l] = newValue;
  return newMatrix;
}
//随机生成地雷
const fisher_yates = (rows: number, columns: number, n: number, cant: number) => {
  const total = rows * columns - 1;
  if (n > total) n = total;
  const array = [];
  for (let i = 0; i < total; i++) if (i != cant) array.push(i);
  const matrix = Array.from({ length: rows }, () => Array(columns).fill(0));
  for (let i = 0; i < n; i++) {
    const randomIndex = Math.floor(Math.random() * (total - i)) + i;
    [array[i], array[randomIndex]] = [array[randomIndex], array[i]];
    const targetIndex = array[i];
    const r = Math.floor(targetIndex / columns);
    const c = targetIndex % columns;
    matrix[r][c] = 1;
  }
  return matrix;
};
//计算周围地雷数量
const countMines = (matrix: number[][], row: number, col: number): number => {
  let count = 0;
  const rows = matrix.length;
  const cols = matrix[0].length;
  const ifIn = (row: number, col: number) => {
    if (row >= 0 && row < rows && col < cols && col >= 0) return true;
    return false;
  };
  for (let i = row - 1; i < row + 2; i++) {
    for (let j = col - 1; j < col + 2; j++) {
      if (ifIn(i, j) && matrix[i][j]) count++;
    }
  }
  return count;
};
interface AdjustItemProps {
  text: string;
  content: number;
  handleEvent: (arg: number) => void;
}
const AdjustItem: React.FC<AdjustItemProps> = ({ text, content, handleEvent }) => {
  return (
    <div className={styles.adjustItem}>
      <span>{text}</span>
      <div className={styles.showNumber}>
        <div>{content > 1 ? content : content.toFixed(2)}</div>
        <div className={styles.controls}>
          <span className={styles.upBtn} onClick={() => handleEvent(1)}>
            +
          </span>
          <span className={styles.downBtn} onClick={() => handleEvent(-1)}>
            -
          </span>
        </div>
      </div>
    </div>
  );
};

const MineSweeper = () => {
  const recursiveOpen = (mines: number[][], gridDraft: CellState[][], row: number, col: number) => {
    if (row < 0 || row >= rows || col < 0 || col >= columns || gridDraft[row][col] !== '') return;
    const _mineNumber = countMines(mines, row, col);
    gridDraft[row][col] = _mineNumber;
    remainCell.current--;
    if (_mineNumber == 0) {
      for (let i = row - 1; i <= row + 1; i++)
        for (let j = col - 1; j <= col + 1; j++)
          if (i == row && j == col) continue;
          else recursiveOpen(mines, gridDraft, i, j);
    }
  };

  const handleClick = (row: number, col: number) => {
    if (isInit) {
      if (mines[row][col]) {
        //处理游戏失败逻辑
        const array: CellState[][] = [];
        for (let i = 0; i < rows; i++) {
          array.push([]);
          for (let j = 0; j < columns; j++) array[i].push(mines[i][j] ? '\u{1F4A3}' : cells[i][j]);
        }
        setCells(array);
        setGameState('lose');
      } else {
        const newCells = cells.map((r) => [...r]);
        recursiveOpen(mines, newCells, row, col);
        setCells(newCells);
        if (remainCell.current == mineNumber) setIsVictory(true);
      }
    } else {
      setGameState('gaming');
      const newMines = fisher_yates(rows, columns, mineNumber, row * columns + col);
      setMines(newMines);
      setIsInit(true);
      const newCells = cells.map((r) => [...r]);
      recursiveOpen(newMines, newCells, row, col);
      setCells(newCells);
      if (remainCell.current == mineNumber) setIsVictory(true);
    }
  };

  const handleRightClick = (e: React.MouseEvent, row: number, col: number) => {
    e.preventDefault();
    if (cells[row][col] == '') {
      setCells((prev) => deepCopy(prev, row, col, '\u{1F6A9}'));
      setRemainedMine((prev) => prev - 1);
    }
    if (cells[row][col] == '🚩') {
      setCells((prev) => deepCopy(prev, row, col, ''));
      setRemainedMine((prev) => prev + 1);
    }
  };
  const handleRegame = () => {
    setIsInit(false);
    setMines(Array.from({ length: rows }, () => Array(columns).fill(0)));
    setIsVictory(false);
    setCells(Array.from({ length: rows }, () => Array(columns).fill('')));
    setRemainedMine(mineNumber);
    setGameState('no gaming');
    remainCell.current = rows * columns - 1;
  };
  const [gameState, setGameState] = useState('no gaming');
  const [rows, setRows] = useState(10);
  const [columns, setColumns] = useState(10);
  const [mineProb, setMineProb] = useState(0.2);
  const [cells, setCells] = useState<CellState[][]>(Array.from({ length: rows }, () => Array(columns).fill('')));
  const [mines, setMines] = useState(Array.from({ length: rows }, () => Array(columns).fill(0)));
  const [isInit, setIsInit] = useState(false);
  const [isVictory, setIsVictory] = useState(false);
  const mineNumber = useMemo(() => {
    return Math.floor(rows * columns * mineProb);
  }, [rows, columns, mineProb]);
  const [remainedMine, setRemainedMine] = useState(mineNumber);
  const remainCell = useRef(rows * columns - 1);
  useEffect(() => {
    const newCells = Array.from({ length: rows }, () => Array(columns).fill(''));
    setCells(newCells);
  }, [rows, columns]);
  return (
    <div className={styles.gameContainer}>
      <button className={styles.regameButton} onClick={handleRegame}>
        重新开始
      </button>
      <div className={`${styles.header} ${gameState == 'gaming' ? styles.locked : ''}`}>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <div>剩下{remainedMine}个地雷</div>
          <AdjustItem
            text="调整地雷概率"
            content={mineProb}
            handleEvent={(arg: number) => {
              setMineProb((prev) => prev + arg * 0.01);
              handleRegame();
            }}
          />
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <AdjustItem
            text="调整行数"
            content={rows}
            handleEvent={(arg: number) => {
              setRows((prev) => prev + arg);
              handleRegame();
            }}
          />
          <AdjustItem
            text="调整列数"
            content={columns}
            handleEvent={(arg: number) => {
              setColumns((prev) => prev + arg);
              handleRegame();
            }}
          />
        </div>
      </div>
      <div className={styles.mineArea}>
        <div className={`${styles.chessBoard} ${gameState == 'lose' ? styles.locked : ''}`} style={{ gridTemplateColumns: `repeat(${columns}, 30px)`, gridTemplateRows: `repeat(${rows},30px)` }}>
          {cells.map((rowArray, row) =>
            rowArray.map((_, col) => (
              <div
                key={`${row} ${col}`}
                className={`${styles.cell} ${typeof cells[row][col] == 'number' ? styles.open : ''} ${cells[row][col] == '\u{1F4A3}' ? styles.mine : ''}`}
                onClick={() => handleClick(row, col)}
                onContextMenu={(e: React.MouseEvent) => handleRightClick(e, row, col)}
              >
                {cells[row][col]}
              </div>
            )),
          )}
        </div>
      </div>
      <Victory regame={handleRegame} show={isVictory} />
    </div>
  );
};
export default MineSweeper;
