# Rocket Planets 🚀 (v2)

A Minecraft Bedrock Edition add-on: launch rockets between Earth, the Moon and Mars, drive rovers, fight alien mobs, and defeat the underground final boss for insane cosmic gear.

## Features

- **Planets with their own identity** — the Moon is one single flat landmass of **Moon Stone** and **Moon Dust** with carved craters (no floating islands, no End look). Mars is a rusty flat surface of **Mars Stone** and **Mars Dust**.
- **Three rockets with a travel menu** — craft a **Moon Rocket**, **Mars Rocket** or **Earth Rocket**; right-click it on a **Launch Pad** and a menu shows the worlds that rocket can reach. Each launch plays a T-minus countdown with a side-view camera tracking the rocket through a huge ring of flames, smoke and lava sparks — and you land back on a launch pad at your destination.
- **Craftable rovers** — build a **Rover Kit**, deploy it, and ride and steer it across any planet. Fall-damage immune.
- **Alien mobs on every planet** — Moon Crawlers and floating Moon Wisps on the Moon; Mars Scorchers and fast Dust Stalkers on Mars. They spawn and roam automatically.
- **Boss Sensor** — craft it and use it on the Moon: it points the way (distance, direction, coordinates) to a hidden **Void Brick lair buried underground**.
- **Final boss** — approach the lair and the **Cosmic Overlord** (400 HP, boss bar) awakens.
- **Spacesuits** — craft the **Space Suit** (helmet, chestplate, leggings, boots). Without a Space Helmet on a planet you slowly freeze!
- **Moon Villages** — tall glowstone-topped towers mark underground **Moon Villages** home to **Moon Villagers**. Raid them for iron, gold, emeralds and Moon Dust.
- **Guide Book** — you receive one the first time you spawn (also craftable from a book + compass). Right-click it for chapters on planets, mobs, the boss and crafting.
- **Insane boss loot** — defeat the Cosmic Overlord to receive the full **Cosmic Armour set** (protection 12–16 per piece, 5000 durability) and the **Cosmic Blade** (22 attack damage, 8000 durability), plus golden apples.
- **Void safety** — fall off a planet and an emergency tractor beam pulls you back. Stray ender dragons are automatically cleared from the Moon dimension.

## Installation

1. **First, delete old duplicates**: in Minecraft go to Settings → Storage, delete any "pack.name" / old Rocket Planets packs, then restart Minecraft.
2. Download `RocketPlanets-v4.mcaddon` from this repo (open the file, then use **Download raw file**) and open it — it imports both packs automatically.
3. If the combined file refuses to import, import `RocketPlanets-BP.mcpack` and `RocketPlanets-RP.mcpack` individually instead (import the RP first, then the BP).
3. In your world settings, enable **Rocket Planets BP** (behavior pack) and **Rocket Planets RP** (resource pack).
4. No experimental toggles needed — the script uses the stable Script API (Minecraft 1.21+).

## Crafting recipes

| Item | Recipe |
|------|--------|
| **Launch Pad** ×3 | 4× Iron Ingot, 4× Smooth Stone, 1× Redstone |
| **Classic Rocket** (goes anywhere) | Iron Block + Blaze Rod + Iron Ingot
| **Moon Rocket** | Iron Block + Blaze Rod + Lapis Lazuli |
| **Mars Rocket** | Iron Block + Blaze Rod + Red Dye |
| **Earth Rocket** | Iron Block + Blaze Rod + Lime Dye |
| **Rover Kit** | 6× Iron Ingot, 1× Black Wool, 1× Redstone Block |
| **Planet Suits** | Iron Ingots + matching Dye: Moon Suit (white dye), Mars Suit (orange dye), Void Suit (black dye — strongest) |
| **Boss Sensor** | 4× Gold Ingot, 4× Eye of Ender, 1× Compass |
| **Guide Book** | 1× Book, 1× Compass |

Cosmic gear cannot be crafted — it is only dropped by the Cosmic Overlord.

## How to play

1. You start with a **Space Guide Book** — right-click it for the full manual.
2. Craft a **Launch Pad** and place it, then craft one of the three **Rockets**.
3. Stand on the pad and right-click the rocket — pick a destination from the menu and enjoy the launch!
4. Craft a **Space Suit** before exploring: without a helmet you freeze on other planets.
5. On the Moon, look for the glowing towers (Moon Villages to raid) or craft a **Boss Sensor** and follow its signal.
6. Dig down at the marked spot, defeat the **Cosmic Overlord**, and claim your cosmic gear.

## Project layout

```
BP/  behavior pack (entities, blocks, items, recipes, scripts)
RP/  resource pack (textures, models, lang)
RocketPlanets-v4.mcaddon   both packs zipped for one-click import
RocketPlanets-BP.mcpack    behavior pack alone (fallback import)
RocketPlanets-RP.mcpack    resource pack alone (fallback import)
```

## Requirements

- Minecraft Bedrock Edition **1.21+**
