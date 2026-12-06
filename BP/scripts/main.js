import { world, system } from "@minecraft/server";

const MOON_DIM = "the_end";
const MARS_DIM = "nether";
const OVERWORLD_DIM = "overworld";
const PLATFORM_CENTER = { x: 200, z: 200 };
const PLATFORM_RADIUS = 80;
const PLATFORM_Y = 62;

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

function isBuilt(dim, key) {
  return world.getDynamicProperty(key) === true;
}

function buildFlatPlanet(dim, key, stone, dust, mobTypes) {
  if (isBuilt(dim, key)) return;
  const b = platformBounds();
  const y = PLATFORM_Y;
  for (const [qx1, qx2] of [[b.x1, 199], [200, b.x2]]) {
    for (const [qz1, qz2] of [[b.z1, 199], [200, b.z2]]) {
      run(dim, `fill ${qx1} ${y} ${qz1} ${qx2} ${y} ${qz2} rp:${stone}`);
      run(dim, `fill ${qx1} ${y + 1} ${qz1} ${qx2} ${y + 1} ${qz2} rp:${dust}`);
    }
  }
  const c = PLATFORM_CENTER;
  for (let i = 0; i < 7; i++) {
    const cx = c.x + Math.floor((Math.random() - 0.5) * (PLATFORM_RADIUS - 10));
    const cz = c.z + Math.floor((Math.random() - 0.5) * (PLATFORM_RADIUS - 10));
    run(dim, `fill ${cx - 3} ${y + 1} ${cz - 3} ${cx + 3} ${y + 1} ${cz + 3} rp:${stone}`);
    run(dim, `fill ${cx - 2} ${y + 1} ${cz - 2} ${cx + 2} ${y + 1} ${cz + 2} air`);
  }
  for (let i = 0; i < 5; i++) {
    const cx = c.x + Math.floor((Math.random() - 0.5) * (PLATFORM_RADIUS - 12));
    const cz = c.z + Math.floor((Math.random() - 0.5) * (PLATFORM_RADIUS - 12));
    const type = mobTypes[Math.floor(Math.random() * mobTypes.length)];
    run(dim, `summon rp:${type} ${cx + 0.5} ${y + 2} ${cz + 0.5}`);
  }
  world.setDynamicProperty(key, true);
}

function destinationFor(dimId) {
  if (dimId === OVERWORLD_DIM) return { dimId: MOON_DIM, name: "The Moon" };
  if (dimId === MOON_DIM) return { dimId: MARS_DIM, name: "Mars" };
  return { dimId: OVERWORLD_DIM, name: "Earth" };
}

function launchTargetDimension(dimId) {
  const d = world.getDimension(destinationFor(dimId).dimId);
  return d;
}

function lookAngles(from, to) {
  const dx = to.x - from.x, dy = to.y - from.y, dz = to.z - from.z;
  const horiz = Math.sqrt(dx * dx + dz * dz);
  const yaw = (Math.atan2(-dx, dz) * 180) / Math.PI;
  const pitch = (-Math.atan2(dy, horiz) * 180) / Math.PI;
  return { yaw: yaw.toFixed(1), pitch: pitch.toFixed(1) };
}

