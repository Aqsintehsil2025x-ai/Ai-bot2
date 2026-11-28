# Vulkan × Sodium — Compatibility & Integration Workspace

This is an integration experiment for using Vulkan rendering alongside Sodium's rendering optimizations where technically and legally compatible. It is not a renamed Sodium release, a replacement brand, or an attempt to claim ownership of either upstream project.

## Current target

- Minecraft: 26.3
- Sodium reference: 0.9.3 (mc26.3-0.9.3)
- VulkanMod reference: upstream xCollateral/VulkanMod
- Goal: investigate a genuine Vulkan × Sodium compatibility/integration path while retaining clear attribution to both upstream projects.

## Important compatibility finding

The VulkanMod source archive initially supplied for this project identifies itself as a 0.5.4-dev build targeting Minecraft 1.21.1, Fabric Loader 0.16.10, and Java 21. It is not a drop-in source dependency for Minecraft 26.3. It must be ported and validated against the target game's rendering and Fabric APIs.

Sodium and VulkanMod are separate rendering implementations. Combining their JARs is not a working hybrid renderer. We need to inspect their renderer boundaries and determine whether an interoperability layer, supported extension point, or compatible port is technically feasible.

## Licensing and attribution

The intention is integration, not rebranding or misrepresenting Sodium. That intention does not by itself grant permission to modify or redistribute either project's code. Sodium's repository uses PolyForm Shield and VulkanMod uses LGPL-3.0-only. Before copying, modifying, linking, or distributing upstream code, review the exact license obligations and seek maintainer permission or legal guidance where needed. Preserve project names, copyright notices, and required license notices. Prefer clean interoperability through documented interfaces where feasible.

## Milestones

1. Record exact upstream revisions, licenses, Java/Fabric/Minecraft requirements.
2. Inspect Minecraft 26.3 rendering API changes and both projects' renderer boundaries.
3. Establish a minimal VulkanMod compatibility port for Minecraft 26.3.
4. Identify a technically viable Sodium interoperability path without assuming source-level merging is permitted.
5. Build, launch, and validate in-game before claiming functionality.

## Scope

This is an isolated experiment directory. It must not alter XFA, the Discord bot, or the existing dashboard. No claim of working Vulkan × Sodium rendering should be made until a build launches in-game and passes validation.
