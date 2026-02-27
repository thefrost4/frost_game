import { subscribe } from './subPubStore';
import type { toastItem } from './subPubStore';
import { createPortal } from 'react-dom';
import { useEffect, /* useRef, */ useState } from 'react';
import styles from '@/components/Toast/ShowToast.module.css';

//ai说可以直接在window.body中插入渲染好的toast组件，在组件内部通过
//遍历数组渲染toasts,但这样怎么在toast已有数组的情况下改变它内部的toast数组?
//setState函数能不能在组件外使用？
export const ToastContainer = () => {
  const [toasts, setToasts] = useState<toastItem[]>([]);
  useEffect(() => {
    const unsubscribe = subscribe((newToasts) => setToasts((prev) => [...prev, ...newToasts]));
    return unsubscribe;
  }, []);
  const content = (
    <div className={styles.container} id="toast">
      {toasts.map((item) => (
        <ToastItem
          key={item.id}
          item={item}
          onClose={(id) => {
            setToasts((current) => current.filter((t) => t.id !== id));
          }}
        />
      ))}
    </div>
  );
  return createPortal(content, document.body);
};
const ToastItem = ({ item, onClose }: { item: toastItem; onClose: (id: string) => void }) => {
  const [exitState, setExitState] = useState(false);
  let state = '';
  if (item.state === 'error') state = '️❌';
  else if (item.state === 'success') state = '✅';
  else if (item.state === 'info') state = 'ℹ';
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      setExitState(true);
    }, 2000);
    return () => {
      clearTimeout(timeoutId);
    };
  }, []);
  return (
    <div
      className={`${styles.toastItemWrapper} ${exitState ? styles.toastExit : ''}`}
      onTransitionEnd={() => {
        if (exitState) {
          onClose(item.id);
        }
      }}
    >
      <div className={`${styles.toastItem} ${exitState ? styles.toastExit : ''}`}>{`${state}  ${item.message}`}</div>
      <div style={{ fontWeight: 'lighter' }} className={`${styles.toastItem} ${exitState ? styles.toastExit : ''}`} onClick={() => setExitState(true)}>
        x
      </div>
    </div>
  );
};

// const listener = (a: toastItem[]) => {
//   let state = '';

//   let toast = document.getElementById('toast');
//   if (!toast) {
//     createPortal(<div id="toast" className={styles.container}></div>, document.body);
//     //不确定这里createPortal之后是不是dom马上就变了，不确定能不能找到这个新建的dom元素
//     toast = document.getElementById('toast');
//   }
//   a.forEach((i) => {
//     if (i.state === 'error') state = '️❌';
//     else if (i.state === 'success') state = '✅';
//     else if (i.state === 'info') state = 'ℹ';
//     const ToastItem = () => {
//       const exitRef = useRef(false);
//       useEffect(() => {
//         const timeoutId = setTimeout(() => {
//           exitRef.current = true;
//         }, 2000);
//         return () => {
//           clearTimeout(timeoutId);
//         };
//       }, []);
//       return (
//         <div className={`${styles.toastItemWrapper} ${exitRef ? styles.toastExit : ''}`}>
//           <div className={`${styles.toastItem} ${exitRef ? styles.toastExit : ''}`}>{`${state}  ${i.message}`}</div>
//           <span onClick={() => (exitRef.current = true)}>x</span>
//         </div>
//       );
//     };
//     return createPortal(<ToastItem />, toast!);
//   });
// };
// //其实toast这个功能根本不需要取消订阅这里为了联系发布订阅模式而接受取消订阅的方法
// const unsubscribe = subscribe(listener);