function doLaunch(player) {
  const dim = player.dimension;
  const loc = player.location;
  const below = { x: Math.floor(loc.x), y: Math.floor(loc.y) - 1, z: Math.floor(loc.z) };
  let padBlock;
  try {
    padBlock = dim.getBlock(below);
  } catch (e) {
    return;
  }
  if (!padBlock || padBlock.typeId !== "rp:launch_pad") {
    msg(player, "§cYou must stand on a Launch Pad to fly the rocket!");
    return;
  }
  const dest = destinationFor(dim.id);
  const px = loc.x, py = loc.y, pz = loc.z;
  const cam = { x: px + 14, y: py + 3, z: pz + 8 };
  const target = { x: px, y: py + 3, z: pz };
  const a = lookAngles(cam, target);
  const playerDim = player.dimension;

  run(playerDim, `camera @a[name="${player.name}"] set minecraft:free ease 1 linear pos ${cam.x} ${cam.y} ${cam.z} rot ${a.pitch} ${a.yaw}`);
  msg(player, "§eT-minus 3...");
  run(playerDim, `particle minecraft:huge_explosion_emitter ${px} ${py + 1} ${pz}`);

  let rocket;
  try {
    rocket = playerDim.spawnEntity("rp:rocket", { x: px, y: py + 0.5, z: pz });
  } catch (e) {
    rocket = null;
  }

  system.runTimeout(() => msg(player, "§eT-minus 2..."), 20);
  system.runTimeout(() => msg(player, "§eT-minus 1..."), 40);

  system.runTimeout(() => {
    msg(player, "§c§lLIFTOFF!");
    let h = 0;
    let rocketAlive = true;
    const rise = system.runInterval(() => {
      if (h > 44) {
        system.clearRun(rise);
        return;
      }
      h += 0.8;
      try {
        rocket.teleport({ x: px, y: py + 0.5 + h, z: pz }, { dimension: playerDim });
      } catch (e) {
        rocketAlive = false;
      }
      if (rocketAlive) {
        run(playerDim, `particle minecraft:basic_flame_particle ${px} ${py + h} ${pz}`);
        run(playerDim, `particle minecraft:basic_smoke_particle ${px + 0.5} ${py + h - 1} ${pz}`);
        run(playerDim, `particle minecraft:basic_smoke_particle ${px - 0.5} ${py + h - 1} ${pz}`);
        const t = lookAngles(cam, { x: px, y: py + h + 2, z: pz });
        run(playerDim, `camera @a[name="${player.name}"] set minecraft:free pos ${cam.x} ${cam.y} ${cam.z} rot ${t.pitch} ${t.yaw}`);
      }
    }, 2);

    system.runTimeout(() => {
      system.clearRun(rise);
      try {
        rocket.remove();
      } catch (e) {}
      run(playerDim, `particle minecraft:huge_explosion_emitter ${px} ${py + 40} ${pz}`);
      player.runCommandAsync("clear @s rp:rocket 0 1").catch(() => {});
      const destDim = launchTargetDimension(dim.id);
      if (dest.dimId === MOON_DIM) {
        buildFlatPlanet(destDim, "rp:moon_built", "moon_stone", "moon_dust", ["moon_crawler", "moon_wisp"]);
      } else if (dest.dimId === MARS_DIM) {
        buildFlatPlanet(destDim, "rp:mars_built", "mars_stone", "mars_dust", ["mars_scorcher", "dust_stalker"]);
      }
      if (dest.dimId === OVERWORLD_DIM) {
        player.teleport({ x: 0.5, y: 100, z: 0.5 }, { dimension: destDim });
      } else {
        player.teleport({ x: PLATFORM_CENTER.x + 0.5, y: PLATFORM_Y + 2.5, z: PLATFORM_CENTER.z + 0.5 }, { dimension: destDim });
      }
      run(playerDim, `camera @a[name="${player.name}"] clear`);
      msg(player, `§aWelcome to ${dest.name}!`);
      if (dest.dimId === MOON_DIM) msg(player, "§7Use the §dBoss Sensor§7 to find the underground lair...");
    }, 150);
  }, 60);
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
  msg(player, `§d📡 Lair signal: §f${dist}m ${dir} §7(at ${lx}, ${ly}, ${lz}) §8- dig down!`);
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

world.afterEvents.itemUse.subscribe((ev) => {
  const player = ev.source;
  if (!player || player.typeId !== "minecraft:player") return;
  const item = ev.itemStack.typeId;
  if (item === "rp:rocket") {
    doLaunch(player);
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
  }
});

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

system.runInterval(() => {
  for (const p of world.getAllPlayers()) {
    if (p.dimension.id === MOON_DIM || p.dimension.id === MARS_DIM) {
      const l = p.location;
      if (l.y < PLATFORM_Y - 50) {
        p.teleport({ x: PLATFORM_CENTER.x + 0.5, y: PLATFORM_Y + 3, z: PLATFORM_CENTER.z + 0.5 }, { dimension: p.dimension });
        p.sendMessage("§cEmergency tractor beam! You fell off the planet.");
      }
    }
  }
  const endDim = world.getDimension(MOON_DIM);
  for (const e of endDim.getEntities({ type: "minecraft:ender_dragon" })) {
    e.remove();
  }
}, 60);

system.runInterval(() => {
  trySpawnBoss();
  const lairX = world.getDynamicProperty("rp:lair_x");
  if (lairX === undefined) {
    for (const p of world.getAllPlayers()) {
      if (p.dimension.id === MOON_DIM) buildLair(world.getDimension(MOON_DIM));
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

world.afterEvents.playerSpawn.subscribe((ev) => {
  if (!ev.initialSpawn) return;
  ev.player.sendMessage("§b§lSPACE ODYSSEY §r§7- Craft a §fRocket§7 + §fLaunch Pad§7 to reach the Moon and Mars!");
  ev.player.sendMessage("§7Moon: §fmoon crawler§7s & §fwisp§7s | Mars: §fscorcher§7s & §fdust stalker§7s");
  ev.player.sendMessage("§7Find the §dunderground boss lair§7 with the §dBoss Sensor§7 to win §dCosmic gear§7!");
});

console.warn("[Space Odyssey] script loaded");
