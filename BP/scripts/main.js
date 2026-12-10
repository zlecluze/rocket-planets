import { world, system } from "@minecraft/server";
import { ActionFormData } from "@minecraft/server-ui";

const MOON_DIM = "the_end";
const MARS_DIM = "nether";
const OVERWORLD_DIM = "overworld";
const PLATFORM_CENTER = { x: 200, z: 200 };
const PLATFORM_RADIUS = 80;
const PLATFORM_Y = 62;

const DESTINATIONS = {
  "rp:rocket": [
    { id: MOON_DIM, name: "The Moon", icon: "Full Moon" },
    { id: MARS_DIM, name: "Mars", icon: "Red Planet" },
    { id: OVERWORLD_DIM, name: "Earth", icon: "Blue Planet" }
  ],
  "rp:rocket_moon": [
    { id: MOON_DIM, name: "The Moon", icon: "Full Moon" },
    { id: OVERWORLD_DIM, name: "Earth", icon: "Blue Planet" }
  ],
  "rp:rocket_mars": [
    { id: MARS_DIM, name: "Mars", icon: "Red Planet" },
    { id: OVERWORLD_DIM, name: "Earth", icon: "Blue Planet" }
  ],
  "rp:rocket_earth": [
    { id: OVERWORLD_DIM, name: "Earth", icon: "Blue Planet" }
  ]
};

function msg(player, text) {
  player.onScreenDisplay.setActionBar(text);
}

function run(dim, cmd) {
  dim.runCommandAsync(cmd).catch(() => {});
}

function platformBounds() {
  const c = PLATFORM_CENTER;
  return {
    x1: c.x - PLATFORM_RADIUS, x2: c.x + PLATFORM_RADIUS,
    z1: c.z - PLATFORM_RADIUS, z2: c.z + PLATFORM_RADIUS
  };
}

function inPlatform(x, z) {
  const b = platformBounds();
  return x >= b.x1 && x <= b.x2 && z >= b.z1 && z <= b.z2;
}

function planetPadLocation(dimId) {
  return {
    x: PLATFORM_CENTER.x + 0.5,
    y: PLATFORM_Y + 2.02,
    z: PLATFORM_CENTER.z + 0.5,
    dimensionId: dimId
  };
}

function earthLandingLocation(player) {
  const hx = world.getDynamicProperty("rp:home_x");
  const hy = world.getDynamicProperty("rp:home_y");
  const hz = world.getDynamicProperty("rp:home_z");
  if (hx !== undefined) {
    return { x: hx + 0.5, y: hy + 1.02, z: hz + 0.5, dimensionId: OVERWORLD_DIM };
  }
  try {
    const s = world.getDefaultSpawnLocation();
    return { x: s.x + 0.5, y: s.y + 2, z: s.z + 0.5, dimensionId: OVERWORLD_DIM };
  } catch (e) {
    return { x: 0.5, y: 100, z: 0.5, dimensionId: OVERWORLD_DIM };
  }
}

function isBuilt(key) {
  return world.getDynamicProperty(key) === true;
}

function buildVillage(dim, vx, vz, index) {
  const y = PLATFORM_Y;
  const top = y + 20;
  run(dim, `fill ${vx - 2} ${y + 1} ${vz - 2} ${vx + 2} ${top} ${vz + 2} rp:moon_stone`);
  run(dim, `fill ${vx - 1} ${y + 1} ${vz - 1} ${vx + 1} ${top - 1} ${vz + 1} air`);
  run(dim, `setblock ${vx} ${y + 1} ${vz + 2} air`);
  run(dim, `setblock ${vx} ${y + 2} ${vz + 2} air`);
  run(dim, `fill ${vx - 2} ${top + 1} ${vz - 2} ${vx + 2} ${top + 1} ${vz + 2} rp:moon_stone`);
  run(dim, `fill ${vx - 1} ${top + 1} ${vz - 1} ${vx + 1} ${top + 1} ${vz + 1} minecraft:glowstone`);
  run(dim, `setblock ${vx - 2} ${y + 3} ${vz - 2} minecraft:glowstone`);
  run(dim, `setblock ${vx + 2} ${y + 3} ${vz - 2} minecraft:glowstone`);
  const cy = y - 20;
  run(dim, `fill ${vx - 3} ${cy} ${vz - 3} ${vx + 3} ${cy + 5} ${vz + 3} rp:moon_stone`);
  run(dim, `fill ${vx - 2} ${cy + 1} ${vz - 2} ${vx + 2} ${cy + 4} ${vz + 2} air`);
  run(dim, `setblock ${vx - 2} ${cy + 4} ${vz - 2} minecraft:glowstone`);
  run(dim, `setblock ${vx + 2} ${cy + 4} ${vz + 2} minecraft:glowstone`);
  run(dim, `fill ${vx} ${cy + 1} ${vz} ${vx} ${y} ${vz} air`);
  run(dim, `setblock ${vx} ${cy + 1} ${vz} minecraft:slime`);
  world.setDynamicProperty(`rp:village${index}_x`, vx);
  world.setDynamicProperty(`rp:village${index}_z`, vz);
  world.setDynamicProperty(`rp:village${index}_y`, cy + 1);
  world.setDynamicProperty(`rp:village${index}_spawned`, false);
  world.setDynamicProperty(`rp:village${index}_seen`, false);
}

