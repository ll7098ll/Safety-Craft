// Coordinates match the main tent and the open entrance area by the mentor.
// These are game geometry, not real-world safe distances or CO measurements.
export const CO_ASSEMBLY = Object.freeze({ x: 0, z: 7, radius: 1.5 });

export function isInTentArea(position) {
  // Include the tent and front canopy; do not let jumping bypass the warning.
  return position.x >= 0 && position.x <= 4 &&
    position.z >= -4.5 && position.z <= 1.5;
}

export function isAtCOAssembly(position) {
  return Math.hypot(position.x - CO_ASSEMBLY.x, position.z - CO_ASSEMBLY.z) <= CO_ASSEMBLY.radius;
}
