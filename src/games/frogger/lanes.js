/**
 * Frogger lane definitions and object management.
 */

export const CELL = 28;
export const COLS = 13;
export const LANE_COUNT = 13; // top home + 5 river + median + 5 road + start

// Lane types: 'home', 'river', 'safe', 'road', 'start'
export const LANE_DEFS = [
  { type: 'home', slots: 5 },
  { type: 'river', dir: 1, speed: 50, objects: [
    { kind: 'log', w: 3, gap: 4 },
    { kind: 'log', w: 3, gap: 4 },
  ]},
  { type: 'river', dir: -1, speed: 70, objects: [
    { kind: 'turtle', w: 3, gap: 3, dives: true },
    { kind: 'turtle', w: 2, gap: 4, dives: true },
  ]},
  { type: 'river', dir: 1, speed: 40, objects: [
    { kind: 'log', w: 4, gap: 5 },
    { kind: 'log', w: 4, gap: 5 },
  ]},
  { type: 'river', dir: -1, speed: 55, objects: [
    { kind: 'turtle', w: 3, gap: 4 },
    { kind: 'turtle', w: 3, gap: 5 },
  ]},
  { type: 'river', dir: 1, speed: 60, objects: [
    { kind: 'log', w: 5, gap: 4 },
  ]},
  { type: 'safe' },
  { type: 'road', dir: -1, speed: 50, objects: [
    { kind: 'car', w: 1, gap: 4 },
    { kind: 'car', w: 1, gap: 5 },
  ]},
  { type: 'road', dir: 1, speed: 70, objects: [
    { kind: 'truck', w: 2, gap: 6 },
  ]},
  { type: 'road', dir: -1, speed: 90, objects: [
    { kind: 'car', w: 1, gap: 3 },
    { kind: 'car', w: 1, gap: 4 },
    { kind: 'car', w: 1, gap: 3 },
  ]},
  { type: 'road', dir: 1, speed: 40, objects: [
    { kind: 'truck', w: 2, gap: 5 },
    { kind: 'truck', w: 2, gap: 5 },
  ]},
  { type: 'road', dir: -1, speed: 60, objects: [
    { kind: 'car', w: 1, gap: 4 },
    { kind: 'car', w: 1, gap: 5 },
  ]},
  { type: 'start' },
];

export function createLaneObjects(canvasW) {
  const lanes = [];

  for (let i = 0; i < LANE_DEFS.length; i++) {
    const def = LANE_DEFS[i];
    const lane = { ...def, index: i, items: [] };

    if (def.objects) {
      let x = 0;
      for (const obj of def.objects) {
        const item = {
          kind: obj.kind,
          x,
          w: obj.w * CELL,
          dives: obj.dives || false,
          diveTimer: Math.random() * 8000,
          submerged: false,
        };
        lane.items.push(item);
        x += obj.w * CELL + obj.gap * CELL;
      }
      // Duplicate items to fill the screen
      const totalW = x;
      const copies = Math.ceil((canvasW + totalW) / totalW) + 1;
      const origItems = [...lane.items];
      for (let c = 1; c < copies; c++) {
        for (const orig of origItems) {
          lane.items.push({
            ...orig,
            x: orig.x + totalW * c,
            diveTimer: Math.random() * 8000,
          });
        }
      }
    }

    lanes.push(lane);
  }

  return lanes;
}

export function updateLanes(lanes, dt, canvasW) {
  for (const lane of lanes) {
    if (!lane.speed) continue;

    for (const item of lane.items) {
      item.x += lane.dir * lane.speed * (dt / 1000);

      // Wrap around
      if (lane.dir > 0 && item.x > canvasW + CELL) {
        item.x -= canvasW + item.w + CELL * 4;
      } else if (lane.dir < 0 && item.x + item.w < -CELL) {
        item.x += canvasW + item.w + CELL * 4;
      }

      // Turtle diving
      if (item.dives) {
        item.diveTimer += dt;
        if (item.diveTimer > 6000) {
          item.submerged = true;
          if (item.diveTimer > 7500) {
            item.submerged = false;
            item.diveTimer = 0;
          }
        }
      }
    }
  }
}