function buildFlatPlanet(dim, key, stone, dust, mobTypes) {
  if (isBuilt(key)) return;
  const b = platformBounds();
  const y = PLATFORM_Y;
  for (const [qx1, qx2] of [[b.x1, 199], [200, b.x2]]) {
    for (const [qz1, qz2] of [[b.z1, 199], [200, b.z2]]) {
      run(dim, `fill ${qx1} ${y} ${qz1} ${qx2} ${y} ${qz2} rp:${stone}`);
      run(dim, `fill ${qx1} ${y + 1} ${qz1} ${qx2} ${y + 1} ${qz2} rp:${dust}`);
    }
  }
  run(dim, `fill ${PLATFORM_CENTER.x - 1} ${y + 1} ${PLATFORM_CENTER.z - 1} ${PLATFORM_CENTER.x + 1} ${y + 1} ${PLATFORM_CENTER.z + 1} rp:launch_pad`);
  run(dim, `setblock ${PLATFORM_CENTER.x + 2} ${y + 2} ${PLATFORM_CENTER.z + 2} minecraft:glowstone`);
  const c = PLATFORM_CENTER;
  for (let i = 0; i < 7; i++) {
    const cx = c.x + Math.floor((Math.random() - 0.5) * (PLATFORM_RADIUS - 10));
    const cz = c.z + Math.floor((Math.random() - 0.5) * (PLATFORM_RADIUS - 10));
    if (Math.abs(cx - c.x) < 6 && Math.abs(cz - c.z) < 6) continue;
    run(dim, `fill ${cx - 3} ${y + 1} ${cz - 3} ${cx + 3} ${y + 1} ${cz + 3} rp:${stone}`);
    run(dim, `fill ${cx - 2} ${y + 1} ${cz - 2} ${cx + 2} ${y + 1} ${cz + 2} air`);
  }
  for (let i = 0; i < 5; i++) {
    const cx = c.x + Math.floor((Math.random() - 0.5) * (PLATFORM_RADIUS - 12));
    const cz = c.z + Math.floor((Math.random() - 0.5) * (PLATFORM_RADIUS - 12));
    const type = mobTypes[Math.floor(Math.random() * mobTypes.length)];
    run(dim, `summon rp:${type} ${cx + 0.5} ${y + 2} ${cz + 0.5}`);
  }
  if (stone === "moon_stone") {
    for (let v = 1; v <= 2; v++) {
      const ang = Math.random() * Math.PI * 2;
      const r = 25 + Math.random() * 40;
      const vx = c.x + Math.floor(Math.cos(ang) * r);
      const vz = c.z + Math.floor(Math.sin(ang) * r);
      buildVillage(dim, vx, vz, v);
    }
  }
  world.setDynamicProperty(key, true);
}

