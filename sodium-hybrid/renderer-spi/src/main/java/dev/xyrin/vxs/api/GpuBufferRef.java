package dev.xyrin.vxs.api;

/** Opaque reference to a GPU buffer owned by the active rendering backend. */
public record GpuBufferRef(long handle, long sizeBytes) {
    public GpuBufferRef {
        if (handle == 0) {
            throw new IllegalArgumentException("GPU buffer handle must be non-zero");
        }
        if (sizeBytes <= 0) {
            throw new IllegalArgumentException("GPU buffer size must be positive");
        }
    }
}
