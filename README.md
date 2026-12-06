# Rocket Planets 🚀 (v2)

A Minecraft Bedrock Edition add-on: launch rockets between Earth, the Moon and Mars, drive rovers, fight alien mobs, and defeat the underground final boss for insane cosmic gear.

## Features

- **Planets with their own identity** — the Moon is one single flat landmass of **Moon Stone** and **Moon Dust** with carved craters (no floating islands, no End look). Mars is a rusty flat surface of **Mars Stone** and **Mars Dust**.
- **Realistic launch cinematic** — stand on a **Launch Pad** and use a **Space Rocket**: T-minus countdown, a side-view camera watching the rocket rise through flames and smoke, then blast-off to the next planet (Earth → Moon → Mars → Earth).
- **Craftable rovers** — build a **Rover Kit**, deploy it, and ride and steer it across any planet. Fall-damage immune.
- **Alien mobs on every planet** — Moon Crawlers and floating Moon Wisps on the Moon; Mars Scorchers and fast Dust Stalkers on Mars. They spawn and roam automatically.
- **Boss Sensor** — craft it and use it on the Moon: it points the way (distance, direction, coordinates) to a hidden **Void Brick lair buried underground**.
- **Final boss** — approach the lair and the **Cosmic Overlord** (400 HP, boss bar) awakens.
- **Insane boss loot** — defeat the Cosmic Overlord to receive the full **Cosmic Armour set** (protection 12–16 per piece, 5000 durability) and the **Cosmic Blade** (22 attack damage, 8000 durability), plus golden apples.
- **Void safety** — fall off a planet and an emergency tractor beam pulls you back. Stray ender dragons are automatically cleared from the Moon dimension.

## Installation

1. Download `rocket-planets.mcaddon` from this repo (open the file, then use **Download raw file**).
2. Open the `.mcaddon` file with Minecraft Bedrock Edition — it imports both packs automatically.
3. In your world settings, enable **Rocket Planets BP** (behavior pack) and **Rocket Planets RP** (resource pack).
4. No experimental toggles needed — the script uses the stable Script API (Minecraft 1.21+).

## Crafting recipes

| Item | Recipe |
|------|--------|
| **Launch Pad** ×3 | 4× Iron Ingot, 4× Smooth Stone, 1× Redstone |
| **Space Rocket** | 1× Iron Block, 1× Blaze Rod, 1× Iron Ingot |
| **Rover Kit** | 6× Iron Ingot, 1× Black Wool, 1× Redstone Block |
| **Boss Sensor** | 4× Gold Ingot, 4× Eye of Ender, 1× Compass |

Cosmic gear cannot be crafted — it is only dropped by the Cosmic Overlord.

## How to play

1. Craft a **Launch Pad** and place it, then craft a **Space Rocket**.
2. Stand on the pad and use the rocket — enjoy the launch!
3. On the Moon, craft a **Boss Sensor** and follow its signal.
4. Dig down at the marked spot, defeat the **Cosmic Overlord**, and claim your cosmic gear.
5. Launch again to travel to Mars and back to Earth.

## Project layout

```
BP/  behavior pack (entities, blocks, items, recipes, scripts)
RP/  resource pack (textures, models, lang)
rocket-planets.mcaddon  both packs zipped for one-click import
```

## Requirements

- Minecraft Bedrock Edition **1.21+**
