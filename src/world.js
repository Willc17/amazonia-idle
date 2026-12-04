export const WIDTH = 960,
  HEIGHT = 560;
export const places = [
  { id: "market", name: "Mercado da Rosa", x: 180, y: 187, color: "#bc7053" },
  {
    id: "workshop",
    name: "Oficina do Bento",
    x: 430,
    y: 157,
    color: "#526f73",
  },
  { id: "guild", name: "Associação", x: 690, y: 197, color: "#a35c4a" },
  { id: "research", name: "Casa da Ciência", x: 180, y: 392, color: "#527a69" },
  { id: "shipyard", name: "Estaleiro", x: 690, y: 402, color: "#7d654c" },
  { id: "home", name: "Minha casa", x: 430, y: 382, color: "#b48a53" },
];
export const door = (p) => ({ x: p.x, y: p.y + 24 });
const inside = (x, y, r) => x >= r[0] && y >= r[1] && x <= r[2] && y <= r[3];
export function walkable(x, y, town = true) {
  if (!town)
    return (
      inside(x, y, [30, 125, 930, 174]) || inside(x, y, [332, 146, 482, 268])
    );
  if (!(inside(x, y, [50, 62, 852, 444]) || inside(x, y, [396, 428, 482, 528])))
    return false;
  return !places.some((p) =>
    inside(x, y, [p.x - 70, p.y - 91, p.x + 70, p.y + 7]),
  );
}
const GRID = 16,
  COLS = 60,
  ROWS = 35;
