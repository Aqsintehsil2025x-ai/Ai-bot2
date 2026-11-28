package dev.xyrin.vxs.api;

import org.junit.jupiter.api.Test;

import java.util.ArrayList;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

class GpuBufferResourceTest {
    @Test
    void allocatesWithRequestedUsageAndReleasesExactlyOnce() {
        RecordingAllocator allocator = new RecordingAllocator();
        GpuBufferResource resource = GpuBufferResource.allocate(allocator, 256, BufferUsage.VERTEX);

        assertEquals(new GpuBufferRef(41, 256), resource.buffer());
        assertEquals(List.of("create:256:VERTEX"), allocator.events);
        assertFalse(resource.isClosed());

        resource.close();
        resource.close();

        assertTrue(resource.isClosed());
        assertEquals(List.of("create:256:VERTEX", "destroy:41"), allocator.events);
        assertThrows(IllegalStateException.class, resource::buffer);
    }

    @Test
    void retriesCloseWhenBackendDestructionFails() {
        RecordingAllocator allocator = new RecordingAllocator();
        GpuBufferResource resource = GpuBufferResource.allocate(allocator, 64, BufferUsage.VERTEX);
        allocator.failNextDestroy = true;

        assertThrows(IllegalStateException.class, resource::close);
        assertFalse(resource.isClosed());
        assertEquals(new GpuBufferRef(41, 256), resource.buffer());

        resource.close();

        assertTrue(resource.isClosed());
        assertEquals(List.of("create:64:VERTEX", "destroy:41:failed", "destroy:41"), allocator.events);
    }

    @Test
    void rejectsNonPositiveAllocationSizeBeforeCallingBackend() {
        RecordingAllocator allocator = new RecordingAllocator();

        assertThrows(IllegalArgumentException.class,
                () -> GpuBufferResource.allocate(allocator, 0, BufferUsage.INDEX));
        assertTrue(allocator.events.isEmpty());
    }

    @Test
    void releasesAnUndersizedAllocationBeforeFailing() {
        RecordingAllocator allocator = new RecordingAllocator();
        allocator.returnedSize = 32;

        assertThrows(IllegalStateException.class,
                () -> GpuBufferResource.allocate(allocator, 64, BufferUsage.INDEX));
        assertEquals(List.of("create:64:INDEX", "destroy:41"), allocator.events);
    }

    private static final class RecordingAllocator implements GpuBufferAllocator {
        private final List<String> events = new ArrayList<>();
        private long returnedSize = 256;
        private boolean failNextDestroy;

        @Override
        public GpuBufferRef createBuffer(long sizeBytes, BufferUsage usage) {
            events.add("create:" + sizeBytes + ":" + usage);
            return new GpuBufferRef(41, returnedSize);
        }

        @Override
        public void destroyBuffer(GpuBufferRef buffer) {
            if (failNextDestroy) {
                failNextDestroy = false;
                events.add("destroy:" + buffer.handle() + ":failed");
                throw new IllegalStateException("simulated backend failure");
            }
            events.add("destroy:" + buffer.handle());
        }
    }
}
