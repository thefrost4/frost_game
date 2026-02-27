import styles from '@/components/Web3D/Web3D.module.css';
import { GLTFLoader } from 'three/examples/jsm/Addons.js';
import * as Three from 'three';
import { OrbitControls } from 'three/examples/jsm/Addons.js';
import { useRef, useEffect } from 'react';
import { DRACOLoader } from 'three/examples/jsm/Addons.js';
import MouseAnimation from '@/components/Web3D/MouseAnimation';
const Web3D = () => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    const h = containerRef.current.clientHeight;
    const w = containerRef.current.clientWidth;
    const light = new Three.HemisphereLight(0xffffff, 0x444444, 1);
    const scene = new Three.Scene();
    const camera = new Three.PerspectiveCamera(75, w / h, 0.1, 1000);
    const renderer = new Three.WebGLRenderer({ antialias: true });
    const controls = new OrbitControls(camera, renderer.domElement);
    renderer.setSize(w, h);
    containerRef.current.appendChild(renderer.domElement);
    // const geometry = new Three.BoxGeometry(1, 1, 1)
    // const material = new Three.MeshBasicMaterial({ color: 0x00ff00 })
    // const cube = new Three.Mesh(geometry, material)
    // scene.add(cube)
    scene.add(light);
    const directionalLight = new Three.DirectionalLight(0xffffff, 0.5);
    scene.add(directionalLight);
    const dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath('/draco/');
    dracoLoader.setDecoderConfig({ type: 'wasm' });
    const loader = new GLTFLoader();
    loader.setDRACOLoader(dracoLoader);
    loader.load(
      '/xingtian-v1.glb',
      function (gltf) {
        scene.add(gltf.scene);
        dracoLoader.dispose();
      },
      undefined,
      function (error) {
        console.error(error);
      },
    );
    camera.position.z = 5;
    controls.update();
    scene.background = new Three.Color(0xeeeeee);
    function animate() {
      controls.update();
      renderer.render(scene, camera);
    }
    renderer.setAnimationLoop(animate);

    // const worker = new Worker(new URL('./webWorker.ts', import.meta.url));
    // worker.onmessage = (event: any) => {
    //   console.log('从worker收到结果', event.data);
    // };

    // const largeArray = Array.from({ length: 10000 }, () => Math.floor(Math.random() * 100));

    // console.log('发送给 Worker 的数据:', largeArray);
    // worker.postMessage({ task: 'heavyComputation', data: largeArray });

    return () => {
      renderer.setAnimationLoop(null);
      // worker.terminate();
      if (containerRef.current) {
        containerRef.current.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, []);

  return (
    <>
      <MouseAnimation />
      <div className={styles.web3d_container}>
        <div style={{ marginBottom: '10px' }}>web3D</div>
        <div className={styles.renderArea} ref={containerRef}></div>
      </div>
    </>
  );
};
export default Web3D;
