# Vulkan × Sodium — Compatibility & Integration Workspace

This is an integration experiment to combine VulkanMod's Vulkan rendering technology with Sodium's chunk-rendering optimizations into one renderer. It is not a renamed release or a replacement brand, and it does not claim ownership of either upstream project. Preserve upstream names, authorship, and notices.

## Target
- Minecraft Java: 26.3
- Sodium reference: 0.9.3 (Fabric build for 26.3)
- VulkanMod: upstream Vulkan renderer
- Loader: Fabric

## Current findings
- Sodium 0.9.3 explicitly lists `vulkanmod` in its Fabric metadata `breaks` list. Loading the two JARs together is not a supported integration.
- Sodium owns chunk/section management, mesh building, visibility/culling, sorting, and exposes a chunk-renderer seam.
- VulkanMod owns a separate world/section renderer, chunk task system, Vulkan buffers, and graphics pipelines.
- The supplied VulkanMod archive is 0.5.4-dev for Minecraft 1.21.1 / Fabric Loader 0.16.10 / Java 21. The current upstream development branch inspected targets Minecraft 1.21.11; published compatibility includes 26.1.x. Neither is a drop-in base for Minecraft 26.3.
- Sodium 0.9.3 targets Minecraft 26.3.

A true hybrid needs one chunk/section manager and one GPU renderer. A promising design is to retain Sodium's CPU-side chunk pipeline and implement a Vulkan-backed rendering adapter, but this requires a real port and API mapping; it is not a simple JAR merge.

## Code status

The first clean-room Java prototype is in [renderer-spi](renderer-spi/README.md). It defines a backend-neutral terrain batch API, a Vulkan command sink, a small renderer coordinator, and unit tests. It does not contain Sodium or VulkanMod code and is not yet connected to Minecraft or a real Vulkan device. A GitHub Actions workflow runs its Gradle tests.

## Next steps
See [ARCHITECTURE.md](ARCHITECTURE.md) for the source-level API comparison, proposed integration plan, validation matrix, and licensing constraints.

## Licensing
Sodium 0.9.3 uses PolyForm Shield 1.0.0; VulkanMod uses LGPL-3.0-only. These licenses are not interchangeable. Sodium's license includes a noncompete condition, so do not copy or adapt its source into this workspace until the exact terms and any required permissions have been reviewed. Preserve upstream notices and license files for any permitted use.

## Scope
All work stays under sodium-hybrid/. Do not modify XFA, the Discord bot, or the dashboard. No working hybrid or performance gain should be claimed until the mod builds and is tested in-game.