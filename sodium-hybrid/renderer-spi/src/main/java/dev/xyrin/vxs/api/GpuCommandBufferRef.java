package dev.xyrin.vxs.api;

/**
 * Opaque reference to a backend command buffer.
 * The handle is interpreted only by the backend that created it.
 */
public record GpuCommandBufferRef(long handle) {
    public GpuCommandBufferRef {
        if (handle == 0L) {
            throw new IllegalArgumentException("Command buffer handle must be non-zero");
        }
    }
}
