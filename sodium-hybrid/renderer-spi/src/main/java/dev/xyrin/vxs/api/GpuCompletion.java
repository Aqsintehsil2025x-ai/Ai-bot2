package dev.xyrin.vxs.api;

/**
 * Completion signal for submitted GPU work.
 * A Vulkan backend can adapt a fence or timeline-semaphore value to this interface.
 */
@FunctionalInterface
public interface GpuCompletion {
    boolean isComplete();
}