function ensurePlanetBuilt(dimId) {
  const dim = world.getDimension(dimId);
  if (dimId === MOON_DIM) {
    buildFlatPlanet(dim, "rp:moon_built_v2", "moon_stone", "moon_dust", ["moon_crawler", "moon_wisp"]);
    // Remove the End's exit-portal beacon (the purple light column) and
    // force-load the area so the purge always works.
    run(dim, `fill -8 54 -8 8 80 8 air`);
    if (world.getDynamicProperty("rp:ta_purge") !== true) {
      world.setDynamicProperty("rp:ta_purge", true);
      run(dim, `tickingarea add circle 0 60 0 4 rp_purge`);
    }
  } else if (dimId === MARS_DIM) {
    buildFlatPlanet(dim, "rp:mars_built_v2", "mars_stone", "mars_dust", ["mars_scorcher", "dust_stalker"]);
    // Carve away Nether terrain above and around the Mars platform so it
    // reads as an open red desert instead of a cave in the Nether.
    // Fewer, bigger fills (respecting the 32768-block command limit) make
    // first arrival much faster.
    for (let y = 64; y <= 88; y += 4) {
      const y2 = Math.min(y + 3, 88);
      run(dim, `fill 120 ${y} 120 200 ${y2} 200 air`);
      run(dim, `fill 201 ${y} 120 280 ${y2} 200 air`);
      run(dim, `fill 120 ${y} 201 200 ${y2} 280 air`);
      run(dim, `fill 201 ${y} 201 280 ${y2} 280 air`);
      run(dim, `fill 104 ${y} 104 296 ${y2} 119 air`);
      run(dim, `fill 104 ${y} 280 296 ${y2} 295 air`);
      run(dim, `fill 104 ${y} 120 119 ${y2} 279 air`);
      run(dim, `fill 280 ${y} 120 295 ${y2} 279 air`);
    }
  }
  return dim;
}

function lookAngles(from, to) {
  const dx = to.x - from.x, dy = to.y - from.y, dz = to.z - from.z;
  const horiz = Math.sqrt(dx * dx + dz * dz);
  const yaw = (Math.atan2(-dx, dz) * 180) / Math.PI;
  const pitch = (-Math.atan2(dy, horiz) * 180) / Math.PI;
  return { yaw: yaw.toFixed(1), pitch: pitch.toFixed(1) };
}

function onLaunchPad(player) {
  const dim = player.dimension;
  const loc = player.location;
  const bx = Math.floor(loc.x), bz = Math.floor(loc.z);
  // Scan a few Y candidates and the 3x3 area around the player's feet so
  // position rounding, sneaking, or standing on the pad edge can't break
  // launch-pad detection.
  const yCands = [Math.round(loc.y) - 1, Math.floor(loc.y) - 1, Math.floor(loc.y)];
  const seen = new Set();
  for (const py of yCands) {
    for (let dx = -1; dx <= 1; dx++) {
      for (let dz = -1; dz <= 1; dz++) {
        const p = { x: bx + dx, y: py, z: bz + dz };
        const key = p.x + "," + p.y + "," + p.z;
        if (seen.has(key)) continue;
        seen.add(key);
        try {
          const b = dim.getBlock(p);
          if (b && b.typeId === "rp:launch_pad") return p;
        } catch (e) {}
      }
    }
  }
  return null;
}

function showRocketMenu(player, itemId) {
  const pad = onLaunchPad(player);
  if (!pad) {
    msg(player, "§cYou must stand on a Launch Pad to fly the rocket!");
    return;
  }
  const dests = DESTINATIONS[itemId] || [];
  const form = new ActionFormData()
    .title("Rocket Menu")
    .body(`§7Destination options for this rocket:\n§8(rockets can only reach the worlds they are built for)`);
  for (const d of dests) form.button(`${d.name}\n${d.icon}`);
  system.runTimeout(() => {
    form.show(player).then((response) => {
      if (response.canceled || response.selection === undefined) return;
      const dest = dests[response.selection];
      doLaunch(player, itemId, dest);
    });
  }, 1);
}

function waitForGround(player, dim, landing, cb, tries) {
  tries = tries || 0;
  let ready = false;
  try {
    const b = dim.getBlock({ x: Math.floor(landing.x), y: Math.floor(landing.y) - 1, z: Math.floor(landing.z) });
    ready = !!(b && b.typeId === "rp:launch_pad");
  } catch (e) {}
  if (ready || tries > 300) {
    cb();
    return;
  }
  if (tries % 4 === 0) msg(player, "\u00a77Preparing the planet's surface...");
  system.runTimeout(() => waitForGround(player, dim, landing, cb, tries + 1), 10);
}

