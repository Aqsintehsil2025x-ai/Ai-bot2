package dev.xyrin.vxs.api;

/**
 * Narrow command interface implemented by the Vulkan-specific backend.
 * Implementations translate these calls into their Vulkan pipeline and command-buffer API.
 */
public interface VulkanCommandSink {
    void beginTerrainPass(TerrainPass pass);

    void bindTerrainPipeline(TerrainPass pass);

    void bindVertexBuffer(int binding, GpuBufferRef buffer);

    void bindIndexBuffer(GpuBufferRef buffer, IndexType indexType);

    void pushChunkOffset(float x, float y, float z);

    void drawIndexed(int indexCount, int firstIndex, int baseVertex);

    void endTerrainPass();
}
