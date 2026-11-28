package dev.xyrin.vxs.renderer;

import dev.xyrin.vxs.api.ChunkDrawBatch;
import dev.xyrin.vxs.api.GpuBufferRef;
import dev.xyrin.vxs.api.IndexType;
import dev.xyrin.vxs.api.TerrainPass;
import dev.xyrin.vxs.api.VulkanCommandSink;
import org.junit.jupiter.api.Test;

import java.util.ArrayList;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

class VulkanChunkRendererTest {
    @Test
    void submitsBatchesToTheirTerrainPassWithUint32Indices() {
        RecordingSink sink = new RecordingSink();
        VulkanChunkRenderer renderer = new VulkanChunkRenderer(sink);
        ChunkDrawBatch batch = batch(TerrainPass.OPAQUE, IndexType.UINT32, 4096);

        renderer.render(TerrainPass.OPAQUE, List.of(batch));

        assertEquals(List.of(
                "begin:OPAQUE",
                "pipeline:OPAQUE",
                "vertex:0:11",
                "index:12:UINT32",
                "offset:1.0:2.0:3.0",
                "draw:36:0:0",
                "end"
        ), sink.events);
    }

    @Test
    void submitsUint16IndexFormatToBackend() {
        RecordingSink sink = new RecordingSink();
        VulkanChunkRenderer renderer = new VulkanChunkRenderer(sink);
        ChunkDrawBatch batch = batch(TerrainPass.CUTOUT, IndexType.UINT16, 72);

        renderer.render(TerrainPass.CUTOUT, List.of(batch));

        org.junit.jupiter.api.Assertions.assertTrue(sink.events.contains("index:12:UINT16"));
    }

    @Test
    void rejectsBatchesFromAnotherPassAndStillClosesPass() {
        RecordingSink sink = new RecordingSink();
        VulkanChunkRenderer renderer = new VulkanChunkRenderer(sink);

        assertThrows(IllegalArgumentException.class,
                () -> renderer.render(TerrainPass.OPAQUE, List.of(batch(TerrainPass.TRANSLUCENT, IndexType.UINT32, 4096))));
        assertEquals("end", sink.events.get(sink.events.size() - 1));
    }

    @Test
    void validatesUint32IndexBufferBounds() {
        assertThrows(IllegalArgumentException.class,
                () -> batch(TerrainPass.OPAQUE, IndexType.UINT32, 8));
    }

    @Test
    void acceptsUint16RangeThatFitsAndRejectsOneThatDoesNot() {
        assertEquals(IndexType.UINT16,
                batch(TerrainPass.OPAQUE, IndexType.UINT16, 72).indexType());
        assertThrows(IllegalArgumentException.class,
                () -> batch(TerrainPass.OPAQUE, IndexType.UINT16, 70));
    }

    private static ChunkDrawBatch batch(TerrainPass pass, IndexType type, long indexBufferSize) {
        return new ChunkDrawBatch(pass, new GpuBufferRef(11, 1024),
                new GpuBufferRef(12, indexBufferSize), type, 36, 0, 0, 1, 2, 3);
    }

    private static final class RecordingSink implements VulkanCommandSink {
        private final List<String> events = new ArrayList<>();

        @Override public void beginTerrainPass(TerrainPass pass) { events.add("begin:" + pass); }
        @Override public void bindTerrainPipeline(TerrainPass pass) { events.add("pipeline:" + pass); }
        @Override public void bindVertexBuffer(int binding, GpuBufferRef buffer) {
            events.add("vertex:" + binding + ":" + buffer.handle());
        }
        @Override public void bindIndexBuffer(GpuBufferRef buffer, IndexType indexType) {
            events.add("index:" + buffer.handle() + ":" + indexType);
        }
        @Override public void pushChunkOffset(float x, float y, float z) {
            events.add("offset:" + x + ":" + y + ":" + z);
        }
        @Override public void drawIndexed(int count, int first, int base) {
            events.add("draw:" + count + ":" + first + ":" + base);
        }
        @Override public void endTerrainPass() { events.add("end"); }
    }
}
