# Sodium Hybrid — Research & Porting Workspace

This directory tracks the feasibility work for a Minecraft 26.3 renderer experiment.

## Current target

- Minecraft: 26.3
- Sodium reference: 0.9.3 (mc26.3-0.9.3)
- VulkanMod reference: upstream xCollateral/VulkanMod
- Initial objective: establish a compatible VulkanMod port baseline before attempting any renderer interoperability.

## Important compatibility finding

The VulkanMod source archive initially supplied for this project identifies itself as a 0.5.4-dev build targeting Minecraft 1.21.1, Fabric Loader 0.16.10, and Java 21. It is not a drop-in source dependency for Minecraft 26.3. It must be ported and validated against the target game's rendering and Fabric APIs.

Sodium and VulkanMod are separate rendering implementations. Combining their JARs is not a hybrid renderer. Any real integration needs a deliberate renderer architecture and compatibility work.

## Licensing gate

Do not copy, vendor, or adapt Sodium source into this project unless the applicable license terms and permissions have been reviewed and the intended use is authorized. The Sodium repository uses PolyForm Shield; VulkanMod uses LGPL-3.0-only. Keep upstream projects separate and preserve their notices. Obtain legal/maintainer guidance before distributing a derivative or competing renderer.

## Milestones

1. Record exact upstream revisions, licenses, Java/Fabric/Minecraft requirements.
2. Inspect the Minecraft 26.3 rendering API changes and VulkanMod porting surface.
3. Build a minimal VulkanMod 26.3 compatibility port without importing Sodium code.
4. Run compile-time and in-game validation on supported hardware.
5. Evaluate an independent interoperability layer or obtain the permissions needed for deeper Sodium integration.

## Scope and safety

This is an isolated experiment directory. It must not alter XFA, the Discord bot, or the existing dashboard. No claim of working Vulkan rendering should be made until a build launches in-game and passes validation.
