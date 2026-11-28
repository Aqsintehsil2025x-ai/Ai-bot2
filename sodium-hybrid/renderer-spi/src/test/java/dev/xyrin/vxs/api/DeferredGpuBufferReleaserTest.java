package dev.xyrin.vxs.api;

import org.junit.jupiter.api.Test;

import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.atomic.AtomicBoolean;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

class DeferredGpuBufferReleaserTest {
    @Test
    void keepsBufferAliveUntilGpuCompletionThenReleasesIt() {
        RecordingAllocator allocator = new RecordingAllocator();
        GpuBufferResource resource = GpuBufferResource.allocate(allocator, 128, BufferUsage.VERTEX);
        AtomicBoolean completed = new AtomicBoolean(false);
        DeferredGpuBufferReleaser releaser = new DeferredGpuBufferReleaser();

        releaser.retire(resource, completed::get);

        assertEquals(0, releaser.poll());
        assertEquals(1, releaser.pendingCount());
        assertFalse(resource.isClosed());
        assertEquals(List.of("create",), allocator.events);

        completed.set(true);

        assertEquals(1, releaser.poll());
        assertEquals(0, releaser.pendingCount());
        assertTrue(resource.isClosed());
        assertEquals(List.of("create", "destroy"), allocator.events);
    }

    @Test
    void rejectsAlreadyClosedResources() {
        RecordingAllocator allocator = new RecordingAllocator();
        GpuBufferResource resource = GpuBufferResource.allocate(allocator, 128, BufferUsage.INDEX);
        resource.close();

        DeferredGpuBufferReleaser releaser = new DeferredGpuBufferReleaser();
        assertThrows(IllegalStateException.class, () -> releaser.retire(resource, () -> true));
    }

    private static final class RecordingAllocator implements GpuBufferAllocator {
        private final List<String> events = new ArrayList<>();

        @Override
        public GpuBufferRef createBuffer(long sizeBytes, BufferUsage usage) {
            events.add("create");
            return new GpuBufferRef(51, sizeBytes);
        }

        @Override
        public void destroyBuffer(GpuBufferRef buffer) {
            events.add("destroy");
        }
    }
}