function doLaunch(player, itemId, dest) {
  const dim = player.dimension;
  const pad = onLaunchPad(player);
  if (!pad) {
    msg(player, "§cYou must stand on a Launch Pad to fly the rocket!");
    return;
  }
  if (dim.id === OVERWORLD_DIM) {
    world.setDynamicProperty("rp:home_x", pad.x);
    world.setDynamicProperty("rp:home_y", pad.y);
    world.setDynamicProperty("rp:home_z", pad.z);
  }
  // Start building the destination right away: first visits queue hundreds
  // of fill commands, and the ~10 second launch cinematic is the perfect
  // time to process them. By "Orbit achieved!" the planet is usually done.
  const destDim = ensurePlanetBuilt(dest.id);
  const px = pad.x + 0.5, py = pad.y + 1, pz = pad.z + 0.5;
  const cam = { x: px + 14, y: py + 2, z: pz + 8 };
  const a = lookAngles(cam, { x: px, y: py + 3, z: pz });
  const playerDim = player.dimension;

  run(playerDim, `camera @a[name="${player.name}"] set minecraft:free ease 1 linear pos ${cam.x} ${cam.y} ${cam.z} rot ${a.pitch} ${a.yaw}`);
  msg(player, "§eT-minus 3...");
  run(playerDim, `particle minecraft:huge_explosion_emitter ${px} ${py} ${pz}`);
  run(playerDim, `particle minecraft:lava_particle ${px} ${py + 0.5} ${pz}`);

  let rocket;
  try {
    rocket = playerDim.spawnEntity("rp:rocket", { x: px, y: py - 0.5, z: pz });
  } catch (e) {
    rocket = null;
  }

  system.runTimeout(() => msg(player, "§eT-minus 2..."), 20);
  system.runTimeout(() => msg(player, "§eT-minus 1..."), 40);

  system.runTimeout(() => {
    msg(player, "§c§lLIFTOFF!");
    let h = 0;
    let rocketAlive = true;
    let finished = false;
    let rise;
    const ring = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]];
    // Ends the launch scene: fades the rocket out (no fake explosion),
    // pans the camera up to the sky and prepares the destination.
    const finish = () => {
      if (finished) return;
      finished = true;
      system.clearRun(rise);
      try {
        if (rocket) rocket.remove();
      } catch (e) {}
      run(playerDim, `particle minecraft:basic_smoke_particle ${px} ${py + 42} ${pz}`);
      run(playerDim, `camera @a[name="${player.name}"] set minecraft:free ease 3 linear pos ${cam.x} ${cam.y} ${cam.z} rot -35 ${a.yaw}`);
      msg(player, "\u00a7bOrbit achieved!");
      player.runCommandAsync(`clear @s ${itemId} 0 1`).catch(() => {});
      let landing;
      if (dest.id === OVERWORLD_DIM) {
        landing = earthLandingLocation(player);
      } else {
        landing = planetPadLocation(dest.id);
      }
      const arrive = () => {
        player.teleport({ x: landing.x, y: landing.y, z: landing.z }, { dimension: destDim });
        run(destDim, `camera @a[name="${player.name}"] clear`);
        run(playerDim, `camera @a[name="${player.name}"] clear`);
        msg(player, `\u00a7aWelcome to ${dest.name}!`);
        if (dest.id === OVERWORLD_DIM && hx0(player)) msg(player, "\u00a77You landed back on your launch pad.");
        if (dest.id === MOON_DIM) msg(player, "\u00a77Look for the glowing towers - Moon Villagers live below them...");
        if (dest.id === MARS_DIM) msg(player, "\u00a77Watch out for Scorchers! Craft a Space Suit before exploring.");
      };
      if (dest.id === OVERWORLD_DIM) {
        system.runTimeout(arrive, 10);
      } else {
        // First visit: the planet surface is built with queued fill commands,
        // so wait until the ground under the landing pad really exists -
        // otherwise the player arrives over the void.
        waitForGround(player, destDim, landing, arrive);
      }
    };
    rise = system.runInterval(() => {
      if (h > 44) {
        finish();
        return;
      }
      h += 0.8;
      try {
        if (rocket) rocket.teleport({ x: px, y: py - 0.5 + h, z: pz }, { dimension: playerDim });
      } catch (e) {
        rocketAlive = false;
      }
      if (rocketAlive) {
        for (const [ox, oz] of ring) {
          run(playerDim, `particle minecraft:basic_flame_particle ${px + ox * 1.2} ${py + h - 2} ${pz + oz * 1.2}`);
        }
        run(playerDim, `particle minecraft:basic_flame_particle ${px} ${py + h - 1} ${pz}`);
        run(playerDim, `particle minecraft:basic_smoke_particle ${px + 0.8} ${py + h - 2.5} ${pz}`);
        run(playerDim, `particle minecraft:basic_smoke_particle ${px - 0.8} ${py + h - 2.5} ${pz}`);
        run(playerDim, `particle minecraft:basic_smoke_particle ${px} ${py + h - 3} ${pz + 0.8}`);
        run(playerDim, `particle minecraft:basic_smoke_particle ${px} ${py + h - 3} ${pz - 0.8}`);
        if (h < 6) {
          run(playerDim, `particle minecraft:huge_explosion_emitter ${px} ${py + 0.5} ${pz}`);
          run(playerDim, `particle minecraft:lava_particle ${px + 1} ${py + 0.5} ${pz}`);
          run(playerDim, `particle minecraft:lava_particle ${px - 1} ${py + 0.5} ${pz}`);
        }
        const t = lookAngles(cam, { x: px, y: py + h + 2, z: pz });
        run(playerDim, `camera @a[name="${player.name}"] set minecraft:free pos ${cam.x} ${cam.y} ${cam.z} rot ${t.pitch} ${t.yaw}`);
      }
    }, 2);

    // Safety: make sure the launch scene always finishes even if
    // the rise loop is interrupted.
    system.runTimeout(finish, 400);
  }, 60);
}

