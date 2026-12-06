import * as THREE from 'https://esm.sh/three@0.160.0';
import { OrbitControls } from 'https://esm.sh/three@0.160.0/examples/jsm/controls/OrbitControls.js';

const host = document.getElementById('officeScene');
const canvas = document.getElementById('office3d');

if (host && canvas) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#111a2d');
  scene.fog = new THREE.Fog('#111a2d', 28, 62);

  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
  camera.position.set(22, 19, 25);

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false
  });

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.target.set(0, 5, 0);
  controls.minDistance = 12;
  controls.maxDistance = 48;
  controls.maxPolarAngle = Math.PI * 0.48;

  scene.add(new THREE.HemisphereLight(0xb8d5ff, 0x263047, 2.1));

  const key = new THREE.DirectionalLight(0xffffff, 2.5);
  key.position.set(-10, 22, 15);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  scene.add(key);

  const fill = new THREE.PointLight(0x8b70ff, 34, 32);
  fill.position.set(9, 12, -8);
  scene.add(fill);

  const mat = (color, roughness = 0.72, metalness = 0.05) =>
    new THREE.MeshStandardMaterial({ color, roughness, metalness });

  const floorMats = ['#263c5b', '#21434d', '#4a3b2c', '#42365e'].map(c => mat(c));
  const trim = mat('#7b8fbb', 0.38, 0.3);
  const glass = new THREE.MeshStandardMaterial({
    color: '#66c8ec',
    transparent: true,
    opacity: 0.16,
    roughness: 0.15,
    metalness: 0.25
  });
  const deskMat = mat('#b18459');
  const screenMat = mat('#172b43');
  const chairMat = mat('#526e93');

  const building = new THREE.Group();
  scene.add(building);

  const agentGroups = [];

  const departments = [
    { floor: 1, members: ['Dimas', 'Raka', 'Nina', 'Arif'], color: '#8b76f3', room: 'OPERATIONS' },
    { floor: 1, members: ['Andi', 'Siti', 'Mila', 'Reno'], color: '#55b9d4', room: 'HR & PEOPLE' },
    { floor: 2, members: ['Budi', 'Dewi', 'Tania', 'Fikri'], color: '#d18b59', room: 'FINANCE' },
    { floor: 3, members: ['Rizky', 'Nadia', 'Alya', 'Bagas'], color: '#58bd91', room: 'MARKETING' },
    { floor: 3, members: ['Maya', 'Fajar', 'Ilham', 'Kevin'], color: '#5c9fe0', room: 'TECHNOLOGY' },
    { floor: 3, members: ['Clara', 'Putri', 'Dito'], color: '#d17eb1', room: 'CREATIVE STUDIO' },
    { floor: 2, members: ['Farhan', 'Lala', 'Yoga'], color: '#d6a34f', room: 'SALES' },
    { floor: 2, members: ['Tegar', 'Intan', 'Rafi'], color: '#6dbb9b', room: 'R&D' },
    { floor: 4, members: ['Ferli', 'Dimas', 'Clara', 'Surya'], color: '#a28aff', room: 'EXECUTIVE' }
  ];

  const unique = [];

  departments.forEach(d => {
    d.members.forEach((name, i) => {
      if (!unique.some(a => a.name === name)) {
        unique.push({
          name,
          floor: d.floor,
          color: d.color,
          room: d.room,
          index: i
        });
      }
    });
  });

  function cube(parent, w, h, d, material, x, y, z) {
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(w, h, d),
      material
    );
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  function labelSprite(text) {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 96;

    const g = c.getContext('2d');
    g.fillStyle = 'rgba(9,16,31,.86)';
    g.beginPath();
    g.roundRect(4, 4, 504, 88, 18);
    g.fill();

    g.strokeStyle = '#8294c2';
    g.lineWidth = 3;
    g.stroke();

    g.fillStyle = '#f2f5ff';
    g.font = 'bold 34px Arial';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(text, 256, 49);

    const texture = new THREE.CanvasTexture(c);
    const sprite = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: texture,
        transparent: true
      })
    );

    sprite.scale.set(3.5, 0.66, 1);
    return sprite;
  }

  for (let f = 1; f <= 4; f++) {
    const y = (f - 1) * 3.65;
    const level = new THREE.Group();
    building.add(level);

    cube(level, 17, 0.28, 12, floorMats[f - 1], 0, y, 0);
    cube(level, 17, 0.12, 0.18, trim, 0, y + 0.2, -5.9);
    cube(level, 0.18, 0.12, 12, trim, -8.4, y + 0.2, 0);
    cube(level, 0.18, 0.12, 12, trim, 8.4, y + 0.2, 0);

    cube(level, 17, 1.25, 0.1, glass, 0, y + 0.83, -5.95);
    cube(level, 0.1, 1.25, 12, glass, -8.45, y + 0.83, 0);
    cube(level, 0.1, 1.25, 12, glass, 8.45, y + 0.83, 0);

    for (let x = -7; x <= 7; x += 3.5) {
      cube(level, 0.045, 1.25, 0.06, trim, x, y + 0.83, -5.88);
    }

    const depts = departments.filter(d => d.floor === f);

    depts.forEach((d, di) => {
      const z = -3.5 + (di % 2) * 6.3;
      const x = depts.length === 1
        ? 0
        : (di - (depts.length - 1) / 2) * 5.2;

      const sign = labelSprite(d.room);
      sign.position.set(x, y + 1.7, z - 1.6);
      level.add(sign);

      for (let n = 0; n < d.members.length; n++) {
        const deskX = x + (n % 3 - 1) * 1.45;
        const deskZ = z + Math.floor(n / 3) * 1.45;

        cube(level, 1.05, 0.12, 0.62, deskMat, deskX, y + 0.85, deskZ);
        cube(level, 0.09, 0.8, 0.09, chairMat, deskX - 0.42, y + 0.42, deskZ);
        cube(level, 0.09, 0.8, 0.09, chairMat, deskX + 0.42, y + 0.42, deskZ);
        cube(level, 0.55, 0.38, 0.07, screenMat, deskX, y + 1.12, deskZ - 0.2);

        const agent = unique.find(a => a.name === d.members[n]);

        if (agent) {
          const group = new THREE.Group();
          group.position.set(deskX, y + 0.28, deskZ + 0.55);

          const bodyMat = mat(d.color, 0.6);
          const skin = mat('#d9a987');
          const hair = mat('#292638');

          const body = new THREE.Mesh(
            new THREE.CapsuleGeometry(0.22, 0.45, 4, 8),
            bodyMat
          );
          body.position.y = 0.53;
          body.castShadow = true;
          group.add(body);

          const head = new THREE.Mesh(
            new THREE.SphereGeometry(0.19, 12, 10),
            skin
          );
          head.position.y = 0.98;
          head.castShadow = true;
          group.add(head);

          const cap = new THREE.Mesh(
            new THREE.SphereGeometry(0.195, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.52),
            hair
          );
          cap.position.y = 1.04;
          group.add(cap);

          const glow = new THREE.Mesh(
            new THREE.SphereGeometry(0.045, 8, 8),
            mat('#55dfa4', 0.25)
          );
          glow.position.set(0.19, 1.08, 0);
          group.add(glow);

          const tag = labelSprite(agent.name);
          tag.position.y = 1.42;
          tag.scale.set(1.5, 0.29, 1);
          group.add(tag);

          level.add(group);

          agentGroups.push({
            group,
            baseY: y + 0.28,
            floor: d.floor,
            phase: Math.random() * 6.28
          });
        }
      }
    });

    cube(level, 1.35, 2.9, 1.35, mat('#344768'), -7.1, y + 1.55, 4.6);
    cube(level, 1.05, 2.65, 0.08, glass, -7.1, y + 1.5, 3.9);

    const floorTag = labelSprite(`FLOOR 0${f}`);
    floorTag.position.set(0, y + 2.1, 6.2);
    floorTag.scale.set(2.2, 0.42, 1);
    level.add(floorTag);
  }

  cube(building, 18, 0.35, 13, mat('#111a2b'), 0, -0.35, 0);

  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(200, 200),
    mat('#0c1422')
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.56;
  ground.receiveShadow = true;
  scene.add(ground);

  function resize() {
    const r = host.getBoundingClientRect();
    if (!r.width || !r.height) return;

    renderer.setSize(r.width, r.height, false);
    camera.aspect = r.width / r.height;
    camera.updateProjectionMatrix();
  }

  if ('ResizeObserver' in window) {
    new ResizeObserver(resize).observe(host);
  } else {
    window.addEventListener('resize', resize);
  }

  resize();

  let activeFloor = 'all';

  window.ferliOffice3D = {
    setFloor(f) {
      activeFloor = String(f);

      agentGroups.forEach(obj => {
        obj.group.visible =
          activeFloor === 'all' ||
          String(obj.floor) === activeFloor;
      });
    }
  };

  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);

    const t = clock.getElapsedTime();

    agentGroups.forEach(a => {
      a.group.position.y =
        a.baseY + Math.sin(t * 1.8 + a.phase) * 0.035;

      a.group.rotation.y =
        Math.sin(t * 0.7 + a.phase) * 0.08;
    });

    controls.update();
    renderer.render(scene, camera);
  }

  animate();
}
