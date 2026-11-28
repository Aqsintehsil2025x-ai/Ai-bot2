package dev.xyrin.vxs.api;

import java.util.Objects;

/**
 * Thread-confined owner for one backend GPU buffer.
 * The caller must ensure the GPU is no longer using the buffer before closing it.
 */
public final class GpuBufferResource implements AutoCloseable {
    private final GpuBufferAllocator allocator;
    private final GpuBufferRef buffer;
    private boolean closed;

    private GpuBufferResource(GpuBufferAllocator allocator, GpuBufferRef buffer) {
        this.allocator = allocator;
        this.buffer = buffer;
    }

    public static GpuBufferResource allocate(
            GpuBufferAllocator allocator,
            long sizeBytes,
            BufferUsage usage
    ) {
        Objects.requireNonNull(allocator, "allocator");
        Objects.requireNonNull(usage, "usage");
        if (sizeBytes <= 0) {
            throw new IllegalArgumentException("Buffer size must be positive");
        }

        GpuBufferRef buffer = Objects.requireNonNull(
                allocator.createBuffer(sizeBytes, usage),
                "allocator returned null buffer"
        );
        if (buffer.sizeBytes() < sizeBytes) {
            allocator.destroyBuffer(buffer);
            throw new IllegalStateException("Allocator returned a buffer smaller than requested");
        }
        return new GpuBufferResource(allocator, buffer);
    }

    public GpuBufferRef buffer() {
        if (closed) {
            throw new IllegalStateException("GPU buffer resource is closed");
        }
        return buffer;
    }

    public boolean isClosed() {
        return closed;
    }

    /**
     * Releases the backend allocation.
     *
     * <p>The allocator contract requires destroyBuffer to be atomic with respect
     * to failure: if it throws, the allocation must remain valid so the caller
     * can retry. This wrapper marks the resource closed only after destruction
     * succeeds.</p>
     */
    @Override
    public void close() {
        if (!closed) {
            allocator.destroyBuffer(buffer);
            closed = true;
        }
    }
}
