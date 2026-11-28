# Vulkan × Sodium — Compatibility & Integration Workspace

This is an integration experiment for using Sodium's renderer and optimizations with Minecraft's native Vulkan graphics backend. It is not a renamed Sodium release or a replacement brand. Preserve upstream project names, authorship, and notices.

## Target

- Minecraft: 26.3
- Sodium: 0.9.3 (Fabric build for 26.3)
- Graphics backend: Minecraft's built-in Vulkan backend (experimental; selected in Video Settings)
- Primary reference: Sulkan, an existing Sodium-based mod that adds shader features on Minecraft's Vulkan path
- Secondary reference only: xCollateral/VulkanMod, a separate renderer replacement

## Key architecture finding

Minecraft 26.2 introduced an experimental built-in Vulkan backend. Sodium 0.9.x uses Minecraft's GPU/render abstractions, so Sodium can operate on the game's selected graphics backend rather than bringing its own Vulkan device implementation. Sodium 0.9.3 is published for Minecraft 26.3.

Sulkan is strong prior art: its published 26.3 documentation describes a client mod built on Sodium and Minecraft's Vulkan backend. Its source contains Sodium-specific mixins for chunk rendering and hooks Minecraft's Vulkan shader compiler/pipeline. This shows that the intended integration boundary is likely Sodium's renderer plus Mojang's backend-neutral GPU API and Vulkan pipeline—not merging Sodium with VulkanMod.

## VulkanMod distinction

VulkanMod is a separate Vulkan-based voxel rendering engine that replaces Minecraft's default renderer. It is not the same thing as Minecraft's built-in Vulkan backend. Installing or merging VulkanMod with Sodium is not the path to pursue for this target unless a separate, explicit compatibility project proves otherwise.

The supplied VulkanMod source archive was identified as a 0.5.4-dev build for Minecraft 1.21.1, Fabric Loader 0.16.10, and Java 21. It is not a drop-in dependency for Minecraft 26.3. Keep it as a historical comparison/reference only; do not start by porting it.

## Research caveat

The Sulkan website documents version 0.5.1 for Minecraft 26.3, requiring Fabric Loader 0.19.4+, Fabric API 0.160.5+, Sodium 0.9.2+ for 26.3, and Java 25+. The public GitHub `main` source snapshot inspected during this research still declares Minecraft 26.2, Sodium 0.9.1, and Sulkan 0.3.1. Therefore, the currently published source branch does not obviously match the newer 26.3 release documentation/binary. Do not assume it can be built as-is for 26.3; obtain the matching source revision or verify the tag/commit before basing development on it.

## Licensing and attribution

Sodium's repository uses PolyForm Shield 1.0.0; VulkanMod uses LGPL-3.0-only; Sulkan's repository declares GPL-3.0-only. These licenses are not interchangeable. Do not copy or adapt source between projects until the exact license obligations, dependency relationship, distribution model, and permissions have been reviewed. Prefer an independently implemented add-on using documented APIs where possible, preserve notices, and seek maintainer/legal guidance before distributing combined or derivative code.

## Milestones

1. Confirm the local Minecraft 26.3, Fabric Loader/API, Java, Sodium, and Vulkan backend versions.
2. Confirm the Intel GPU/driver exposes all Vulkan features Minecraft requires; API version alone is insufficient.
3. Inspect the matching 26.3 Sodium sources and identify supported GPU/render pipeline extension points.
4. Obtain the exact Sulkan source revision matching its 26.3 release and use it as architectural prior art, not as an assumed drop-in base.
5. Define one small, measurable feature/optimization to prototype through the backend-neutral GPU API.
6. Build and validate with a clean Fabric instance on the target Intel GPU; record logs and frame-time measurements.

## Scope

This is an isolated experiment directory. It must not alter XFA, the Discord bot, or the existing dashboard. No claim of a working hybrid or performance improvement should be made until tested in-game against a controlled baseline.
