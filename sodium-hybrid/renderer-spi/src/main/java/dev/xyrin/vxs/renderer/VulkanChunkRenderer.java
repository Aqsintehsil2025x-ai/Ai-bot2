package dev.xyrin.vxs.renderer;

import dev.xyrin.vxs.api.ChunkDrawBatch;
import dev.xyrin.vxs.api.TerrainPass;
import dev.xyrin.vxs.api.VulkanCommandSink;

import java.util.List;
import java.util.Objects;

/**
 * First clean-room prototype of the chunk-render adapter boundary.
 * A future Minecraft/Fabric integration module will feed it batches prepared by
 * the selected chunk manager and provide a VulkanCommandSink backed by VulkanMod.
 */
public final class VulkanChunkRenderer {
    private final VulkanCommandSink commands;

    public VulkanChunkRenderer(VulkanCommandSink commands) {
        this.commands = Objects.requireNonNull(commands, "commands");
    }

    /**
     * Draws one terrain stage. The caller owns batch preparation, GPU resource
     * lifetime, synchronization, and frame scheduling.
     */
    public void render(TerrainPass pass, List<ChunkDrawBatch> batches) {
        Objects.requireNonNull(pass, "pass");
        Objects.requireNonNull(batches, "batches");

        boolean opened = false;
        try {
            commands.beginTerrainPass(pass);
            opened = true;
            commands.bindTerrainPipeline(pass);

            for (ChunkDrawBatch batch : batches) {
                if (batch.pass() != pass) {
                    throw new IllegalArgumentException("Batch belongs to a different terrain pass");
                }

                commands.bindVertexBuffer(0, batch.vertexBuffer());
                commands.bindIndexBuffer(batch.indexBuffer(), batch.indexType());
                commands.pushChunkOffset(batch.offsetX(), batch.offsetY(), batch.offsetZ());
                commands.drawIndexed(batch.indexCount(), batch.firstIndex(), batch.baseVertex());
            }
        } finally {
            if (opened) {
                commands.endTerrainPass();
            }
        }
    }
}