function hx0(player) {
  return world.getDynamicProperty("rp:home_x") !== undefined;
}

function compassDirection(dx, dz) {
  const angle = ((Math.atan2(dx, -dz) * 180) / Math.PI + 360) % 360;
  const dirs = ["North", "North-East", "East", "South-East", "South", "South-West", "West", "North-West"];
  return dirs[Math.round(angle / 45) % 8];
}

function buildLair(dim) {
  const c = PLATFORM_CENTER;
  const lx = c.x + Math.floor((Math.random() - 0.5) * 60);
  const lz = c.z + Math.floor((Math.random() - 0.5) * 60);
  const y = 30;
  run(dim, `fill ${lx - 6} ${y} ${lz - 6} ${lx + 6} ${y} ${lz + 6} rp:boss_brick`);
  run(dim, `fill ${lx - 6} ${y + 1} ${lz - 6} ${lx + 6} ${y + 5} ${lz + 6} rp:boss_brick`);
  run(dim, `fill ${lx - 5} ${y + 1} ${lz - 5} ${lx + 5} ${y + 4} ${lz + 5} air`);
  run(dim, `setblock ${lx} ${y + 5} ${lz} minecraft:glowstone`);
  run(dim, `setblock ${lx - 5} ${y + 5} ${lz - 5} minecraft:glowstone`);
  run(dim, `setblock ${lx + 5} ${y + 5} ${lz + 5} minecraft:glowstone`);
  world.setDynamicProperty("rp:lair_x", lx);
  world.setDynamicProperty("rp:lair_z", lz);
  world.setDynamicProperty("rp:lair_y", y + 1);
  world.setDynamicProperty("rp:boss_spawned", false);
}

function useSensor(player) {
  const dim = player.dimension;
  if (dim.id !== MOON_DIM) {
    msg(player, "§cThe Boss Sensor only works on the Moon.");
    return;
  }
  if (world.getDynamicProperty("rp:lair_x") === undefined) {
    buildLair(dim);
  }
  const lx = world.getDynamicProperty("rp:lair_x");
  const lz = world.getDynamicProperty("rp:lair_z");
  const ly = world.getDynamicProperty("rp:lair_y");
  const loc = player.location;
  const dx = lx - loc.x, dz = lz - loc.z;
  const dist = Math.floor(Math.sqrt(dx * dx + dz * dz));
  const dir = compassDirection(dx, dz);
  msg(player, `§d Lair signal: §f${dist}m ${dir} §7(at ${lx}, ${ly}, ${lz}) §8- dig down!`);
  if (dist < 30) msg(player, "§cSignal very strong - dig straight down here!");
}

