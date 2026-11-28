package dev.xyrin.vxs.api;

/**
 * Backend boundary for submitting the commands recorded by a command sink.
 *
 * <p>A successful submission returns a completion signal for all work included
 * in that submission. The signal is used to defer destruction of resources
 * referenced by those commands. A Vulkan implementation may map it to a fence
 * or a timeline-semaphore value.</p>
 */
@FunctionalInterface
public interface GpuCommandSubmitter {
    GpuCompletion submit();
}
