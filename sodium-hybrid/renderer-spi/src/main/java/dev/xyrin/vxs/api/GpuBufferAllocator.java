package dev.xyrin.vxs.api;

/**
 * Backend contract for allocating and releasing GPU buffers.
 * Implementations own Vulkan memory allocation and must return a reference
 * whose size is at least the requested size.
 */
public interface GpuBufferAllocator {
    GpuBufferRef createBuffer(long sizeBytes, BufferUsage usage);

    void destroyBuffer(GpuBufferRef buffer);
}
