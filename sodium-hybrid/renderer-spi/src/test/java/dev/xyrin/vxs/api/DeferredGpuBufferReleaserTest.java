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
        assertEquals(List.of("create", "destroy:ok:51"), allocator.events);

        completed.set(true);

        assertEquals(1, releaser.poll());
        assertEquals(0, releaser.pendingCount());
        assertTrue(resource.isClosed());
        assertEquals(List.of("create", "destroy:ok:51"), allocator.events);
    }

    @Test
    void keepsEntryQueuedWhenBackendReleaseFailsThenRetries() {
        RecordingAllocator allocator = new RecordingAllocator();
        GpuBufferResource resource = GpuBufferResource.allocate(allocator, 128, BufferUsage.INDEX);
        DeferredGpuBufferReleaser releaser = new DeferredGpuBufferReleaser();
        releaser.retire(resource, () -> true);
        allocator.failNextDestroy = true;

        assertThrows(IllegalStateException.class, releaser::poll);
        assertEquals(1, releaser.pendingCount());
        assertFalse(resource.isClosed());

        assertEquals(1, releaser.poll());
        assertEquals(0, releaser.pendingCount());
        assertTrue(resource.isClosed());
        assertEquals(List.of("create", "destroy:failed:51", "destroy:ok:51"), allocator.events);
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
        private boolean failNextDestroy;

        @Override
        public GpuBufferRef createBuffer(long sizeBytes, BufferUsage usage) {
            events.add("create");
            return new GpuBufferRef(51, sizeBytes);
        }

        @Override
        public void destroyBuffer(GpuBufferRef buffer) {
            if (failNextDestroy) {
                failNextDestroy = false;
                events.add("destroy:failed:" + buffer.handle());
                throw new IllegalStateException("simulated backend failure");
            }
            events.add("destroy:ok:" + buffer.handle());
        }
    }
}
