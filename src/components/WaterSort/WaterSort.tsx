import styles from '@/components/WaterSort/WaterSort.module.css';
import { useRef, useEffect, useState } from 'react';
import Victory from '@/components/Victory/Victory';
interface DragData {
  isDragging: boolean;
  startCol: number;
  startIndex: number;
  items: number[];
}
const colorMap = new Map([
  [1, 'rgba(250, 68, 68, 0.8)'],
  [2, 'rgba(97, 242, 97, 0.8)'],
  [3, 'rgba(81, 81, 248, 0.8)'],
]);
const randomLantern = () => {
  const array = [1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3];
  array.sort(() => Math.random() - 0.5);
  return [array.slice(0, 4), array.slice(4, 8), array.slice(8, 12)];
};
const WaterSort = () => {
  const [isVictory, setIsVictory] = useState<boolean>(false);
  const ghostRef = useRef<HTMLDivElement>(null);
  const dragDataRef = useRef<DragData>({
    isDragging: false,
    startCol: -1,
    startIndex: -1,
    items: [],
  });
  const [lantern, setLantern] = useState(randomLantern());
  const handleRegame = () => {
    setLantern(() => randomLantern());
    setIsVictory(false);
  };
  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>, colIndex: number, itemIndex: number) => {
    e.preventDefault();
    const movedItems = lantern[colIndex].slice(itemIndex);
    dragDataRef.current = {
      isDragging: true,
      startCol: colIndex,
      startIndex: itemIndex,
      items: movedItems,
    };
    const ghost = ghostRef.current;
    if (ghost) {
      ghost.style.display = 'flex';
      ghost.style.flexDirection = 'column';
      ghost.style.transform = `translate(${e.clientX}px,${e.clientY}px)`;
      ghost.innerHTML = movedItems.map((colorId) => `<div style="width:26px; height:26px; background:${colorMap.get(colorId)}; border-radius:13px;"></div>`).join('');
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    }
  };
  const handleMouseMove = (e: MouseEvent) => {
    if (!dragDataRef.current.isDragging) return;
    if (ghostRef.current) {
      ghostRef.current.style.transform = `translate(${e.clientX - 13}px,${e.clientY - 13}px)`;
    }
  };
  const handleMouseUp = (e: MouseEvent) => {
    // 1. 清理监听器
    document.removeEventListener('mousemove', handleMouseMove);
    document.removeEventListener('mouseup', handleMouseUp);
    // 2. 隐藏幽灵
    if (ghostRef.current) {
      ghostRef.current.style.display = 'none';
    }
    const { isDragging, startCol, startIndex, items } = dragDataRef.current;
    if (!isDragging) return;
    // 3. 命中检测：鼠标下面是哪一列？
    // 我们可以用 document.elementFromPoint 获取鼠标下的元素
    const elemBelow = document.elementFromPoint(e.clientX, e.clientY);

    // 这一步需要你给 JSX 里的每一列或者灯笼加上 data-col={colIndex}
    const targetDiv = elemBelow?.closest('[data-col]');

    if (targetDiv) {
      const targetColIndex = parseInt(targetDiv.getAttribute('data-col')!);
      if (targetColIndex == startCol) return;
      if (lantern[targetColIndex][lantern[targetColIndex].length - 1] == dragDataRef.current.items[0] || (lantern[targetColIndex].length == 0 && dragDataRef.current.items[0] == targetColIndex + 1)) {
        setLantern((prev) => {
          const newLantern = prev.map((col) => [...col]);
          newLantern[startCol].splice(startIndex);
          newLantern[targetColIndex].push(...items);
          return newLantern;
        });
      }
    }
    dragDataRef.current = {
      isDragging: false,
      startCol: -1,
      startIndex: -1,
      items: [],
    };
  };
  useEffect(() => {
    if (lantern[0].every((item) => item === 1) && lantern[1].every((item) => item === 2) && lantern[2].every((item) => item === 3)) setIsVictory(true);
  }, [lantern]);
  return (
    <div className={styles.background}>
      <div className={styles.gameBoard}>
        <div className={styles.redCol}></div>
        <div className={styles.greenCol}></div>
        <div className={styles.blueCol}></div>
        {lantern.map((column, colIndex) => (
          <div className={styles.colFlex} key={colIndex} data-col={colIndex} style={{ gridColumn: colIndex + 1, gridRow: 2 }}>
            {column.map((colorId, itemIndex) => (
              <div
                key={itemIndex}
                className={styles.lantern}
                style={{ backgroundColor: colorMap.get(colorId) }}
                onMouseDown={(e: React.MouseEvent<HTMLDivElement>) => handleMouseDown(e, colIndex, itemIndex)}
              ></div>
            ))}
          </div>
        ))}
      </div>
      <div ref={ghostRef} style={{ position: 'fixed', left: 0, top: 0, pointerEvents: 'none', display: 'none', zIndex: 999 }}></div>
      <Victory regame={handleRegame} show={isVictory} />
    </div>
  );
};
export default WaterSort;
