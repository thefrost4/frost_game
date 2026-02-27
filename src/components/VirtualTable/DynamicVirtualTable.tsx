import React, { useState, useMemo, useRef, useEffect } from 'react';

// --- 类型定义 ---
interface Comment {
  id: string;
  author: string;
  content: string;
}

interface VirtualListProps<T> {
  list: T[];
  bufferCount?: number;
  viewportHeight: number;
  defaultHeight?: number;
  RenderItem: React.ComponentType<{ item: T }>;
  className?: string;
  getKey: (item: T) => string;
}

interface CacheItem {
  index: number;
  height: number;
  top: number;
  bottom: number;
}

// --- 虚拟列表组件 ---
export const VirtualList = <T,>({
  list,
  bufferCount = 5,
  viewportHeight,
  defaultHeight = 80, // 初始预估高度
  RenderItem,
  getKey,
}: VirtualListProps<T>) => {
  const [scrollTop, setScrollTop] = useState(0);
  const cache = useRef<CacheItem[]>([]);
  const itemsRef = useRef<Map<string, HTMLElement>>(new Map());

  // 1. 初始化/更新缓存
  // 即使列表没变，如果 defaultHeight 变了也重新初始化，
  // 但通常我们会根据 list.length 变化来决定是否重置
  useMemo(() => {
    cache.current = list.map((_, index) => ({
      index,
      height: defaultHeight,
      top: index * defaultHeight,
      bottom: (index + 1) * defaultHeight,
    }));
  }, [list, defaultHeight]);

  // 2. 二分查找当前滚动位置对应的索引
  const findStartIndex = (value: number) => {
    let low = 0;
    let high = cache.current.length - 1;
    while (low <= high) {
      const mid = Math.floor((low + high) / 2);
      const { top, bottom } = cache.current[mid];
      if (value >= top && value < bottom) return mid;
      if (value < top) high = mid - 1;
      else low = mid + 1;
    }
    return 0;
  };

  // 3. 计算可见范围
  const currentIdx = findStartIndex(scrollTop);
  const startIndex = Math.max(0, currentIdx - bufferCount);
  const endIndex = Math.min(list.length - 1, findStartIndex(scrollTop + viewportHeight) + bufferCount);

  // 4. 监听 DOM 尺寸变化，更新缓存
  useEffect(() => {
    const observer = new ResizeObserver((entries) => {
      let hasChanged = false;
      entries.forEach((entry) => {
        const index = Number(entry.target.getAttribute('data-index'));
        if (!isNaN(index)) {
          const actualHeight = entry.target.getBoundingClientRect().height;
          const oldHeight = cache.current[index].height;

          if (oldHeight !== actualHeight) {
            hasChanged = true;
            cache.current[index].height = actualHeight;
            cache.current[index].bottom = cache.current[index].top + actualHeight;

            // 关键：更新当前项之后所有项的 top 和 bottom
            for (let i = index + 1; i < cache.current.length; i++) {
              cache.current[i].top = cache.current[i - 1].bottom;
              cache.current[i].bottom = cache.current[i].top + cache.current[i].height;
            }
          }
        }
      });
      // 如果高度变了，强制触发一次重新渲染以修正位置
      if (hasChanged) {
        setScrollTop((v) => v + 0.000001);
      }
    });

    itemsRef.current.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [startIndex, endIndex]);

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    setScrollTop(e.currentTarget.scrollTop);
  };

  // 5. 样式计算
  const visibleList = list.slice(startIndex, endIndex + 1);
  const totalHeight = cache.current[cache.current.length - 1]?.bottom || 0;
  const offsetY = cache.current[startIndex]?.top || 0;

  return (
    <div
      onScroll={handleScroll}
      style={{
        height: viewportHeight,
        overflowY: 'auto',
        position: 'relative',
        border: '2px solid #333',
        width: '300px', // 故意限制宽度，产生多行内容
        background: '#f5f5f5',
      }}
    >
      {/* 撑开滚动条的占位层 */}
      <div style={{ height: totalHeight, width: '100%', position: 'absolute', top: 0, left: 0 }} />

      {/* 渲染内容的偏移层 */}
      <div style={{ transform: `translate3d(0, ${offsetY}px, 0)`, width: '100%', position: 'relative' }}>
        {visibleList.map((item, i) => {
          const actualIndex = startIndex + i;
          const key = getKey(item);
          return (
            <div
              key={key}
              data-index={actualIndex}
              ref={(el) => {
                if (el) itemsRef.current.set(key, el);
                else itemsRef.current.delete(key);
              }}
              style={{
                padding: '10px',
                borderBottom: '1px solid #ccc',
                boxSizing: 'border-box',
                background: '#fff',
              }}
            >
              <RenderItem item={item} />
            </div>
          );
        })}
      </div>
    </div>
  );
};

// --- Mock Data 生成 ---
const LOREM = '这是一段测试文字，用来模拟用户评论。有些评论很短，有些评论则会非常非常的长，以至于会在小容器内自动换行，从而产生动态的高度。';
const MOCK_DATA: Comment[] = Array.from({ length: 100 }, (_, i) => ({
  id: `id-${i}`,
  author: `用户 ${i + 1}`,
  content: LOREM.slice(0, Math.floor(Math.random() * LOREM.length) + 10) + (i % 5 === 0 ? LOREM : ''),
}));

// --- 渲染单项的组件 ---
const CommentItem = ({ item }: { item: Comment }) => (
  <div>
    <div style={{ fontWeight: 'bold', color: 'blue', marginBottom: '4px' }}>{item.author}</div>
    <div style={{ fontSize: '14px', lineHeight: '1.5' }}>{item.content}</div>
  </div>
);

// --- 主页面 ---
export default function App() {
  return (
    <div style={{ padding: '20px' }}>
      <h1>动态高度虚拟列表测试</h1>
      <p>容器宽度 300px，共 100 条评论</p>
      <VirtualList list={MOCK_DATA} viewportHeight={200} defaultHeight={60} RenderItem={CommentItem} getKey={(item) => item.id} />
    </div>
  );
}
