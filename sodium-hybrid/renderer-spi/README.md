# Renderer SPI prototype

This is the first clean-room code milestone for Vulkan × Sodium: a small Java API boundary for terrain draw batches and a separate LWJGL Vulkan submission adapter.

## Implemented
- Backend-neutral terrain pass identifiers.
- Opaque GPU buffer and command-buffer references.
- Explicit UINT16 and UINT32 index formats.
- Immutable indexed chunk draw batches with byte-accurate index-range validation.
- A renderer coordinator that submits batches through a Vulkan command sink and closes the pass in a finally block.
- A backend-neutral GPU buffer allocator contract with vertex/index usage roles.
- An explicit, thread-confined GPU buffer owner that releases allocations once and rejects access after close.
- A deferred retirement queue that waits for a backend-provided GPU completion signal before destroying a buffer.
- An explicit command-submission boundary that accepts a command-buffer reference and returns a completion signal.
- A separate LWJGL 3.3.3 adapter that submits one already-recorded command buffer through `vkQueueSubmit` and tracks completion with a Vulkan fence.
- Retry behavior and tests for transient backend destruction failures.
- Unit tests for draw routing, index formats and bounds, allocation validation, release lifecycle, deferred retirement, and command-buffer reference validation.

## Vulkan adapter contract
- The adapter receives an existing `VkDevice` and graphics `VkQueue`; it does not create or own either object.
- The caller must provide an ended, executable command buffer.
- The caller must not reset, free, or reuse that command buffer until the returned completion reports true.
- Queue submission must be externally synchronized by the owner of the queue.
- The fence is destroyed when completion is first observed by polling the returned signal.

## Not implemented yet
- No Minecraft/Fabric entrypoint or mod metadata.
- No Sodium integration or Sodium source code is included.
- The adapter is not yet wired to VulkanMod's runtime-owned device, queue, or command pools.
- No Vulkan memory allocator, terrain graphics pipeline, descriptor management, or actual chunk draw commands are connected.
- This has not yet been launched in a Minecraft client or tested on a physical GPU.

## Build
Requires JDK 21 and Gradle 8.10 or newer.

```sh
gradle test
```

## Next integration milestone
Wire the adapter to a version-matched VulkanMod runtime through a narrow bridge, then implement real buffer allocation and terrain pipeline submission. Before connecting Sodium internals, resolve the applicable Sodium license restrictions and confirm permission for the intended combined/competing project. This prototype intentionally uses only original, backend-neutral interfaces.
