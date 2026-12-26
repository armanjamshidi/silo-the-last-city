import * as THREE from "three";

export type Step = "forward" | "back" | "left" | "right";
export type Inspection = { toggle: () => void; step: (direction: Step) => void };

// A removable viewing platform outside the dioramas' open front (z = 5).
// It belongs to the viewer, not the archive's reconstruction.
export function createInspection(scene: THREE.Scene, camera: THREE.PerspectiveCamera) {
  const deck = new THREE.Group();
  deck.visible = false;
  scene.add(deck);
  const steel = new THREE.MeshStandardMaterial({ color: 0x424441, roughness: 0.64, metalness: 0.46 });
  const brass = new THREE.MeshStandardMaterial({ color: 0xc59551, roughness: 0.54, metalness: 0.35 });
  const strip = new THREE.MeshBasicMaterial({ color: 0xffd495 });
  const box = (w: number, h: number, d: number, x: number, y: number, z: number, material: THREE.Material) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w,h,d), material);
    mesh.position.set(x,y,z);
    deck.add(mesh);
  };
  box(14, .2, 3.6, 0, -2.57, 6.8, steel);
  for (const edge of [-1,1]) {
    box(.1, .02, 3.5, edge*6.25, -2.46, 6.8, brass);
    box(.06, .04, 3.5, edge*6.5, -2.44, 6.8, strip);
  }
  for (let i=-6; i<=6; i++) box(.48, .02, .08, i, -2.45, 5.15, brass);
  const lamp = new THREE.PointLight(0xffdbab, 14, 12, 2);
  deck.add(lamp);
  let x=0, z=7.4, yaw=0, pitch=.08;
  function draw() {
    camera.position.set(x, -.82, z);
    camera.rotation.set(pitch, yaw, 0, "YXZ");
    lamp.position.set(x, 1.4, z-.6);
  }
  function enable(on: boolean) {
    if (on === deck.visible) return;
    deck.visible = on;
    camera.fov = on ? 68 : 36;
    camera.updateProjectionMatrix();
    if (on) {
      x=0; z=7.4; yaw=0; pitch=.08;
      draw();
    }
  }
  function move(side: number, forward: number) {
    x = THREE.MathUtils.clamp(x + side*Math.cos(yaw) - forward*Math.sin(yaw), -5.9, 5.9);
    z = THREE.MathUtils.clamp(z - side*Math.sin(yaw) - forward*Math.cos(yaw), 5.35, 8.15);
    draw();
  }
  function look(dx: number, dy: number) {
    yaw = THREE.MathUtils.clamp(yaw - dx*.005, -1.4, 1.4);
    pitch = THREE.MathUtils.clamp(pitch - dy*.005, -.85, .85);
    draw();
  }
  function step(direction: Step) {
    if (!deck.visible) return;
    move(direction === "right" ? .55 : direction === "left" ? -.55 : 0,
      direction === "forward" ? .48 : direction === "back" ? -.48 : 0);
  }
  return { enable, move, look, step, get active() { return deck.visible; } };
}
