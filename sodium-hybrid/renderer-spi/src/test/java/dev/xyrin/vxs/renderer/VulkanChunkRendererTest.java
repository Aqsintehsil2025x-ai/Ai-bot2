package dev.xyrin.vxs.renderer;

import dev.xyrin.vxs.api.ChunkDrawBatch;
import dev.xyrin.vxs.api.GpuBufferRef;
import dev.xyrin.vxs.api.TerrainPass;
import dev.xyrin.vxs.api.VulkanCommandSink;
import org.junit.jupiter.api.Test;

import java.util.ArrayList;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

class VulkanChunkRendererTest {
    @Test
    void submitsBatchesToTheirTerrainPass() {
        RecordingSink sink = new RecordingSink();
        VulkanChunkRenderer renderer = new VulkanChunkRenderer(sink);
        ChunkDrawBatch batch = batch(TerrainPass.OPAQUE);

        renderer.render(TerrainPass.OPAQUE, List.of(batch));

        assertEquals(List.of(
                "begin:OPAQUE",
                "pipeline:OPAQUE",
                "vertex:0:11",
                "index:12",
                "offset:1.0:2.0:3.0",
                "draw:36:0:0",
                "end"
        ), sink.events);
    }

    @Test
    void rejectsBatchesFromAnotherPassAndStillClosesPass() {
        RecordingSink sink = new RecordingSink();
        VulkanChunkRenderer renderer = new VulkanChunkRenderer(sink);

        assertThrows(IllegalArgumentException.class,
                () -> renderer.render(TerrainPass.OPAQUE, List.of(batch(TerrainPass.TRANSLUCENT))));
        assertEquals("end", sink.events.get(sink.events.size() - 1));
    }

    @Test
    void rejectsIndexRangesOutsideTheBuffer() {
        assertThrows(IllegalArgumentException.class, () -> new ChunkDrawBatch(
                TerrainPass.OPAQUE, new GpuBufferRef(11, 1024), new GpuBufferRef(12, 8),
                3, 0, 0, 0, 0, 0));
    }

    private static ChunkDrawBatch batch(TerrainPass pass) {
        return new ChunkDrawBatch(pass, new GpuBufferRef(11, 1024),
                new GpuBufferRef(12, 4096), 36, 0, 0, 1, 2, 3);
    }

    private static final class RecordingSink implements VulkanCommandSink {
        private final List<String> events = new ArrayList<>();

        @Override public void beginTerrainPass(TerrainPass pass) { events.add("begin:" + pass); }
        @Override public void bindTerrainPipeline(TerrainPass pass) { events.add("pipeline:" + pass); }
        @Override public void bindVertexBuffer(int binding, GpuBufferRef buffer) {
            events.add("vertex:" + binding + ":" + buffer.handle());
        }
        @Override public void bindIndexBuffer(GpuBufferRef buffer) { events.add("index:" + buffer.handle()); }
        @Override public void pushChunkOffset(float x, float y, float z) {
            events.add("offset:" + x + ":" + y + ":" + z);
        }
        @Override public void drawIndexed(int count, int first, int base) {
            events.add("draw:" + count + ":" + first + ":" + base);
        }
        @Override public void endTerrainPass() { events.add("end"); }
    }
}
