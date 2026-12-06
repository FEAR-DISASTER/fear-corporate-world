
import * as THREE from 'https://esm.sh/three@0.160.0';
import { OrbitControls } from 'https://esm.sh/three@0.160.0/examples/jsm/controls/OrbitControls.js';

// =====================================================
// FERLI AI OFFICE 3D - FULL VERSION
// =====================================================

const host = document.getElementById('officeScene');
const canvas = document.getElementById('office3d');

if (host && canvas) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#111a2d');
  scene.fog = new THREE.Fog('#111a2d', 38, 85);

  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 150);
  camera.position.set(23, 20, 27);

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
  controls.dampingFactor = 0.07;
  controls.target.set(0, 5, 0);
  controls.minDistance = 8;
  controls.maxDistance = 60;
  controls.minPolarAngle = 0.05;
  controls.maxPolarAngle = Math.PI * 0.92;
  controls.enablePan = true;
  controls.screenSpacePanning = true;
  controls.rotateSpeed = 0.8;
  controls.panSpeed = 0.8;

  // LIGHTING
  scene.add(new THREE.HemisphereLight(0xc5ddff, 0x263047, 2.1));

  const sunlight = new THREE.DirectionalLight(0xffffff, 2.3);
  sunlight.position.set(-12, 25, 18);
  sunlight.castShadow = true;
  sunlight.shadow.mapSize.set(2048, 2048);
  scene.add(sunlight);

  const purpleLight = new THREE.PointLight(0x8b70ff, 28, 38);
  purpleLight.position.set(9, 13, -8);
  scene.add(purpleLight);

  const blueLight = new THREE.PointLight(0x39bde8, 15, 30);
  blueLight.position.set(-9, 9, 5);
  scene.add(blueLight);

  // MATERIALS
  const material = (color, roughness = 0.72, metalness = 0.04) =>
    new THREE.MeshStandardMaterial({ color, roughness, metalness });

  const mats = {
    floor: ['#263c5b', '#21434d', '#4a3b2c', '#42365e'].map(c => material(c)),
    wall: material('#c6d0df'),
    wallDark: material('#34445e'),
    trim: material('#8198bd', 0.4, 0.25),
    glass: new THREE.MeshStandardMaterial({
      color: '#69c9ee',
      transparent: true,
      opacity: 0.2,
      roughness: 0.18,
      metalness: 0.18
    }),
    wood: material('#b18459'),
    desk: material('#8b6549'),
    screen: material('#14263d', 0.3, 0.2),
    chair: material('#526e93'),
    skin: material('#d9a987'),
    hair: material('#292638'),
    white: material('#e8edf7'),
    black: material('#182234'),
    coffee: material('#6b4936'),
    sofa: material('#526b8d')
  };

  const building = new THREE.Group();
  scene.add(building);

  const agents = [];
  const departments = [
    { floor: 1, name: 'OPERATIONS', members: ['Dimas', 'Raka', 'Nina', 'Arif'], color: '#8b76f3' },
    { floor: 1, name: 'HR & PEOPLE', members: ['Andi', 'Siti', 'Mila', 'Reno'], color: '#55b9d4' },
    { floor: 2, name: 'FINANCE', members: ['Budi', 'Dewi', 'Tania', 'Fikri'], color: '#d18b59' },
    { floor: 2, name: 'SALES', members: ['Farhan', 'Lala', 'Yoga'], color: '#d6a34f' },
    { floor: 2, name: 'R&D', members: ['Tegar', 'Intan', 'Rafi'], color: '#6dbb9b' },
    { floor: 3, name: 'MARKETING', members: ['Rizky', 'Nadia', 'Alya', 'Bagas'], color: '#58bd91' },
    { floor: 3, name: 'TECHNOLOGY', members: ['Maya', 'Fajar', 'Ilham', 'Kevin'], color: '#5c9fe0' },
    { floor: 3, name: 'CREATIVE STUDIO', members: ['Clara', 'Putri', 'Dito'], color: '#d17eb1' },
    { floor: 4, name: 'EXECUTIVE', members: ['Ferli', 'Dimas', 'Clara', 'Surya'], color: '#a28aff' }
  ];

  // HELPERS
  function box(parent, w, h, d, mat, x, y, z, cast = true) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = cast;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  function sphere(parent, radius, mat, x, y, z, sx = 1, sy = 1, sz = 1) {
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(radius, 12, 10),
      mat
    );
    mesh.position.set(x, y, z);
    mesh.scale.set(sx, sy, sz);
    mesh.castShadow = true;
    parent.add(mesh);
    return mesh;
  }

  function label(text, width = 2.8) {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 112;
    const ctx = c.getContext('2d');

    ctx.fillStyle = 'rgba(9,16,31,.9)';
    ctx.beginPath();
    ctx.roundRect(5, 5, 502, 102, 20);
    ctx.fill();

    ctx.strokeStyle = '#8198bd';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = '#f4f6ff';
    ctx.font = 'bold 34px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 256, 56);

    const texture = new THREE.CanvasTexture(c);
    const sprite = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: texture, transparent: true })
    );
    sprite.scale.set(width, width * 0.22, 1);
    return sprite;
  }

  // WALLS, WINDOWS AND DOORS
  function makeRoom(level, x1, x2, y, roomName, color) {
    const width = x2 - x1;
    const center = (x1 + x2) / 2;
    const back = -5.35;
    const front = 2.0;
    const wallHeight = 1.9;
    const wallY = y + wallHeight / 2 + 0.2;
    const wallMaterial = mats.wall;

    // Back wall with upper glass window
    box(level, width, wallHeight, 0.22, wallMaterial, center, wallY, back);
    box(level, width * 0.72, 0.72, 0.08, mats.glass, center, y + 1.65, back + 0.16);

    // Side walls
    box(level, 0.18, wallHeight, front - back, mats.wallDark, x1, wallY, (front + back) / 2);
    box(level, 0.18, wallHeight, front - back, mats.wallDark, x2, wallY, (front + back) / 2);

    // Front wall split into two sections, leaving a doorway
    const doorWidth = Math.min(1.5, width * 0.28);
    const sideWidth = (width - doorWidth) / 2;

    box(level, sideWidth, wallHeight, 0.18, wallMaterial,
      x1 + sideWidth / 2, wallY, front);

    box(level, sideWidth, wallHeight, 0.18, wallMaterial,
      x2 - sideWidth / 2, wallY, front);

    // Door frame
    const doorX = center;
    box(level, 0.12, wallHeight, 0.16, mats.trim,
      doorX - doorWidth / 2, wallY, front);

    box(level, 0.12, wallHeight, 0.16, mats.trim,
      doorX + doorWidth / 2, wallY, front);

    box(level, doorWidth + 0.18, 0.12, 0.2, mats.trim,
      doorX, y + wallHeight + 0.2, front);

    // Door leaf, slightly open
    const door = new THREE.Group();
    door.position.set(doorX - doorWidth / 2, y + 0.2, front);
    const leaf = box(door, doorWidth, wallHeight - 0.15, 0.08,
      mats.wood, doorWidth / 2, wallHeight / 2, 0);
    leaf.rotation.y = -0.15;
    sphere(door, 0.055, mats.trim, doorWidth - 0.18, 0.95, 0.08);
    level.add(door);

    // Room sign
    const sign = label(roomName, Math.min(width * 0.58, 3.4));
    sign.position.set(center, y + 2.65, back + 0.2);
    level.add(sign);

    // Window frames
    box(level, 0.06, 0.82, 0.08, mats.trim, center, y + 1.65, back + 0.2);
  }

  // CHARACTER CREATION
  function createCharacter(name, color, floorY, x, z, deskX, deskZ, phase) {
    const root = new THREE.Group();
    root.position.set(x, floorY, z);

    const shirt = material(color, 0.62);
    const pants = mats.black;
    const skin = mats.skin;
    const hair = mats.hair;

    // Torso
    const torso = new THREE.Group();
    torso.position.y = 0.9;
    root.add(torso);

    const body = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.23, 0.42, 4, 8),
      shirt
    );
    body.position.y = 0.25;
    body.castShadow = true;
    torso.add(body);

    // Neck and head
    box(torso, 0.13, 0.16, 0.13, skin, 0, 0.59, 0);

    const headGroup = new THREE.Group();
    headGroup.position.set(0, 0.83, 0);
    torso.add(headGroup);

    sphere(headGroup, 0.22, skin, 0, 0, 0, 0.9, 1.05, 0.9);
    sphere(headGroup, 0.225, hair, 0, 0.105, -0.035, 1, 0.55, 1);

    // Eyes facing toward the front of the office (+Z)
    const eyeWhite = material('#ffffff', 0.3);
    const eyeDark = material('#182234', 0.3);

    for (const side of [-1, 1]) {
      sphere(headGroup, 0.043, eyeWhite, side * 0.085, 0.025, 0.187);
      sphere(headGroup, 0.021, eyeDark, side * 0.085, 0.025, 0.22);
    }

    // Smile
    const smile = new THREE.Mesh(
      new THREE.TorusGeometry(0.055, 0.009, 6, 16, Math.PI),
      mats.black
    );
    smile.position.set(0, -0.09, 0.197);
    smile.rotation.z = Math.PI;
    headGroup.add(smile);

    // Arms
    const arms = [];
    for (const side of [-1, 1]) {
      const pivot = new THREE.Group();
      pivot.position.set(side * 0.25, 0.52, 0);
      torso.add(pivot);

      const upper = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.075, 0.25, 4, 8),
        shirt
      );
      upper.position.y = -0.16;
      upper.rotation.z = side * -0.15;
      pivot.add(upper);

      const forearm = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.055, 0.23, 4, 8),
        skin
      );
      forearm.position.set(side * 0.015, -0.42, 0.03);
      forearm.rotation.z = side * 0.12;
      pivot.add(forearm);

      sphere(pivot, 0.065, skin, side * 0.025, -0.57, 0.04);
      arms.push(pivot);
    }

    // Legs
    const legs = [];
    for (const side of [-1, 1]) {
      const hip = new THREE.Group();
      hip.position.set(side * 0.12, 0.65, 0);
      root.add(hip);

      const leg = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.085, 0.3, 4, 8),
        pants
      );
      leg.position.y = -0.23;
      hip.add(leg);

      const shoe = box(hip, 0.16, 0.09, 0.27,
        mats.black, 0, -0.48, 0.07);

      legs.push(hip);
    }

    // Name tag
    const tag = label(name, 1.5);
    tag.position.set(0, 2.05, 0);
    root.add(tag);

    const agent = {
      name,
      root,
      torso,
      headGroup,
      arms,
      legs,
      tag,
      shirt,
      floorY,
      deskX,
      deskZ,
      homeX: x,
      homeZ: z,
      phase,
      state: 'work',
      stateTime: phase % 18,
      targetX: x,
      targetZ: z,
      active: true,
      speed: 0.8 + Math.random() * 0.35
    };

    return agent;
  }

  // DESKS, COMPUTERS AND CHAIRS
  function makeDesk(level, x, y, z) {
    box(level, 1.12, 0.13, 0.68, mats.wood, x, y + 0.82, z);
    box(level, 0.09, 0.75, 0.09, mats.desk, x - 0.43, y + 0.39, z);
    box(level, 0.09, 0.75, 0.09, mats.desk, x + 0.43, y + 0.39, z);
    box(level, 0.09, 0.75, 0.09, mats.desk, x - 0.43, y + 0.39, z + 0.48);
    box(level, 0.09, 0.75, 0.09, mats.desk, x + 0.43, y + 0.39, z + 0.48);

    // Monitor
    box(level, 0.56, 0.42, 0.07, mats.screen, x, y + 1.15, z - 0.18);
    box(level, 0.08, 0.13, 0.08, mats.trim, x, y + 0.91, z - 0.18);

    // Keyboard
    box(level, 0.38, 0.035, 0.14, mats.black, x, y + 0.91, z + 0.12);

    // Chair
    const chair = new THREE.Group();
    chair.position.set(x, y + 0.28, z + 0.85);
    box(chair, 0.55, 0.12, 0.52, mats.chair, 0, 0.38, 0);
    box(chair, 0.52, 0.58, 0.1, mats.chair, 0, 0.72, 0.22);
    box(chair, 0.08, 0.36, 0.08, mats.black, 0, 0.16, 0);
    level.add(chair);
  }

  // LOUNGE / BREAK ROOM
  function makeLounge(level, y, x = 0) {
    const lounge = new THREE.Group();
    lounge.position.set(x, y, 4.15);
    level.add(lounge);

    // Lounge floor mat
    box(lounge, 5.4, 0.08, 2.4, mats.wallDark, 0, 0.08, 0, false);

    // Sofa
    box(lounge, 2.1, 0.35, 0.72, mats.sofa, -1.15, 0.35, 0.1);
    box(lounge, 2.1, 0.75, 0.18, mats.sofa, -1.15, 0.7, -0.18);
    box(lounge, 0.18, 0.55, 0.72, mats.sofa, -2.12, 0.55, 0.1);
    box(lounge, 0.18, 0.55, 0.72, mats.sofa, -0.18, 0.55, 0.1);

    // Coffee table
    box(lounge, 1.2, 0.1, 0.65, mats.wood, 0.75, 0.42, 0.1);
    for (const dx of [-0.45, 0.45]) {
      box(lounge, 0.07, 0.4, 0.07, mats.black, 0.75 + dx, 0.2, 0.1);
    }

    // Coffee cups
    for (const dx of [-0.12, 0.18]) {
      const cup = new THREE.Mesh(
        new THREE.CylinderGeometry(0.07, 0.06, 0.12, 12),
        mats.white
      );
      cup.position.set(0.75 + dx, 0.53, 0.1);
      lounge.add(cup);
    }

    const sign = label('BREAK / LOUNGE', 2.8);
    sign.position.set(0, 2.05, -0.9);
    lounge.add(sign);
  }

  // MEETING ROOM
  function makeMeetingRoom(level, y, x = 0) {
    const room = new THREE.Group();
    room.position.set(x, y, -3.95);
    level.add(room);

    box(room, 3.4, 0.16, 1.4, mats.wood, 0, 0.92, 0);

    for (const dx of [-1.2, -0.4, 0.4, 1.2]) {
      for (const dz of [-0.85, 0.85]) {
        const chair = new THREE.Group();
        chair.position.set(dx, 0, dz);
        box(chair, 0.42, 0.12, 0.42, mats.chair, 0, 0.48, 0);
        box(chair, 0.4, 0.5, 0.08, mats.chair, 0, 0.75, dz > 0 ? 0.17 : -0.17);
        room.add(chair);
      }
    }

    const board = box(room, 2.1, 1.05, 0.08, mats.screen, 0, 1.65, -1.2);
    const sign = label('MEETING ROOM', 2.7);
    sign.position.set(0, 2.7, -1.25);
    room.add(sign);
  }

  // FLOOR CONSTRUCTION
  for (let f = 1; f <= 4; f++) {
    const y = (f - 1) * 3.65;
    const level = new THREE.Group();
    building.add(level);

    // Floor plate
    box(level, 17, 0.28, 12, mats.floor[f - 1], 0, y, 0);

    // Metallic floor edge
    box(level, 17, 0.12, 0.18, mats.trim, 0, y + 0.2, -5.9);
    box(level, 0.18, 0.12, 12, mats.trim, -8.4, y + 0.2, 0);
    box(level, 0.18, 0.12, 12, mats.trim, 8.4, y + 0.2, 0);

    const floorDepartments = departments.filter(d => d.floor === f);
    const count = floorDepartments.length;
    const cellWidth = 16 / count;

    floorDepartments.forEach((dept, index) => {
      const x1 = -8 + index * cellWidth;
      const x2 = x1 + cellWidth;
      const centerX = (x1 + x2) / 2;

      // Department room walls
      makeRoom(level, x1, x2, y, dept.name, dept.color);

      // Work desks in two rows
      const positions = [
        [-0.85, -2.7],
        [0.85, -2.7],
        [-0.85, -0.2],
        [0.85, -0.2]
      ];

      dept.members.forEach((name, i) => {
        const pos = positions[i % positions.length];
        const deskX = centerX + pos[0] * Math.min(1, cellWidth / 5.3);
        const deskZ = pos[1];

        makeDesk(level, deskX, y, deskZ);

        const character = createCharacter(
          name,
          dept.color,
          y + 0.28,
          deskX,
          deskZ + 0.92,
          deskX,
          deskZ,
          i * 1.7 + f
        );

        // Face the desk / monitor
        character.root.rotation.y = Math.PI;
        level.add(character.root);
        agents.push({
          ...character,
          floor: f,
          department: dept.name,
          level,
          loungeX: centerX + (i % 2 === 0 ? -0.7 : 0.7),
          loungeZ: 4.1 + (Math.floor(i / 2) * 0.55)
        });
      });
    });

    // Shared corridor
    box(level, 16, 0.04, 1.35, mats.wallDark, 0, y + 0.18, 4.25, false);

    // Lift / stair core
    box(level, 1.35, 2.9, 1.35, mats.wallDark, -7.1, y + 1.55, 4.6);
    box(level, 1.05, 2.65, 0.08, mats.glass, -7.1, y + 1.5, 3.9);

    // Meeting and break areas
    makeMeetingRoom(level, y, 2.3);
    makeLounge(level, y, -3.0);

    // Floor label
    const floorTag = label(`FLOOR 0${f}`, 2.4);
    floorTag.position.set(0, y + 2.8, 5.65);
    level.add(floorTag);
  }

  // Building base
  box(building, 18, 0.35, 13, mats.black, 0, -0.35, 0);

  // Ground
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(200, 200),
    material('#0c1422')
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.56;
  ground.receiveShadow = true;
  scene.add(ground);

  // Decorative garden lights
  for (const x of [-10, 10]) {
    const lamp = new THREE.Group();
    lamp.position.set(x, 0, 4);
    box(lamp, 0.12, 2.3, 0.12, mats.black, 0, 1.15, 0);
    sphere(lamp, 0.18, material('#8bdcff', 0.2), 0, 2.35, 0);
    scene.add(lamp);
  }

  // =====================================================
  // AGENT ACTIVITY SYSTEM
  // Work -> Break -> Socialize -> Return to Work
  // =====================================================

  const WORK_TIME = 48;
  const BREAK_TIME = 18;
  const WALK_SPEED = 0.9;

  function setAgentState(agent, state) {
    agent.state = state;

    if (state === 'work') {
      agent.targetX = agent.homeX;
      agent.targetZ = agent.homeZ;
    } else if (state === 'break') {
      agent.targetX = agent.loungeX;
      agent.targetZ = agent.loungeZ;
    }
  }

  function updateAgent(agent, delta, time) {
    agent.stateTime += delta;

    if (agent.state === 'work' && agent.stateTime > WORK_TIME + agent.phase % 12) {
      agent.stateTime = 0;
      setAgentState(agent, 'break');
    }

    if (agent.state === 'break' && agent.stateTime > BREAK_TIME) {
      agent.stateTime = 0;
      setAgentState(agent, 'work');
    }

    const dx = agent.targetX - agent.root.position.x;
    const dz = agent.targetZ - agent.root.position.z;
    const distance = Math.sqrt(dx * dx + dz * dz);
    const walking = distance > 0.12;

    if (walking) {
      const step = Math.min(distance, WALK_SPEED * delta);
      agent.root.position.x += (dx / distance) * step;
      agent.root.position.z += (dz / distance) * step;

      const direction = Math.atan2(dx, dz);
      agent.root.rotation.y = THREE.MathUtils.lerp(
        agent.root.rotation.y,
        direction,
        Math.min(1, delta * 5)
      );

      const walk = Math.sin(time * 9 + agent.phase);
      agent.legs[0].rotation.x = walk * 0.48;
      agent.legs[1].rotation.x = -walk * 0.48;
      agent.arms[0].rotation.x = -walk * 0.35;
      agent.arms[1].rotation.x = walk * 0.35;
      agent.torso.position.y = 0.9 + Math.abs(walk) * 0.035;
    } else {
      agent.legs.forEach(leg => {
        leg.rotation.x = THREE.MathUtils.lerp(leg.rotation.x, 0, delta * 6);
      });

      agent.torso.position.y = THREE.MathUtils.lerp(
        agent.torso.position.y,
        0.9,
        delta * 5
      );

      if (agent.state === 'work') {
        // Typing animation
        const typing = Math.sin(time * 12 + agent.phase) * 0.16;
        agent.arms[0].rotation.x = -0.45 + typing;
        agent.arms[1].rotation.x = -0.45 - typing;
        agent.arms[0].rotation.z = -0.18;
        agent.arms[1].rotation.z = 0.18;
        agent.headGroup.rotation.x = Math.sin(time * 1.4 + agent.phase) * 0.045;
        agent.torso.rotation.x = 0.04;
      } else {
        // Relaxed chatting / resting
        const chat = Math.sin(time * 2.2 + agent.phase);
        agent.arms[0].rotation.x = -0.15 + chat * 0.2;
        agent.arms[1].rotation.x = -0.15 - chat * 0.2;
        agent.headGroup.rotation.y = Math.sin(time * 1.7 + agent.phase) * 0.22;
        agent.headGroup.rotation.x = Math.sin(time * 2.4 + agent.phase) * 0.06;
        agent.torso.rotation.x = 0;
      }
    }
  }

  // Floor filter API
  let activeFloor = 'all';

  window.ferliOffice3D = {
    setFloor(floor) {
      activeFloor = String(floor);
      agents.forEach(agent => {
        agent.root.visible =
          activeFloor === 'all' || String(agent.floor) === activeFloor;
      });

      building.children.forEach((level, index) => {
        const floorNumber = index + 1;
        if (floorNumber <= 4) {
          level.visible =
            activeFloor === 'all' || String(floorNumber) === activeFloor;
        }
      });
    },

    setCameraView(view) {
      if (view === 'low') {
        camera.position.set(24, 5, 30);
        controls.target.set(0, 5, 0);
      } else if (view === 'top') {
        camera.position.set(0, 35, 0.1);
        controls.target.set(0, 5, 0);
      } else {
        camera.position.set(23, 20, 27);
        controls.target.set(0, 5, 0);
      }
      controls.update();
    }
  };

  // =====================================================
  // RESPONSIVE RESIZE
  // =====================================================

  function resize() {
    const rect = host.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    renderer.setSize(rect.width, rect.height, false);
    camera.aspect = rect.width / rect.height;
    camera.updateProjectionMatrix();
  }

  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(resize);
    observer.observe(host);
  }

  window.addEventListener('resize', resize);
  setTimeout(resize, 300);
  setTimeout(resize, 1000);

  // =====================================================
  // ANIMATION LOOP
  // =====================================================

  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);

    const delta = Math.min(clock.getDelta(), 0.05);
    const time = clock.elapsedTime;

    agents.forEach(agent => {
      updateAgent(agent, delta, time);
    });

    controls.update();
    renderer.render(scene, camera);
  }

  animate();

  console.log('Ferli AI Office 3D loaded:', agents.length, 'characters');
}
