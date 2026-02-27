import { useEffect, useRef } from 'react';
import styles from './Victory.module.css'; // 引入上面的样式

interface VictoryProps {
    regame: () => void; // 重新开始的函数
    show: boolean;      // 控制是否显示的布尔值
}

const Victory = ({ regame, show }: VictoryProps) => {
    // 创建一个引用来控制 audio 元素
    const audioRef = useRef<HTMLAudioElement>(null);

    // 监听 show 的变化
    useEffect(() => {
        if (show && audioRef.current) {
            // 将进度重置为 0
            audioRef.current.currentTime = 0;
            // 尝试播放
            audioRef.current.play().catch((err) => {
                console.log("音频播放失败 (可能是因为浏览器策略):", err);
            });
        }
    }, [show]); // 依赖项是 show，只有当 show 变了才会执行

    // 如果 show 为 false，什么都不渲染
    if (!show) return null;

    return (
        <div className={styles.overlay}>
            {/* 隐藏的 audio 标签 */}
            {/* 你可以把 src 换成你本地文件，比如 "/victory.mp3" (放在 public 目录下) */}
            <audio
                ref={audioRef}
                src="https://www.soundjay.com/misc/sounds/magic-chime-01.mp3"
                preload="auto"
            />

            <div className={styles.card}>
                <div className={styles.title}>🎉 恭喜胜利! 🎉</div>
                <div className={styles.message}>你成功完成了所有排序！</div>
                <button className={styles.button} onClick={regame}>
                    再玩一次
                </button>
            </div>
        </div>
    );
};

export default Victory;