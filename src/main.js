import './style.css';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

// ==========================================
// 1. SETUP UI ELEMENTS
// ==========================================
const endingScreen = document.getElementById('ending-screen');
const imgEl = document.getElementById('ending-img');
const titleEl = document.getElementById('ending-title');
const subtitleEl = document.getElementById('ending-subtitle');
let typewriterTimeout;
let isGameOver = false;

// ==========================================
// 2. SETUP THREE.JS SCENE
// ==========================================
const scene = new THREE.Scene();
scene.background = new THREE.Color('#336699'); // Giữ nền màu xanh nước biển đẹp mắt

const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(0, 5, 12);
camera.lookAt(0, 0, 0);

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(window.devicePixelRatio);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
// Use the #app div for the canvas
const container = document.getElementById('app');
container.appendChild(renderer.domElement);

// Setup lights
const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
scene.add(ambientLight);

const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
directionalLight.position.set(10, 20, 10);
directionalLight.castShadow = true;
scene.add(directionalLight);

// ==========================================
// 3. LOAD MODELS & COLLISION BOXES
// ==========================================
const loader = new GLTFLoader();

let player;
let sashimiModel;
let cakeModel;

// Bounding boxes để va chạm chính xác
const playerBox = new THREE.Box3();
const sashimiBox = new THREE.Box3();
const cakeBox = new THREE.Box3();

// Load Player (fish.glb) - QUAN TRỌNG: Ném file này vào public/
loader.load('/fish.glb', (gltf) => {
    player = gltf.scene;
    player.position.set(0, 0, 0); // Bắt đầu ở giữa
    scene.add(player);
});

// Load Sashimi (đặt sang trái)
loader.load('/Sashimi ending.glb', (gltf) => {
    sashimiModel = gltf.scene;
    sashimiModel.position.set(-5, 0, 0);
    scene.add(sashimiModel);
});

// Load Cake (đặt sang phải)
loader.load('/cake.glb', (gltf) => {
    cakeModel = gltf.scene;
    cakeModel.position.set(5, 0, 0);
    scene.add(cakeModel);
});

// ==========================================
// 4. PLAYER MOVEMENT (Cơ bản WASD)
// ==========================================
const keys = { w: false, a: false, s: false, d: false };
window.addEventListener('keydown', (e) => keys[e.key.toLowerCase()] = true);
window.addEventListener('keyup', (e) => keys[e.key.toLowerCase()] = false);

const playerSpeed = 0.15;
function updatePlayer() {
    if (!player || isGameOver) return;
    if (keys.w) player.position.z -= playerSpeed;
    if (keys.s) player.position.z += playerSpeed;
    if (keys.a) player.position.x -= playerSpeed;
    if (keys.d) player.position.x += playerSpeed;
}

// ==========================================
// 5. LOGIC ENDING (UI & Hiệu ứng chữ)
// ==========================================
function triggerEnding(endingType) {
    if (isGameOver) return; 
    isGameOver = true; // Khóa game loop

    // Hiện màn hình nền đen bằng CSS class
    endingScreen.classList.add('active');

    let titleText = "";
    let subtitleText = "";

    if (endingType === 'sashimi') {
        imgEl.src = '/Sashimi.png';
        titleText = "SASHIMI ENDING";
        subtitleText = "Có những con cá sẽ phải chả cá";
    } else if (endingType === 'cake') {
        imgEl.src = '/Happy.png';
        titleText = "Happy Ending";
        subtitleText = "Sinh nhật vui vẻ!!";
    }

    titleEl.innerText = titleText;
    subtitleEl.innerText = "";
    
    // Clear timeout cũ và chạy typewriter effect sau một chút delay
    if (typewriterTimeout) clearTimeout(typewriterTimeout);
    setTimeout(() => {
        typeWriterEffect(subtitleText, 0);
    }, 1200); // Đợi 1.2s cho màn hình đen fade in xong mới gõ chữ
}

function typeWriterEffect(text, index) {
    if (index < text.length) {
        subtitleEl.innerHTML += text.charAt(index);
        index++;
        typewriterTimeout = setTimeout(() => typeWriterEffect(text, index), 70); // Tốc độ gõ 70ms
    }
}

// ==========================================
// 6. GAME LOOP
// ==========================================
function animate() {
    requestAnimationFrame(animate);

    // Update di chuyển
    updatePlayer();

    // Check va chạm Box3 nếu tất cả model đã load xong và game chưa over
    if (player && sashimiModel && cakeModel && !isGameOver) {
        // Update player's bounding box
        playerBox.setFromObject(player);

        // Update Sashimi's bounding box và check va chạm
        sashimiBox.setFromObject(sashimiModel);
        if (playerBox.intersectsBox(sashimiBox)) {
            triggerEnding('sashimi');
        }

        // Update Cake's bounding box và check va chạm
        cakeBox.setFromObject(cakeModel);
        if (playerBox.intersectsBox(cakeBox)) {
            triggerEnding('cake');
        }
    }

    renderer.render(scene, camera);
}

// Xử lý khi resize cửa sổ
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

// Chạy game
animate();