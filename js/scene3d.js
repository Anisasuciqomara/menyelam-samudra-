import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";

const container = document.getElementById("scene3dContainer");
if (!container) {
  console.error("Elemen #scene3dContainer tidak ditemukan!");
} else {
  const width = container.clientWidth || 800;
  const height = container.clientHeight || 500;

  // 1. Scene & Camera
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x041c32);

  const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
  camera.position.set(0, 2, 10);

  // 2. Renderer (masuk ke dalam #scene3dContainer)
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  container.innerHTML = "";
  container.appendChild(renderer.domElement);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.05;

  // 3. Pencahayaan Bawah Laut
  const ambientLight = new THREE.AmbientLight(0xd0e8ff, 1.8);
  scene.add(ambientLight);

  const dirLight = new THREE.DirectionalLight(0xffffff, 2.2);
  dirLight.position.set(5, 10, 7);
  scene.add(dirLight);

  const backLight = new THREE.DirectionalLight(0x38bdf8, 1.2);
  backLight.position.set(-5, -3, -5);
  scene.add(backLight);

  // 4. Load Model Kerangka Paus Biru (Meshopt)
  const loader = new GLTFLoader();
  loader.setMeshoptDecoder(MeshoptDecoder);

  let defaultCamPos = { x: 0, y: 2, z: 10 };

  loader.load(
    "./assets/models/blue_whale_skeleton.glb",
    (gltf) => {
      const whale = gltf.scene;

      // Auto-center & auto-scale agar ukuran model langsung pas di layar
      const box = new THREE.Box3().setFromObject(whale);
      const center = box.getCenter(new THREE.Vector3());
      const size = box.getSize(new THREE.Vector3());
      const maxDim = Math.max(size.x, size.y, size.z);
      const scale = 7 / maxDim;

      whale.scale.setScalar(scale);
      whale.position.sub(center.multiplyScalar(scale));

      scene.add(whale);
      console.log("Kerangka paus biru berhasil dimuat!");
    },
    (xhr) => {
      if (xhr.total > 0) {
        const percent = ((xhr.loaded / xhr.total) * 100).toFixed(0);
        console.log(`Loading paus biru: ${percent}%`);
      }
    },
    (error) => {
      console.error("Gagal memuat model:", error);
    },
  );

  // 5. Interaksi Tombol Titik Anatomi di index.html
  const hotspotData = {
    blowhole: {
      title: "Blowhole (Lubang Napas)",
      desc: "Dua lubang napas di atas kepala paus biru yang memungkinkannya menghirup udara dengan cepat di permukaan laut dan menyemburkan uap air hingga 9 meter.",
      pos: [1.5, 2.2, 5.5],
    },
    baleen: {
      title: "Pelat Balin",
      desc: "Terbuat dari keratin seperti kuku manusia, pelat balin menggantung di rahang atas untuk menyaring krill dari ribuan liter air laut.",
      pos: [2.8, 0.2, 5.0],
    },
    pectoral: {
      title: "Sirip Dada",
      desc: "Sirip dada panjang yang berfungsi untuk mengendalikan arah, keseimbangan, dan manuver saat berenang di samudra.",
      pos: [0.5, -1.5, 6.5],
    },
    fluke: {
      title: "Fluke (Ekor)",
      desc: "Otot ekor raksasa yang bergerak naik-turun untuk mendorong tubuh paus biru yang sangat besar melintasi lautan.",
      pos: [-3.5, 0.5, 6.0],
    },
  };

  const hotspotBtns = document.querySelectorAll(".hotspot-btn[data-part]");
  const hotspotInfo = document.getElementById("hotspotInfo");
  const resetBtn = document.getElementById("resetCameraBtn");

  hotspotBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const part = btn.dataset.part;
      const info = hotspotData[part];
      if (!info) return;

      hotspotBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");

      if (hotspotInfo) {
        hotspotInfo.innerHTML = `<h4>${info.title}</h4><p>${info.desc}</p>`;
      }

      camera.position.set(...info.pos);
      controls.target.set(0, 0, 0);
      controls.update();
    });
  });

  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      camera.position.set(defaultCamPos.x, defaultCamPos.y, defaultCamPos.z);
      controls.target.set(0, 0, 0);
      controls.update();
    });
  }

  // Responsif saat ukuran layar berubah
  window.addEventListener("resize", () => {
    const w = container.clientWidth || 800;
    const h = container.clientHeight || 500;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  });

  // 6. Loop Animasi
  function animate() {
    requestAnimationFrame(animate);
    controls.update();
    renderer.render(scene, camera);
  }
  animate();
}
