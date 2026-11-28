package dev.xyrin.vxs.api;

/**
 * Immutable draw description emitted by a chunk/section preparation layer.
 * It contains no Sodium or VulkanMod implementation types.
 */
public record ChunkDrawBatch(
        TerrainPass pass,
        GpuBufferRef vertexBuffer,
        GpuBufferRef indexBuffer,
        IndexType indexType,
        int indexCount,
        int firstIndex,
        int baseVertex,
        float offsetX,
        float offsetY,
        float offsetZ
) {
    public ChunkDrawBatch {
        if (pass == null || vertexBuffer == null || indexBuffer == null || indexType == null) {
            throw new IllegalArgumentException("Pass, buffers, and index type are required");
        }
        if (indexCount <= 0 || firstIndex < 0) {
            throw new IllegalArgumentException("Invalid indexed draw range");
        }

        long endIndex = (long) firstIndex + indexCount;
        long requiredIndexBytes = endIndex * indexType.sizeBytes();
        if (requiredIndexBytes > indexBuffer.sizeBytes()) {
            throw new IllegalArgumentException("Indexed draw exceeds index buffer bounds");
        }
    }
}
