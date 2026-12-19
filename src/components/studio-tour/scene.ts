import * as THREE from 'three';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { Reflector } from 'three/examples/jsm/objects/Reflector.js';

import cameraPath from './camera-path.json';
import { LAST_FRAME, TOUR_STEPS } from './steps';

/*
  3D tour of the studio: baked-light GLB exported from the Blender model, camera
  driven by scroll. Ported as is from the validated mock-up (materials, camera
  path, easing); only the host element, the scroll source and the lifecycle
  differ. Loaded on demand by StudioTour: three.js never reaches another page.

  File names carry a content hash and are served as immutable: a new export
  needs new names.
*/
const ASSETS = {
  model: '/studio/3d/studio.f26116ca.glb',
  modelMobile: '/studio/3d/studio-mobile.6a1d9fa3.glb',
  lightmap: '/studio/3d/lightmap.0d1769a8.webp',
  lightmapMobile: '/studio/3d/lightmap-mobile.532ef58c.webp',
  lightmapScale: 3.96278,
};

const POSITIONS = cameraPath.positions as [number, number, number][];
const TARGETS = cameraPath.targets as [number, number, number][];
const ORIGIN: [number, number, number] = [0, 0, 0];
const FINAL_STOP = TOUR_STEPS[TOUR_STEPS.length - 1].start;
// Higher = the camera catches up with the finger faster.
const STIFFNESS = 5.5;
// How long a lost WebGL context may take to come back before we give up.
const CONTEXT_RESTORE_MS = 5000;

export interface StudioSceneOptions {
  host: HTMLElement;
  /** Wanted position in the tour, 0 to 1, read on every animation frame. */
  getProgress: () => number;
  onFrame: (frame: number) => void;
  onLoading: (ratio: number) => void;
  onReady: () => void;
  onError: () => void;
}

function isMobileDevice(): boolean {
  return (
    window.matchMedia('(pointer: coarse)').matches ||
    /iPhone|iPad|Android/i.test(navigator.userAgent)
  );
}

function verticalFov(aspect: number): number {
  if (aspect >= 1) return 62;
  // Portrait: keep about 46 degrees horizontally, at most 74 vertically.
  const horizontal = THREE.MathUtils.degToRad(46);
  const vertical = 2 * Math.atan(Math.tan(horizontal / 2) / aspect);
  return Math.min(74, THREE.MathUtils.radToDeg(vertical));
}

type Matiere = THREE.MeshStandardMaterial & Partial<THREE.MeshPhysicalMaterial>;