function trySpawnBoss() {
  const lx = world.getDynamicProperty("rp:lair_x");
  if (lx === undefined) return;
  const lz = world.getDynamicProperty("rp:lair_z");
  const ly = world.getDynamicProperty("rp:lair_y");
  if (world.getDynamicProperty("rp:boss_spawned") === true) return;
  const dim = world.getDimension(MOON_DIM);
  for (const p of world.getAllPlayers()) {
    if (p.dimension.id !== MOON_DIM) continue;
    const l = p.location;
    const d = Math.sqrt((l.x - lx) ** 2 + (l.z - lz) ** 2);
    if (d < 24 && Math.abs(l.y - ly) < 10) {
      world.setDynamicProperty("rp:boss_spawned", true);
      dim.spawnEntity("rp:cosmic_overlord", { x: lx + 0.5, y: ly, z: lz + 0.5 }).catch(() => {});
      p.sendMessage("§4§lTHE COSMIC OVERLORD HAS AWAKENED!");
      run(p.dimension, `playsound mob.enderdragon.growl @a[name="${p.name}"]`);
    }
  }
}

function giveCosmicLoot(player) {
  run(player, "give @s rp:cosmic_helmet 1");
  run(player, "give @s rp:cosmic_chestplate 1");
  run(player, "give @s rp:cosmic_leggings 1");
  run(player, "give @s rp:cosmic_boots 1");
  run(player, "give @s rp:cosmic_blade 1");
  run(player, "give @s minecraft:golden_apple 5");
}

function guideForm(player, section) {
  const forms = {
    main: () => {
      const f = new ActionFormData()
        .title("Space Guide Book")
        .body("§7Welcome, astronaut! Pick a chapter:");
      f.button("Planets & Rockets");
      f.button("Mobs & Villages");
      f.button("The Final Boss");
      f.button("Crafting & Gear");
      system.runTimeout(() => {
        f.show(player).then((r) => {
          if (r.canceled || r.selection === undefined) return;
          guideForm(player, ["travel", "mobs", "boss", "crafting"][r.selection]);
        });
      }, 1);
    },
    travel: () => {
      new ActionFormData().title("Planets & Rockets")
        .body("§ePlanets:\n§f- The Moon: grey, flat, full of craters\n- Mars: red and dangerous\n\n§eRockets (right-click on a Launch Pad):\n§f- Moon Rocket: flies to the Moon\n- Mars Rocket: flies to Mars\n- Earth Rocket: flies home\n\n§7Each rocket opens a menu of the worlds it can reach. You always land back on a launch pad. Craft a Space Suit before visiting Mars!")
        .show(player);
    },
    mobs: () => {
      new ActionFormData().title("Mobs & Villages")
        .body("§eThe Moon:\n§f- Moon Crawler: fast 8-legged hunter\n- Moon Wisp: floating stalker\n- Moon Villagers: live underground below tall glowing towers - raid them for iron, gold and emeralds!\n\n§eMars:\n§f- Mars Scorcher: fire imp, hits hard\n- Dust Stalker: very fast")
        .show(player);
    },
    boss: () => {
      new ActionFormData().title("The Final Boss")
        .body("§eThe Cosmic Overlord:\n§f- Craft a Boss Sensor (4 gold, 4 eyes of ender, 1 compass)\n- Use it on the Moon: it points to a hidden lair underground\n- Dig down at the marked spot and defeat the Overlord (400 HP!)\n- Reward: the full Cosmic Armour set + the Cosmic Blade - the best gear in the game!")
        .show(player);
    },
    crafting: () => {
      new ActionFormData().title("Crafting & Gear")
        .body("§eRecipes:\n§f- Launch Pad x3: 4 iron, 4 smooth stone, 1 redstone\n- Rockets: iron block + blaze rod + dye (lapis=moon, red=mars, lime=earth)\n- Rover Kit: 6 iron, 1 black wool, 1 redstone block\n- Space Suits: iron + dye - white=Moon, orange=Mars, black=Void (search 'Space Suit' in creative!)\n- Boss Sensor: 4 gold, 4 eyes of ender, 1 compass\n\n§7Wear the Space Helmet on planets - without it you slowly freeze!")
        .show(player);
    }
  };
  (forms[section] || forms.main)();
}

const SUIT_HELMETS = [
  "rp:moon_helmet",
  "rp:mars_helmet",
  "rp:void_helmet"
];

function wearingSpaceHelmet(player) {
  try {
    const eq = player.getComponent("minecraft:equippable");
    if (!eq) return true;
    const item = eq.getEquipment("Head");
    return item && SUIT_HELMETS.includes(item.typeId);
  } catch (e) {
    return true;
  }
}

const lastUseTime = new Map();

function shouldHandleUse(player) {
  const now = Date.now();
  const last = lastUseTime.get(player.id) || 0;
  if (now - last < 500) return false;
  lastUseTime.set(player.id, now);
  return true;
}