const point = (x, y) => ({ x: x * GRID + GRID / 2, y: y * GRID + GRID / 2 });
function nearest(x, y, town) {
  let best = null,
    dist = Infinity;
  for (let cy = 0; cy < ROWS; cy++)
    for (let cx = 0; cx < COLS; cx++) {
      const p = point(cx, cy);
      if (!walkable(p.x, p.y, town)) continue;
      const d = (p.x - x) ** 2 + (p.y - y) ** 2;
      if (d < dist) {
        dist = d;
        best = { ...p, cx, cy };
      }
    }
  return best;
}
export function findPath(from, to, town = true) {
  const start = nearest(from.x, from.y, town),
    goal = nearest(to.x, to.y, town);
  if (!start || !goal) return [];
  const key = (x, y) => y * COLS + x,
    nodes = new Map(),
    open = [];
  const first = { x: start.cx, y: start.cy, g: 0, f: 0, parent: null };
  open.push(first);
  nodes.set(key(first.x, first.y), first);
  const closed = new Set();
  let end;
  while (open.length) {
    open.sort((a, b) => a.f - b.f);
    const n = open.shift(),
      id = key(n.x, n.y);
    if (closed.has(id)) continue;
    closed.add(id);
    if (n.x === goal.cx && n.y === goal.cy) {
      end = n;
      break;
    }
    for (const [dx, dy] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      const x = n.x + dx,
        y = n.y + dy,
        p = point(x, y),
        k = key(x, y);
      if (
        x < 0 ||
        y < 0 ||
        x >= COLS ||
        y >= ROWS ||
        closed.has(k) ||
        !walkable(p.x, p.y, town)
      )
        continue;
      const g = n.g + 1,
        old = nodes.get(k);
      if (old && old.g <= g) continue;
      const next = {
        x,
        y,
        g,
        f: g + Math.abs(x - goal.cx) + Math.abs(y - goal.cy),
        parent: n,
      };
      nodes.set(k, next);
      open.push(next);
    }
  }
  if (!end) return [];
  const path = [];
  while (end) {
    path.unshift(point(end.x, end.y));
    end = end.parent;
  }
  if (walkable(to.x, to.y, town)) path.push({ x: to.x, y: to.y });
  return path;
}
function actor(x, y, speed, shirt, skin, name) {
  return {
    x,
    y,
    speed,
    shirt,
    skin,
    name,
    path: [],
    step: 0,
    walking: false,
    face: 1,
    pause: 0,
    routeIndex: 0,
  };
}
export function createWorldSimulation(onArrive = () => {}) {
  const player = actor(430, 256, 155, "#dfaa56", "#bd8059", "Você");
  const routes = [
    ["Rosa", "#cd795b", 0, 3],
    ["Bento", "#6c9bad", 1, 4],
    ["Lia", "#80ad80", 3, 2],
    ["Joaquim", "#c2a46b", 4, 5],
    ["Nara", "#a98ec5", 5, 0],
    ["Caio", "#dfbf64", 2, 1],
  ];
  const npcs = routes.map(([name, color, a, b], i) => {
    const p = door(places[a]);
    return {
      ...actor(
        p.x,
        p.y,
        40 + i * 4,
        color,
        ["#bd8059", "#ddac7f", "#8d5a43"][i % 3],
        name,
      ),
      route: [
        door(places[a]),
        { x: 300 + i * 19, y: 248 + (i % 2) * 10 },
        door(places[b]),
      ],
      pause: i * 0.25,
      path: findPath(p, { x: 300 + i * 19, y: 248 + (i % 2) * 10 }, true),
      routeIndex: 1,
      carrying: i === 1 || i === 3,
    };
  });
  let town = true,
    pending = null,
    marker = null,
    elapsed = 0;
  function setTown(value) {
    if (value === town) return;
    town = value;
    player.x = town ? 430 : 412;
    player.y = town ? 256 : 244;
    player.path = [];
    pending = null;
    marker = null;
  }
  function moveTo(x, y, destination = null) {
    const path = findPath(player, { x, y }, town);
    if (!path.length) return false;
    player.path = path;
    pending = destination;
    marker = { ...path.at(-1), age: 0 };
    return true;
  }
  function visit(id) {
    if (id === "fish") return moveTo(438, 510, "fish");
    const p = places.find((p) => p.id === id);
    return p ? moveTo(p.x, p.y + 24, id) : false;
  }
  function advance(a, dt) {
    a.walking = false;
    let budget = a.speed * dt;
    while (a.path.length && budget > 0) {
      const p = a.path[0],
        dx = p.x - a.x,
        dy = p.y - a.y,
        d = Math.hypot(dx, dy);
      if (d < 0.01) {
        a.path.shift();
        continue;
      }
      const step = Math.min(d, budget);
      a.x += (dx / d) * step;
      a.y += (dy / d) * step;
      a.face = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : -1) : a.face;
      a.step += step * 0.11;
      a.walking = true;
      budget -= step;
      if (step === d) a.path.shift();
    }
  }
  function update(dt, keys = new Set()) {
    dt = Math.max(0, Math.min(dt, 0.1));
    elapsed += dt;
    const dx =
      (keys.has("d") || keys.has("arrowright") ? 1 : 0) -
      (keys.has("a") || keys.has("arrowleft") ? 1 : 0);
    const dy =
      (keys.has("s") || keys.has("arrowdown") ? 1 : 0) -
      (keys.has("w") || keys.has("arrowup") ? 1 : 0);
    if (dx || dy) {
      player.path = [];
      pending = null;
      const scale = (player.speed * dt) / Math.hypot(dx, dy),
        x = player.x + dx * scale,
        y = player.y + dy * scale;
      player.walking = false;
      if (walkable(x, player.y, town)) {
        player.x = x;
        player.walking = true;
      }
      if (walkable(player.x, y, town)) {
        player.y = y;
        player.walking = true;
      }
      if (player.walking) {
        player.step += player.speed * dt * 0.11;
        if (dx) player.face = Math.sign(dx);
      }
    } else {
      advance(player, dt);
      if (!player.path.length && pending) {
        const target = pending;
        pending = null;
        onArrive(target);
      }
    }
    if (marker) {
      marker.age += dt;
      if (marker.age > 2 && !player.path.length) marker = null;
    }
    if (town)
      for (const npc of npcs) {
        if (npc.pause > 0) {
          npc.pause -= dt;
          npc.walking = false;
          continue;
        }
        if (!npc.path.length) {
          npc.routeIndex = (npc.routeIndex + 1) % npc.route.length;
          npc.path = findPath(npc, npc.route[npc.routeIndex], true);
          npc.pause = 1.2 + (npc.routeIndex % 2) * 1.4;
        } else {
          advance(npc, dt);
          if (!npc.path.length) npc.pause = 1.5;
        }
      }
  }
  function interact() {
    let best = places
      .filter((p) => Math.hypot(p.x - player.x, p.y + 24 - player.y) < 52)
      .sort(
        (a, b) =>
          Math.hypot(a.x - player.x, a.y - player.y) -
          Math.hypot(b.x - player.x, b.y - player.y),
      )[0];
    if (town && best) onArrive(best.id);
    else if (town && player.y > 460) onArrive("fish");
  }
  return {
    player,
    npcs,
    update,
    setTown,
    moveTo,
    visit,
    interact,
    get town() {
      return town;
    },
    get marker() {
      return marker;
    },
    get elapsed() {
      return elapsed;
    },
  };
}
