import { useEffect, useRef } from 'react';
const MouseAnimation = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = document.createElement('canvas');
    canvasRef.current = canvas;
    canvas.style.position = 'fixed';
    canvas.style.top = '0';
    canvas.style.left = '0';
    canvas.style.width = '100vw';
    canvas.style.height = '100vh';
    canvas.style.zIndex = '999';
    canvas.style.pointerEvents = 'none';
    canvas.style.backgroundColor = 'transparent';
    document.body.appendChild(canvas);
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      console.log('生成mouseAnimation canvas失败');
      return;
    }
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    let width = window.innerWidth;
    let height = window.innerHeight;
    const dots: {
      x: number;
      y: number;
      vx: number;
      vy: number;
      s: number;
      c: string;
    }[] = [];
    // const maxAge = 20;
    const handleMouseMove = (e: MouseEvent) => {
      for (let i = 0; i < 5; i++) {
        dots.push({ x: e.clientX, y: e.clientY, vx: Math.random() * 2 - 1, vy: Math.random() * 2 - 1, s: Math.random() * 5, c: `hsl(${Math.random() * 360},100%,50%)` });
      }
    };
    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      width = canvas.width;
      height = canvas.height;
    };
    let animationFrameId: number;
    const render = () => {
      ctx.clearRect(0, 0, width, height);
      dots.forEach((d, i) => {
        d.x += d.vx;
        d.y += d.vy;
        d.s *= 0.9;
        // const opacity = d.s / 5;
        ctx.fillStyle = d.c;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.s, 0, 7);
        ctx.fill();
        if (d.s < 0.1) dots.splice(i, 1);
      });
      animationFrameId = requestAnimationFrame(render);
    };
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('resize', handleResize);
    render();
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
      if (document.body.contains(canvas)) {
        document.body.removeChild(canvas);
      }
    };
  }, []);
  return null;
};
export default MouseAnimation;
