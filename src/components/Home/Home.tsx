import styles from '@/components/Home/Home.module.css';
import { Outlet } from 'react-router-dom';
import { useNavigate } from 'react-router-dom';
import '@/assets/icons/icon-font.js';
import { useRef, useEffect /* , useState */ } from 'react';
import { useSelector } from 'react-redux';
import type { RootState } from '../Store/store';
import { Suspense } from 'react';
import Loading from '@/components/Loading/Loading';
const menuItems = [
  {
    label: '爬虫',
    path: '/crawl',
    pic: (
      <svg className="icon" aria-hidden="true">
        <use xlinkHref="#icon-pachong"></use>
      </svg>
    ),
  },
  {
    label: '扫雷',
    path: '/minesweeper',
    pic: (
      <svg className="icon" aria-hidden="true">
        <use xlinkHref="#icon-saolei"></use>
      </svg>
    ),
  },
  {
    label: '扑克牌',
    path: '/pokerhome',
    pic: (
      <svg className="icon" aria-hidden="true">
        <use xlinkHref="#icon-kapai"></use>
      </svg>
    ),
  },
  {
    label: '水排序',
    path: '/watersort',
    pic: (
      <svg className="icon" aria-hidden="true">
        <use xlinkHref="#icon-facaidenglong"></use>
      </svg>
    ),
  },
  {
    label: 'web3D',
    path: '/web3d',
    pic: (
      <svg className="icon" aria-hidden="true">
        <use xlinkHref="#icon-a-3Dhuichang"></use>
      </svg>
    ),
  },
];

const Home = () => {
  const navigate = useNavigate();
  const handleClick = (path: string) => {
    navigate(path);
  };
  const username = useSelector((state: RootState) => state.user.name);

  const cleanSnow = useRef<null | Function>(null);
  const requestRef = useRef<number | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const startSnow = () => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    let w: number, h: number;
    let particles: any[] = [];
    const init = () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;

      particles = [];
      for (let i = 0; i < 100; i++) {
        particles.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: Math.random() * 3 + 1,
          v: Math.random() + 0.5,
          o: Math.random() * 0.5 + 0.3,
        });
      }
    };
    const handleResize = () => {
      init();
    };
    const animate = () => {
      ctx.clearRect(0, 0, w, h);
      particles.forEach((p) => {
        ctx.beginPath();
        ctx.fillStyle = `rgba(255, 255, 255, ${p.o})`;
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
        p.y += p.v;
        p.x += Math.sin((3 * Math.PI * p.y) / h) * 0.5;
        if (p.y > h) p.y = -10;
        if (p.x < -10 || p.x > w + 10) {
          p.x = Math.random() * w;
          p.y = -10;
        }
      });
      requestRef.current = requestAnimationFrame(animate);
    };

    init();
    animate();
    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
      if (requestRef.current) {
        cancelAnimationFrame(requestRef.current);
        requestRef.current = null;
      }
      ctx.clearRect(0, 0, canvas.width, canvas.height); // 清除最后一帧
    };
  };
  // const cursorRef = useRef<HTMLDivElement | null>(null);
  const handleSnow = () => {
    if (requestRef.current) {
      // 如果已经在下雪，执行停止逻辑
      cleanSnow.current?.();
      cleanSnow.current = null;
    } else {
      // 如果没在下雪，执行启动逻辑
      cleanSnow.current = startSnow();
    }
  };
  useEffect(() => {
    // const moveCursor = (e: MouseEvent) => {
    //     if (cursorRef.current) {
    //         // 使用 translate3d 启用 GPU 加速，极其丝滑
    //         // -10 是为了让 20px 宽的圆点中心对齐鼠标尖
    //         cursorRef.current.style.transform = `translate3d(${e.clientX - 5}px, ${e.clientY - 5}px, 0)`;
    //     }
    // };

    // window.addEventListener('mousemove', moveCursor);
    return () => {
      // window.removeEventListener('mousemove', moveCursor);
      if (cleanSnow.current) cleanSnow.current();
    };
  }, []);
  return (
    <>
      <div className={styles.totalContainer}>
        {/* <div
                ref={cursorRef}
                style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    width: '10px',
                    height: '10px',
                    backgroundColor: 'rgba(255,255,255,0.3)', // 必须是白色，才能实现完全反色
                    borderRadius: '50%',
                    backdropFilter: 'invert(1) hue-rotate(180deg)',
                    pointerEvents: 'none',    // 灵魂属性：鼠标点可以穿透圆点点击到下面的按钮
                    zIndex: 9999,             // 确保在最顶层
                    // 核心：反色魔法
                    // transition: 'transform 0.05s linear', // 极小的延迟让移动更有质感
                }}
            /> */}

        <canvas id={styles.snowBg} ref={canvasRef}></canvas>
        <div className={styles.sideBar}>
          {menuItems.map((item) => {
            return (
              <div key={item.path} className={styles.sideItem} onClick={() => handleClick(item.path)}>
                {item.pic} {item.label}
              </div>
            );
          })}
          <button onClick={handleSnow} className={styles.snow}>
            {' '}
            <span style={{ color: 'white' }}>&#10052;</span>下雪了
          </button>

          <div className={styles.login}>
            {username ? (
              <div>
                <div>
                  <svg className="icon" aria-hidden="true">
                    <use xlinkHref="#icon-renwu"></use>
                  </svg>
                  {username}
                </div>
                <button
                  style={{ backgroundColor: 'black' }}
                  onClick={() => {
                    navigate('/login');
                  }}
                >
                  重登陆
                </button>
              </div>
            ) : (
              <div
                onClick={() => {
                  navigate('/login');
                }}
              >
                登录
              </div>
            )}
          </div>
        </div>
        <div className={styles.mainContainer}>
          <Suspense fallback={<Loading />}>
            <Outlet />
          </Suspense>
        </div>
      </div>
    </>
  );
};
export default Home;
