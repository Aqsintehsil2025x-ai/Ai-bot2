# Vulkan × Sodium — Renderer Integration Workspace

This project is an experiment to combine VulkanMod's Vulkan rendering technology with Sodium's chunk-rendering optimizations. The goal is one integrated renderer, not two separate mods loaded side by side.

It is not a renamed Sodium or VulkanMod release, and it does not claim ownership of either upstream project. Preserve upstream names, authorship, and notices.

## Target

- Minecraft Java: 26.3
- Sodium reference: 0.9.3 for Minecraft 26.3
- VulkanMod reference: upstream Vulkan renderer
- Loader: Fabric
- Initial development environment: Intel integrated graphics on Linux

## Important compatibility finding

Sodium 0.9.3's Fabric metadata explicitly declares vulkanmod under its breaks list. Therefore, simply installing both JARs is not a supported integration and is expected to be rejected or warned about by the mod loader.

The two projects also have different renderer architectures:
- Sodium owns chunk visibility, section management, mesh building, sorting, and a chunk-render backend interface.
- VulkanMod replaces the renderer and has its own world/section management, chunk tasks, Vulkan buffers, and graphics pipelines.

A real hybrid needs one owner for chunk/section management and one rendering backend. It cannot just combine the two JARs.

## Version gap

The supplied VulkanMod source archive was identified as 0.5.4-dev for Minecraft 1.21.1, Fabric Loader 0.16.10, and Java 21. The current public VulkanMod development branch inspected during research targets Minecraft 1.21.11, while its published compatibility includes 26.1.x. Neither is a drop-in source base for Minecraft 26.3.

Sodium 0.9.3 is specifically built for Minecraft 26.3. The version mismatch must be solved before any meaningful integration build can be tested.

## Proposed technical direction

1. Port or obtain a VulkanMod renderer base that actually targets Minecraft 26.3.
2. Keep a single chunk/section management system. The leading candidate to preserve is Sodium's CPU-side chunk pipeline: section visibility, culling, mesh generation, sorting, and render-list preparation.
3. Build a Vulkan-backed implementation at the Sodium ChunkRenderer seam, or an equivalent adapter if the Minecraft/VulkanMod API changes require it.
4. Map Sodium's GPU resources and draw batches to VulkanMod's Vulkan buffers, descriptors, pipelines, and command submission.
5. Remove duplicate VulkanMod chunk/world scheduling only after the Sodium path demonstrably replaces it; do not run two competing chunk managers.
6. Add render stages incrementally: opaque terrain first, then cutout, translucent, OIT, block entities, entities, particles, and UI compatibility.
7. Validate correctness before performance: chunk rebuilds, camera movement, resource reload, resize, world changes, transparency, and device loss.
8. Benchmark against Sodium-only and VulkanMod-only baselines using the same world, render distance, settings, and driver. Record average FPS and frame-time percentiles.

## API boundary observed in source

Sodium 0.9.3 defines a ChunkRenderer interface with prepare, render, rotate, and delete. Its renderer consumes Mojang RenderPearl GPU buffers, render passes, samplers, pipelines, and uniforms.

VulkanMod's inspected renderer instead owns a separate WorldRenderer/RenderSection pipeline and custom Vulkan resources such as Buffer, IndirectBuffer, GraphicsPipeline, and descriptor objects. Its VkGpuBuffer implementation in the inspected development branch extends the older Blaze3D GpuBuffer API, which is not the same type as Sodium's RenderPearl GpuBuffer.

This API mismatch is the central adapter/porting task. It is not evidence that the projects are impossible to combine, but it rules out a trivial JAR merge.

## Licensing and attribution

- Sodium 0.9.3: PolyForm Shield 1.0.0.
- VulkanMod: LGPL-3.0-only.

These licenses are not interchangeable. Sodium's license includes a noncompete condition, so copying, adapting, redistributing, or building a competing derivative requires careful review of the exact license terms and, where appropriate, permission or legal guidance. Do not copy Sodium source into this workspace until that question is resolved. Preserve all upstream notices and license files for any permitted use of VulkanMod code.

## Scope and safety of changes

All work stays under sodium-hybrid/. Do not modify XFA, the Discord bot, or the dashboard. No working hybrid, compatibility, or performance gain should be claimed until the mod builds and is tested in-game.