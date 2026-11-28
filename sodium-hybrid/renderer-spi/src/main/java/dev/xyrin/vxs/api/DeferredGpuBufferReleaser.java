package dev.xyrin.vxs.api;

import java.util.ArrayList;
import java.util.Iterator;
import java.util.List;
import java.util.Objects;

/**
 * Thread-confined retirement queue for buffers that may still be referenced by GPU work.
 * The backend supplies a completion signal for the last submission using each buffer.
 */
public final class DeferredGpuBufferReleaser {
    private final List<RetiredBuffer> pending = new ArrayList<>();

    public void retire(GpuBufferResource resource, GpuCompletion completion) {
        Objects.requireNonNull(resource, "resource");
        Objects.requireNonNull(completion, "completion");
        if (resource.isClosed()) {
            throw new IllegalStateException("Cannot retire an already closed GPU buffer");
        }
        pending.add(new RetiredBuffer(resource, completion));
    }

    /**
     * Releases every buffer whose completion signal has fired.
     *
     * <p>If a backend release throws, the failing entry remains queued and the
     * exception is propagated. Earlier entries successfully released in this
     * poll remain removed.</p>
     *
     * @return number of buffers released during this poll
     */
    public int poll() {
        int released = 0;
        Iterator<RetiredBuffer> iterator = pending.iterator();
        while (iterator.hasNext()) {
            RetiredBuffer retired = iterator.next();
            if (retired.completion().isComplete()) {
                retired.resource().close();
                iterator.remove();
                released++;
            }
        }
        return released;
    }

    public int pendingCount() {
        return pending.size();
    }

    private record RetiredBuffer(GpuBufferResource resource, GpuCompletion completion) {
    }
}
