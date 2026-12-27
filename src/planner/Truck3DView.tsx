import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import type { PlacedItem, Truck } from "../types/packing.types";

interface Truck3DViewProps {
  truck: Truck;
  items: PlacedItem[];
  colorByItemId: ReadonlyMap<string, string>;
}

function Truck3DView({ truck, items, colorByItemId }: Truck3DViewProps) {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    mount.querySelector(".truck-3d-error")?.remove();

    let renderer: THREE.WebGLRenderer | null = null;
    let controls: OrbitControls | null = null;
    let resizeObserver: ResizeObserver | null = null;
    let scene: THREE.Scene | null = null;

    try {
      scene = new THREE.Scene();
      const activeScene = scene;
      activeScene.background = new THREE.Color("#f7f9fc");

      const maxDimension = Math.max(truck.length, truck.width, truck.height);
      const scale = 10 / maxDimension;
      const length = truck.length * scale;
      const width = truck.width * scale;
      const height = truck.height * scale;

      const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 1000);
      camera.position.set(length * 0.9 + 2, height * 1.1 + 2, width * 1.2 + 3);

      renderer = new THREE.WebGLRenderer({ antialias: true });
      const activeRenderer = renderer;
      activeRenderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      activeRenderer.setSize(mount.clientWidth || 640, mount.clientHeight || 360);
      activeRenderer.domElement.setAttribute("aria-label", "Interactive 3D truck load view");
      activeRenderer.domElement.setAttribute("role", "img");
      activeRenderer.domElement.tabIndex = 0;
      mount.appendChild(activeRenderer.domElement);

      activeScene.add(new THREE.AmbientLight("#ffffff", 2));
      const keyLight = new THREE.DirectionalLight("#ffffff", 2.5);
      keyLight.position.set(length, height * 2, width * 1.5);
      activeScene.add(keyLight);

      const floor = new THREE.Mesh(
        new THREE.PlaneGeometry(length, width),
        new THREE.MeshStandardMaterial({ color: "#dce5ef", roughness: 0.9 })
      );
      floor.rotation.x = -Math.PI / 2;
      floor.position.y = 0.005;
      activeScene.add(floor);

      const truckBounds = new THREE.LineSegments(
        new THREE.EdgesGeometry(new THREE.BoxGeometry(length, height, width)),
        new THREE.LineBasicMaterial({ color: "#334155" })
      );
      truckBounds.position.y = height / 2;
      activeScene.add(truckBounds);

      for (const item of items) {
        const itemLength = item.length * scale;
        const itemWidth = item.width * scale;
        const itemHeight = item.height * scale;
        const mesh = new THREE.Mesh(
          new THREE.BoxGeometry(itemLength, itemHeight, itemWidth),
          new THREE.MeshStandardMaterial({
            color: colorByItemId.get(item.itemId) ?? "#94a3b8",
            roughness: 0.72,
          })
        );
        mesh.position.set(
          (item.position.x + item.length / 2 - truck.length / 2) * scale,
          (item.position.z + item.height / 2) * scale,
          (item.position.y + item.width / 2 - truck.width / 2) * scale
        );
        mesh.userData.label = `${item.name} - ${item.instanceId}`;
        activeScene.add(mesh);
      }

      controls = new OrbitControls(camera, activeRenderer.domElement);
      const activeControls = controls;
      activeControls.enableDamping = true;
      activeControls.target.set(0, height / 2, 0);
      activeControls.minDistance = maxDimension * scale * 0.3;
      activeControls.maxDistance = maxDimension * scale * 4;
      activeControls.update();

      const resize = () => {
        const bounds = mount.getBoundingClientRect();
        const viewWidth = bounds.width || 640;
        const viewHeight = bounds.height || 360;
        camera.aspect = viewWidth / viewHeight;
        camera.updateProjectionMatrix();
        activeRenderer.setSize(viewWidth, viewHeight);
      };

      resizeObserver = new ResizeObserver(resize);
      resizeObserver.observe(mount);
      activeRenderer.setAnimationLoop(() => {
        activeControls.update();
        activeRenderer.render(activeScene, camera);
      });
    } catch (error) {
      controls?.dispose();
      renderer?.dispose();
      renderer?.domElement.remove();
      const errorElement = document.createElement("p");
      errorElement.className = "truck-3d-error";
      errorElement.setAttribute("role", "alert");
      errorElement.textContent =
        error instanceof Error
          ? `3D view could not be initialized: ${error.message}`
          : "3D view could not be initialized.";
      mount.appendChild(errorElement);
      return;
    }

    return () => {
      resizeObserver?.disconnect();
      controls?.dispose();
      renderer?.setAnimationLoop(null);
      scene?.traverse((object) => {
        if (object instanceof THREE.Mesh || object instanceof THREE.LineSegments) {
          object.geometry.dispose();
          const materials = Array.isArray(object.material)
            ? object.material
            : [object.material];
          materials.forEach((material) => material.dispose());
        }
      });
      renderer?.dispose();
      renderer?.domElement.remove();
    };
  }, [truck, items, colorByItemId]);

  return <div ref={mountRef} className="truck-3d-canvas" />;
}

export default Truck3DView;
