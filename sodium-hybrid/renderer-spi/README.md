# Renderer SPI prototype

This is the first clean-room code milestone for Vulkan × Sodium: a small Java API boundary for terrain draw batches and a Vulkan command sink.

## Implemented
- Backend-neutral terrain pass identifiers.
- Opaque GPU buffer references with basic validation.
- Explicit UINT16 and UINT32 index formats.
- Immutable indexed chunk draw batches with byte-accurate index-range validation.
- A renderer coordinator that submits batches through a Vulkan command sink and closes the pass in a finally block.
- Unit tests for pass routing, mismatched batches, cleanup, both index formats, and index-buffer bounds.

## Not implemented yet
- No Minecraft/Fabric entrypoint or mod metadata.
- No Sodium integration or Sodium source code is included.
- No VulkanMod implementation is connected yet.
- No Vulkan device, memory allocation, synchronization, descriptor, or pipeline creation is performed by this module.
- This module has not yet been built in a Minecraft client.

## Build
Requires JDK 21 and Gradle 8.10 or newer.

```sh
gradle test
```

## Next integration milestone
Implement a backend adapter against the exact Minecraft 26.3 VulkanMod API, then add a Fabric client module. Before connecting Sodium internals, resolve the applicable Sodium license restrictions and confirm permission for the intended combined/competing project. This prototype intentionally uses only original, backend-neutral interfaces.
