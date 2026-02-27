import styles from './Loading.module.css';
//六个圆，半径越来越大，旋转
const Loading = () => {
  const dots = Array.from({ length: 8 });
  return (
    <div className={styles.loading_wrapper}>
      <div className={styles.comet_spinner}>
        {dots.map((_, index) => {
          // 核心计算逻辑：
          // index: 0(最小尾巴) -> 7(最大头部)
          // 大小: 从 4px 逐渐递增到 18px
          // 透明度: 从 0.3 逐渐加深到 1.0
          return (
            <div
              key={index}
              className={styles.comet_dot}
              style={
                {
                  '--dot-index': index,
                  '--dot-size': `${4 + index * 2}px`,
                  '--dot-opacity': 0.3 + index * 0.1,
                } as React.CSSProperties
              }
            />
          );
        })}
      </div>
    </div>
  );
};
export default Loading;