// Remplace les matières PBR du GLB par des matières « non éclairées » : couleur photo × lumière cuite.
function convertir(
  m: Matiere,
  lightMap: THREE.Texture,
  intensite: number
): THREE.Material {
  const nom = m.name || "";
  const verre = /verre/i.test(nom) || (m.transmission ?? 0) > 0;
  const emissif =
    m.emissive && m.emissive.getHex() !== 0 && (m.emissiveIntensity ?? 1) > 0;
  if (emissif) {
    const c = m.emissive
      .clone()
      .multiplyScalar(Math.min(1, m.emissiveIntensity ?? 1));
    return new THREE.MeshBasicMaterial({ color: c, side: m.side, name: nom });
  }
  if (verre && /dépoli|depoli/i.test(nom)) {
    // Verre dépoli (paroi de douche, impostes) : clair et translucide, comme dans la vidéo. Pas de lightmap : la
    // cuisson diffuse d'une surface transmissive est presque noire, et ce verre diffuse la lumière qui le traverse.
    return new THREE.MeshBasicMaterial({
      name: nom,
      color: new THREE.Color(0xd8dcdc),
      transparent: true,
      opacity: 0.5,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
  }
  if (verre) {
    const trouble = /martelé|martele/i.test(nom);
    return new THREE.MeshBasicMaterial({
      name: nom,
      color: m.color,
      lightMap,
      lightMapIntensity: intensite,
      transparent: true,
      opacity: trouble ? 0.62 : 0.22,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
  }
  return new THREE.MeshBasicMaterial({
    name: nom,
    map: m.map,
    color: m.color,
    lightMap,
    lightMapIntensity: intensite,
    transparent: m.transparent,
    opacity: m.opacity,
    alphaTest: m.alphaTest,
    side: m.side,
  });
}

/** Starts the tour inside the host element. Returns the cleanup function. Throws without WebGL 2. */
export function startStudioScene({
  host,
  getProgress,
  onFrame,
  onLoading,
  onReady,
  onError,
}: StudioSceneOptions): () => void {
  const mobile = isMobileDevice();
  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, mobile ? 1.5 : 2));
  renderer.setClearColor(0x14110f, 1);
  // The reference renders use Blender's "Standard" view: no tone mapping here either.
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.domElement.setAttribute('aria-hidden', 'true');
  host.appendChild(renderer.domElement);

  const sc = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(62, 1, 0.03, 30);
  const cubes: THREE.WebGLCubeRenderTarget[] = [];
  let refreshChromes: (() => void) | undefined;
  const reflets: Reflector[] = [];
  let stopped = false;
  let framesToRender = 120;

  const loaded = { model: 0, light: 0 };
  const track = (key: keyof typeof loaded) => (event: ProgressEvent) => {
    if (!event.lengthComputable || event.total <= 0) return;
    loaded[key] = event.loaded / event.total;
    onLoading(0.8 * loaded.model + 0.2 * loaded.light);
  };
  const lightmap = new THREE.TextureLoader().loadAsync(
    mobile ? ASSETS.lightmapMobile : ASSETS.lightmap,
    track('light'),
  );
  const model = new GLTFLoader()
    .setMeshoptDecoder(MeshoptDecoder)
    .loadAsync(mobile ? ASSETS.modelMobile : ASSETS.model, track('model'));

  Promise.all([model, lightmap])
    .then(([gltf, lm]) => {
      if (stopped) return;
      lm.flipY = false; // convention glTF, comme les textures du GLB
      lm.channel = 1; // TEXCOORD_1 = UV de la lightmap
      lm.colorSpace = THREE.SRGBColorSpace; // atlas encodé en courbe sRGB (L / K)
      lm.anisotropy = renderer.capabilities.getMaxAnisotropy();
      lm.needsUpdate = true;
      // MeshBasicMaterial divise la lightmap par π : on le compense, et on remet l'échelle K de l'encodage.
      const intensite = ASSETS.lightmapScale * Math.PI;

      const miroirs: THREE.Mesh[] = [];
      const chromes: THREE.Mesh[] = [];
      gltf.scene.traverse((o) => {
        const m = o as THREE.Mesh;
        if (!m.isMesh) return;
        const ancien = m.material as Matiere;
        if (/^M3 miroir \d+/.test(ancien.name)) {
          miroirs.push(m);
          return;
        }
        m.material = convertir(ancien, lm, intensite);
        const nm = m.material as THREE.MeshBasicMaterial;
        if (nm.map)
          nm.map.anisotropy = renderer.capabilities.getMaxAnisotropy();
        if (nm.transparent) m.renderOrder = 1;
        if (/^M3 chrome_vasque/.test(nm.name)) chromes.push(m);
        ancien.dispose();
      });
      sc.add(gltf.scene);
      gltf.scene.updateMatrixWorld(true);

      // Chrome : petite carte d'environnement prise une fois à l'endroit de l'objet.
      // Prise sous-exposée : sinon le carrelage, déjà blanc pur, donne un robinet blanc sans contraste.
      const exposer = (k: number) =>
        gltf.scene.traverse((o) => {
          const mat = (o as THREE.Mesh).material as
            | THREE.MeshBasicMaterial
            | undefined;
          if (mat?.isMeshBasicMaterial && mat.lightMap)
            mat.lightMapIntensity = intensite * k;
        });
      exposer(0.5);
      const vues: { m: THREE.Mesh; cube: THREE.CubeCamera }[] = [];
      for (const m of chromes) {
        const cible = new THREE.WebGLCubeRenderTarget(128, {
          generateMipmaps: false,
        });
        const cube = new THREE.CubeCamera(0.02, 20, cible);
        new THREE.Box3().setFromObject(m).getCenter(cube.position);
        m.visible = false;
        sc.add(cube);
        cube.update(renderer, sc);
        sc.remove(cube);
        m.visible = true;
        cubes.push(cible);
        vues.push({ m, cube });
        const mat = m.material as THREE.MeshBasicMaterial;
        mat.envMap = cible.texture;
        mat.lightMap = null; // un chrome ne montre que ce qu'il reflète
        mat.color.setScalar(1);
        mat.combine = THREE.MultiplyOperation;
        mat.reflectivity = 1;
        mat.needsUpdate = true;
      }

      exposer(1);
      // Render targets come back empty after a lost context: the chrome would turn black.
      refreshChromes = () => {
        exposer(0.5);
        for (const { m, cube } of vues) {
          m.visible = false;
          sc.add(cube);
          cube.update(renderer, sc);
          sc.remove(cube);
          m.visible = true;
        }
        exposer(1);
      };

      // Miroirs : vrai reflet plan, recalculé seulement quand le miroir est à l'écran. (Avant : carte cubique de 256 px
      // prise une fois, dont les pixels se voyaient en marches d'escalier.)
      const rayon = new THREE.Raycaster();
      rayon.far = 0.03;
      const a = new THREE.Vector3();
      const b = new THREE.Vector3();
      const c = new THREE.Vector3();
      for (const m of miroirs) {
        const boite = new THREE.Box3().setFromObject(m);
        const centre = boite.getCenter(new THREE.Vector3());
        const dim = boite.getSize(new THREE.Vector3());
        const n = new THREE.Vector3(); // axe du mur, tourné vers la pièce : le fond du cadre est collé derrière le miroir
        n.setComponent(dim.x < dim.z ? 0 : 2, 1);
        rayon.set(centre, n);
        if (
          rayon
            .intersectObject(gltf.scene, true)
            .some((h) => h.object !== m)
        )
          n.negate();
        centre.addScaledVector(n, Math.min(dim.x, dim.z) / 2 + 0.0005);
        const repere = new THREE.Object3D();
        repere.position.copy(centre);
        repere.lookAt(a.copy(centre).add(n));
        repere.updateMatrixWorld(true);
        const inverse = repere.matrixWorld.clone().invert();
        const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry;
        const p = g.getAttribute("position");
        const face: number[] = [];
        for (let i = 0; i < p.count; i += 3) {
          a.fromBufferAttribute(p, i)
            .applyMatrix4(m.matrixWorld)
            .applyMatrix4(inverse);
          b.fromBufferAttribute(p, i + 1)
            .applyMatrix4(m.matrixWorld)
            .applyMatrix4(inverse);
          c.fromBufferAttribute(p, i + 2)
            .applyMatrix4(m.matrixWorld)
            .applyMatrix4(inverse);
          const aire =
            (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
          if (aire > 1e-9) face.push(a.x, a.y, 0, b.x, b.y, 0, c.x, c.y, 0);
        }
        const plan = new THREE.BufferGeometry();
        plan.setAttribute(
          "position",
          new THREE.Float32BufferAttribute(face, 3)
        );
        plan.computeVertexNormals();
        const cote = mobile ? 512 : 1024;
        const reflet = new Reflector(plan, {
          color: 0x7a7a7a,
          textureWidth: cote,
          textureHeight: cote,
          clipBias: 0.001,
        });
        reflet.position.copy(repere.position);
        reflet.quaternion.copy(repere.quaternion);
        reflet.name = (m.material as THREE.Material).name;
        m.visible = false;
        sc.add(reflet);
        reflets.push(reflet);
      }
      framesToRender = 120;
      renderer.compile(sc, camera);
      onReady();
    })
    .catch((error: unknown) => {
      if (stopped) return;
      console.error('Studio 3D tour failed to load:', error);
      onError();
    });

  const resize = () => {
    const width = host.clientWidth;
    const height = host.clientHeight;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.fov = verticalFov(camera.aspect);
    camera.updateProjectionMatrix();
    framesToRender = 90;
  };

  const target = new THREE.Vector3();
  const p0 = new THREE.Vector3();
  const p1 = new THREE.Vector3();
  const placeCamera = (progress: number) => {
    const frame = THREE.MathUtils.clamp(progress, 0, 1) * LAST_FRAME;
    const i = Math.min(Math.floor(frame), LAST_FRAME - 1);
    const u = frame - i;
    p0.fromArray(POSITIONS[i] ?? ORIGIN);
    p1.fromArray(POSITIONS[i + 1] ?? ORIGIN);
    camera.position.lerpVectors(p0, p1, u);
    p0.fromArray(TARGETS[i] ?? ORIGIN);
    p1.fromArray(TARGETS[i + 1] ?? ORIGIN);
    target.lerpVectors(p0, p1, u);
    // Tall screens look slightly down (less ceiling, more floor), except on the
    // final stop, which stays square to the painting.
    if (camera.aspect < 1) {
      target.y -= 0.2 * (1 - THREE.MathUtils.smoothstep(frame, FINAL_STOP - 50, FINAL_STOP));
    }
    camera.lookAt(target);
    return frame;
  };

  let current = getProgress();
  let last = performance.now();
  const loop = () => {
    const now = performance.now();
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    const gap = getProgress() - current;
    if (Math.abs(gap) > 1e-5) {
      current += gap * (1 - Math.exp(-STIFFNESS * dt));
      framesToRender = Math.max(framesToRender, 2);
    }
    if (framesToRender > 0) {
      onFrame(placeCamera(current));
      renderer.render(sc, camera);
      framesToRender--;
    }
  };

  let restoreTimer: number | undefined;
  // Browsers drop the context of hidden tabs and give it back on return: the delay only runs while visible.
  const waitForContext = () => {
    window.clearTimeout(restoreTimer);
    if (document.hidden || !renderer.getContext().isContextLost()) return;
    restoreTimer = window.setTimeout(onError, CONTEXT_RESTORE_MS);
  };
  const onContextLost = (event: Event) => {
    event.preventDefault();
    waitForContext();
  };
  const onContextRestored = () => {
    window.clearTimeout(restoreTimer);
    refreshChromes?.();
    framesToRender = 120;
  };
  renderer.domElement.addEventListener('webglcontextlost', onContextLost);
  renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);
  document.addEventListener('visibilitychange', waitForContext);

  resize();
  const observer = new ResizeObserver(resize);
  observer.observe(host);
  renderer.setAnimationLoop(loop);

  return () => {
    stopped = true;
    window.clearTimeout(restoreTimer);
    renderer.setAnimationLoop(null);
    observer.disconnect();
    renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
    renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
    document.removeEventListener('visibilitychange', waitForContext);
    for (const cube of cubes) cube.dispose();
    for (const reflet of reflets) reflet.dispose();
    sc.traverse((object) => {
      const mesh = object as THREE.Mesh;
      if (!mesh.isMesh) return;
      mesh.geometry.dispose();
      const material = mesh.material as THREE.MeshBasicMaterial;
      material.map?.dispose();
      material.lightMap?.dispose();
      material.dispose();
    });
    renderer.dispose();
    renderer.domElement.remove();
  };
}