function handleItemUse(ev) {
  const player = ev.source;
  if (!player || player.typeId !== "minecraft:player") return;
  if (!ev.itemStack || !shouldHandleUse(player)) return;
  const item = ev.itemStack.typeId;
  if (DESTINATIONS[item]) {
    showRocketMenu(player, item);
  } else if (item === "rp:rover_kit") {
    const loc = player.location;
    const dir = player.getViewDirection();
    const spawn = { x: loc.x + dir.x * 3, y: loc.y + 0.5, z: loc.z + dir.z * 3 };
    try {
      player.dimension.spawnEntity("rp:rover", spawn);
      player.runCommandAsync("clear @s rp:rover_kit 0 1").catch(() => {});
      msg(player, "§aRover deployed! Ride it like a horse.");
    } catch (e) {
      msg(player, "§cCannot deploy the rover here.");
    }
  } else if (item === "rp:boss_sensor") {
    useSensor(player);
  } else if (item === "rp:guide_book") {
    guideForm(player, "main");
  }
}

// itemUse fires when using the item in the air; itemUseOn fires when using it
// while aiming at a block - e.g. looking down at the launch pad you stand on.
// Listen to BOTH so the rocket menu always opens.
world.afterEvents.itemUse.subscribe(handleItemUse);
try {
  world.afterEvents.itemUseOn.subscribe(handleItemUse);
} catch (e) {
  console.warn("[Rocket Planets] itemUseOn not available: " + e);
}

world.afterEvents.entityDie.subscribe((ev) => {
  const dead = ev.deadEntity;
  if (dead.typeId !== "rp:cosmic_overlord") return;
  const dim = dead.dimension;
  const killer = ev.damageSource?.damagingEntity;
  const loc = dead.location;
  run(dim, `particle minecraft:huge_explosion_emitter ${loc.x} ${loc.y + 2} ${loc.z}`);
  for (const p of world.getAllPlayers()) {
    if (p.dimension.id !== dim.id) continue;
    if (killer && p.id === killer.id) {
      giveCosmicLoot(p);
      p.sendMessage("§6§lVICTORY! §r§eThe Cosmic Overlord dropped the §dfull Cosmic Armour set§e and the §dCosmic Blade§e!");
      run(p.dimension, `playsound random.levelup @a[name="${p.name}"]`);
    } else {
      p.sendMessage(`§e${killer && killer.name ? killer.name : "A hero"} defeated the Cosmic Overlord!`);
    }
  }
  system.runTimeout(() => {
    world.setDynamicProperty("rp:boss_spawned", false);
  }, 20 * 120);
});

world.afterEvents.playerSpawn.subscribe((ev) => {
  const player = ev.player;
  // Build both planets in the background as soon as anyone spawns, so the
  // first rocket launch has no wait at all. One-time flags inside
  // ensurePlanetBuilt make repeated calls do nothing.
  ensurePlanetBuilt(MOON_DIM);
  ensurePlanetBuilt(MARS_DIM);
  if (!ev.initialSpawn) return;
  const key = `rp:book_${player.id}`;
  if (world.getDynamicProperty(key) !== true) {
    world.setDynamicProperty(key, true);
    player.runCommandAsync("give @s rp:guide_book 1").then(() => {
      player.sendMessage("§bYou received a §fSpace Guide Book§b! Right-click it to learn everything about space travel.");
    }).catch(() => {
      world.setDynamicProperty(key, false);
    });
  } else {
    // Fallback: if the flag exists but the book is missing from the inventory,
    // give a replacement on join.
    try {
      const inv = player.getComponent("minecraft:inventory");
      if (inv && inv.container) {
        let hasBook = false;
        for (let i = 0; i < inv.container.size; i++) {
          const it = inv.container.getItem(i);
          if (it && it.typeId === "rp:guide_book") {
            hasBook = true;
            break;
          }
        }
        if (!hasBook) player.runCommandAsync("give @s rp:guide_book 1").catch(() => {});
      }
    } catch (e) {}
  }
  player.sendMessage("§b§lROCKET PLANETS §r§7- Stand on a Launch Pad and right-click a rocket to open the travel menu!");
});

