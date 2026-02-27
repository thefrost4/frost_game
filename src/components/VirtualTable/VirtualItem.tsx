import styles from '@/components/VirualTable/VirtualItem.module.css';
export type virtualItem = {
  id: string;
  color: string;
  clarity: string;
  cut: string;
  price: number;
  shape: string;
  specification: string;
};
//grid-column的用法，他是grid-column-start,grid-column-end的缩写，1/3表示从1开始到3结束
//1/span 3表示从一开始往后占三份
//span 2 /5 从第五个列线开始，向前占两份，即第三个第四个格子
//span 3 默认起始位置是auto,占据3个格子
const VirtualItem = ({ item }: { item: virtualItem }) => {
  return (
    <>
      <div className={styles.container}>
        <div className={styles.flexItem}>{item.id}</div>
        <div className={styles.flexItem}>{item.specification}</div>
        <div className={styles.flexItem} style={{ gridColumn: 'span 2' }}>
          {item.price}
        </div>
        <div className={styles.flexItem}>{item.clarity}</div>
        <div className={styles.flexItem}>{item.color}</div>
        <div className={styles.flexItem}>{item.cut}</div>
        <div className={styles.flexItem}>{item.shape}</div>
      </div>
    </>
  );
};
export default VirtualItem;
