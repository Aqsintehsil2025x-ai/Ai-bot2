package dev.xyrin.vxs.vulkan.lwjgl;

import dev.xyrin.vxs.api.GpuCompletion;
import org.lwjgl.vulkan.VkDevice;

import java.util.Objects;

import static org.lwjgl.vulkan.VK10.VK_NOT_READY;
import static org.lwjgl.vulkan.VK10.VK_SUCCESS;
import static org.lwjgl.vulkan.VK10.vkDestroyFence;
import static org.lwjgl.vulkan.VK10.vkGetFenceStatus;

/**
 * Thread-confined owner of a submission fence.
 *
 * <p>The fence is destroyed when completion is first observed. Callers must
 * poll this signal until it returns true.</p>
 */
final class LwjglFenceCompletion implements GpuCompletion {
    private final VkDevice device;
    private final long fence;
    private boolean closed;

    LwjglFenceCompletion(VkDevice device, long fence) {
        this.device = Objects.requireNonNull(device, "device");
        if (fence == 0L) {
            throw new IllegalArgumentException("Fence handle must be non-zero");
        }
        this.fence = fence;
    }

    @Override
    public boolean isComplete() {
        if (closed) {
            return true;
        }

        int result = vkGetFenceStatus(device, fence);
        if (result == VK_NOT_READY) {
            return false;
        }
        if (result != VK_SUCCESS) {
            throw new IllegalStateException("vkGetFenceStatus failed with VkResult " + result);
        }

        vkDestroyFence(device, fence, null);
        closed = true;
        return true;
    }
}
