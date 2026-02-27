import styles from '@/components/VirualTable/VirtualTable.module.css';
import { useRef, useState, useEffect, /* type ReactNode, */ useMemo } from 'react';
import VirtualItem from '@/components/VirtualTable/VirtualItem';
import type { virtualItem } from '@/components/VirtualTable/VirtualItem';
interface VirtualListProps<T> {
  list: T[];
  bufferCount?: number;
  viewportHeight: number;
  defaultHeight?: number;
  RenderItem: React.ComponentType<{ item: T }>;
  className?: string;
  getKey: (item: T) => string;
}
export const VirtualList = <T,>({ bufferCount = 2, list, className, getKey, defaultHeight = 100, viewportHeight, RenderItem }: VirtualListProps<T>) => {
  //className里面应当规定外围容器的大小，className里面应该有高度，但是在html解析前我们就要知道高度，所以显式传入height
  const itemNumber = list.length;
  //这里的高度是margin+border+padding+content,如果使用box-sizing:border-box需要考虑margin
  const itemTotalHeight = itemNumber * defaultHeight;

  //useMemo不适合一直修改维护
  // const lengthMap = useMemo(()=>{
  //   const initialMap = new Map()
  //   for(let i of list){
  //     initialMap.set(getKey(i),defaultHeight)
  //   }
  //   return initialMap
  // },[list])
  const initalLengthArray = useRef(
    //使用Array.from生成的是undefined,Array(number)生成的是空位,这里记录的是每一个项的尾部
    Array.from({ length: itemNumber }, (_, index) => (index + 1) * defaultHeight),
  );

  const [startIndex, setStartIndex] = useState(0);
  const showNumber = useMemo(() => {
    return Math.ceil(viewportHeight / defaultHeight) + bufferCount * 2;
  }, [bufferCount, viewportHeight, defaultHeight]);
  const [showItem /* , setShowItem */] = useState<T[]>(list.slice(0, showNumber));

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    //明确一点，scrollTop是滚动的像素数，不要思考是内部margin到外部border的距离这些
    const { scrollTop } = e.currentTarget;
    //需要计算新的startIndex,translateY的偏移量就是startIndex*itemHeight
    //寻找一个index使得有bufferCount个项在可视窗口外
    //initialLengthArray[startIndex+bufferCount-1]<=scrollTop
    //initialLengthArray[startIndex+bufferCount]>scrollTop  思考一下这里的大于号，小于号，等于号
    //关键优化点，使用二分查找法将查找时间复杂度降为O(logn)
    //scrollTop <=initialLength[buffeCount-1]时startIndex取0
    //scrollTop>initialLength[itemNumber-1]startIndex取itemNumber-1  但是实际上因为container只有那么长，scrollTop的最大值也只有itemTotalHeight - viewportHeight
    function splitFind(array: Array<number>, value: number) {
      //先处理边界情况,这里我们默认array是单调递增的
      if (value > array[array.length - 1]) return array.length;
      if (value < array[0]) return 0;
      let front = 0;
      let back = array.length;
      let index = Math.floor((front + back) / 2);
      while (!(array[index] <= value && array[index + 1] > value)) {
        if (value > array[index + 1]) {
          front = index;
          index = Math.floor((front + back) / 2);
        } else {
          back = index;
          index = Math.floor((front + back) / 2);
        }
      }
      return index;
    }
    const index = splitFind(initalLengthArray.current, scrollTop);
    const newStartIndex = Math.max(index + 1 - bufferCount, 0) > itemNumber - showNumber ? itemNumber - showNumber : Math.max(index + 1 - bufferCount, 0);
    setStartIndex(newStartIndex);
    //最关键的部分，动态更新initialLengthArray
  };

  //clientHeight 对没有css或内联布局盒子的元素为0，否则为元素的高度，包含padding，不包含border
  //原理，外围是一个小高度div,里面是一个超长div，制造overflow滚动条
  //长div里面不是真实渲染所有元素，里面其实只有一部分数据渲染，但是这一部分数据内容是动态的，位置也是动态的
  return (
    <div className={className} onScroll={handleScroll}>
      <div style={{ height: `${itemTotalHeight}px` }} className={styles.container}>
        <div className={styles.showArea} style={{ transform: `translateY(${startIndex == 0 ? 0 : initalLengthArray.current[startIndex - 1]}px)` }}>
          {showItem.map((item) => (
            <RenderItem item={item} key={getKey(item)} />
          ))}
        </div>
      </div>
    </div>
  );
};

const VirtualTable = ({ list }: { list: Array<virtualItem> }) => {
  const itemNumber = list.length;
  //因为scrollTop获取的是单位是px，需要rem转px
  const itemHeight = 2 * parseFloat(getComputedStyle(document.documentElement).fontSize);
  //这里item的height一定要搞对，要弄明白虚拟列表的原理
  //虚拟列表主要是要让可视窗口内有内容，所以并不是让showArea也向下移动scrollTop的距离
  //这里也不用管任何的margin，如果没想明白就把showArea当做一个真正有1000个节点的长div，
  //itemHeight就是每一项的高度，例如这里我们的项是VirtualItem,我给他设置了box-sizing:border-box
  //height:2rem,margin:0
  //因为  这里的translateY是index为beginIndex相对于beginIndex初始值(0)的位移
  const totalHeight = itemHeight * itemNumber;
  const containerRef = useRef<HTMLDivElement>(null);
  const beginIndex = useRef(0);
  const [showItem, setShowItem] = useState<Array<virtualItem>>(list.slice(0, 12));
  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    //scrollTop单位是px
    //scrollHeight是所有内容的高度，和clientHeight一样，不包含边框，包含padding
    const { scrollTop } = e.currentTarget;

    beginIndex.current = Math.max(0, Math.floor(scrollTop / itemHeight) - 2);
    const endIndex = Math.min(beginIndex.current + 10, itemNumber);
    setShowItem(list.slice(beginIndex.current, endIndex + 1));

    //视窗可以容纳7个item，我们渲染11个item
  };
  useEffect(() => {
    //当组件渲染完才运行useEffect,这里containerRef应该已经绑定上了
    if (!containerRef.current) console.log('未初始化');
    containerRef.current!.style.height = `${totalHeight}px`;
  });
  //clientHeight 对没有css或内联布局盒子的元素为0，否则为元素的高度，包含padding，不包含border
  //原理，外围是一个小高度div,里面是一个超长div，制造overflow滚动条
  //长div里面不是真实渲染所有元素，里面其实只有一部分数据渲染，但是这一部分数据内容是动态的，位置也是动态的
  return (
    <>
      <div className={styles.viewport} onScroll={handleScroll}>
        <div ref={containerRef} className={styles.container}>
          <div className={styles.showArea} style={{ transform: `translateY(${beginIndex.current * itemHeight}px)` }}>
            {showItem.map((item) => (
              <VirtualItem item={item} key={item.id} />
            ))}
          </div>
        </div>
      </div>
    </>
  );
};
export default VirtualTable;