system.runInterval(() => {
  for (const p of world.getAllPlayers()) {
    if (p.dimension.id === MOON_DIM || p.dimension.id === MARS_DIM) {
      const l = p.location;
      if (l.y < PLATFORM_Y - 50) {
        p.teleport({ x: PLATFORM_CENTER.x + 0.5, y: PLATFORM_Y + 3, z: PLATFORM_CENTER.z + 0.5 }, { dimension: p.dimension });
        p.sendMessage("§cEmergency tractor beam! You fell off the planet.");
      }
      if (!wearingSpaceHelmet(p) && l.y > PLATFORM_Y - 50) {
        try {
          const hp = p.getComponent("minecraft:health");
          if (hp && hp.currentValue > 2) {
            p.applyDamage(1);
            msg(p, "§bYou are freezing! Wear a space suit helmet (moon / mars / void)!");
          }
        } catch (e) {}
      }
      // No sunlight in these dimensions - keep planets brightly lit with a
      // seamless night-vision refresh (no particles).
      run(p.dimension, `effect @a[name="${p.name}"] night_vision 12 0 true`);
    }
  }
  const endDim = world.getDimension(MOON_DIM);
  for (const e of endDim.getEntities({ type: "minecraft:ender_dragon" })) {
    e.remove();
  }
  // Purge the End's exit-portal beacon (the purple light column) so the
  // Moon's sky stays clean.
  run(endDim, `fill -8 54 -8 8 80 8 air`);
}, 60);

let planetsPrebuilt = false;
system.runInterval(() => {
  if (!planetsPrebuilt) {
    planetsPrebuilt = true;
    ensurePlanetBuilt(MOON_DIM);
    ensurePlanetBuilt(MARS_DIM);
  }
  trySpawnBoss();
  if (world.getDynamicProperty("rp:lair_x") === undefined) {
    for (const p of world.getAllPlayers()) {
      if (p.dimension.id === MOON_DIM) {
        buildLair(world.getDimension(MOON_DIM));
        break;
      }
    }
  }
  for (let v = 1; v <= 2; v++) {
    const vx = world.getDynamicProperty(`rp:village${v}_x`);
    if (vx === undefined) continue;
    const vz = world.getDynamicProperty(`rp:village${v}_z`);
    const vy = world.getDynamicProperty(`rp:village${v}_y`);
    if (world.getDynamicProperty(`rp:village${v}_spawned`) === true) continue;
    for (const p of world.getAllPlayers()) {
      if (p.dimension.id !== MOON_DIM) continue;
      const l = p.location;
      const d = Math.sqrt((l.x - vx) ** 2 + (l.z - vz) ** 2);
      if (d < 20 && Math.abs(l.y - vy) < 8) {
        world.setDynamicProperty(`rp:village${v}_spawned`, true);
        const dim = world.getDimension(MOON_DIM);
        for (let i = 0; i < 3; i++) {
          run(dim, `summon rp:moon_villager ${vx + 0.5 + i - 1} ${vy} ${vz + 0.5}`);
        }
        p.sendMessage("§e§lMOON VILLAGE! §r§7The Moon Villagers guard their treasure below the tower...");
        run(p.dimension, `playsound mob.villager.idle @a[name="${p.name}"]`);
      }
    }
  }
}, 30);

system.runInterval(() => {
  for (const p of world.getAllPlayers()) {
    if (p.dimension.id === MOON_DIM || p.dimension.id === MARS_DIM) {
      const isMoon = p.dimension.id === MOON_DIM;
      const types = isMoon ? ["moon_crawler", "moon_wisp"] : ["mars_scorcher", "dust_stalker"];
      const typeId = isMoon ? "rp:moon_crawler" : "rp:mars_scorcher";
      let count = 0;
      try {
        count = p.dimension.getEntities({ location: p.location, maxDistance: 48, type: typeId }).length;
      } catch (e) {
        count = 0;
      }
      if (count < 6) {
        const ang = Math.random() * Math.PI * 2;
        const r = 14 + Math.random() * 18;
        const x = Math.floor(p.location.x + Math.cos(ang) * r);
        const z = Math.floor(p.location.z + Math.sin(ang) * r);
        if (inPlatform(x, z)) {
          const type = types[Math.floor(Math.random() * types.length)];
          run(p.dimension, `summon rp:${type} ${x + 0.5} ${PLATFORM_Y + 2} ${z + 0.5}`);
        }
      }
    }
  }
}, 400);

console.warn("[My Rocket Planets] script v4 loaded");
