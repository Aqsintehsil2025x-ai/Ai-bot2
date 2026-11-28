package dev.xyrin.vxs.api;

import java.util.Objects;

/**
 * Backend boundary for submitting one recorded command buffer.
 *
 * <p>A successful submission returns a completion signal for all work included
 * in that submission. The signal is used to defer destruction of resources
 * referenced by those commands.</p>
 */
@FunctionalInterface
public interface GpuCommandSubmitter {
    GpuCompletion submit(GpuCommandBufferRef commandBuffer);
}
