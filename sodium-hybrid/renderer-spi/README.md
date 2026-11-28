# Renderer SPI prototype

This is the first clean-room code milestone for Vulkan × Sodium: a small Java API boundary for terrain draw batches and a Vulkan command sink.

## Implemented
- Backend-neutral terrain pass identifiers.
- Opaque GPU buffer references with basic validation.
- Explicit UINT16 and UINT32 index formats.
- Immutable indexed chunk draw batches with byte-accurate index-range validation.
- A renderer coordinator that submits batches through a Vulkan command sink and closes the pass in a finally block.
- A backend-neutral GPU buffer allocator contract with vertex/index usage roles.
- An explicit, thread-confined GPU buffer owner that releases allocations once and rejects access after close.
- A deferred retirement queue that waits for a backend-provided GPU completion signal before destroying a buffer.
- An explicit command-submission boundary that returns a completion signal for deferred resource retirement.
- Retry behavior and tests for transient backend destruction failures.
- Unit tests for draw routing, index formats and bounds, allocation validation, release lifecycle, and deferred retirement.

## Not implemented yet
- No Minecraft/Fabric entrypoint or mod metadata.
- No Sodium integration or Sodium source code is included.
- No VulkanMod implementation is connected yet.
- No concrete Vulkan device, memory allocator, synchronization primitive, descriptor, or pipeline implementation is present.
- This module has not yet been built in a Minecraft client.

## Build
Requires JDK 21 and Gradle 8.10 or newer.

```sh
gradle test
```

## Next integration milestone
Inspect the exact Minecraft 26.3 VulkanMod API and implement a backend adapter in a separate integration module. Before connecting Sodium internals, resolve the applicable Sodium license restrictions and confirm permission for the intended combined/competing project. This prototype intentionally uses only original, backend-neutral interfaces.
