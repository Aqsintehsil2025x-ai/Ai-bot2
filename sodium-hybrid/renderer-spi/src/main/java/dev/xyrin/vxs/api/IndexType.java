package dev.xyrin.vxs.api;

/** Index element formats supported by the terrain draw interface. */
public enum IndexType {
    UINT16(Short.BYTES),
    UINT32(Integer.BYTES);

    private final int sizeBytes;

    IndexType(int sizeBytes) {
        this.sizeBytes = sizeBytes;
    }

    public int sizeBytes() {
        return sizeBytes;
    }
}
