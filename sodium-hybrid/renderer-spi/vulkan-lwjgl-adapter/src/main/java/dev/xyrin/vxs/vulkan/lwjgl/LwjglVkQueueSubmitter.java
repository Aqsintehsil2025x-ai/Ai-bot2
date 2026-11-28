package dev.xyrin.vxs.vulkan.lwjgl;

import dev.xyrin.vxs.api.GpuCommandBufferRef;
import dev.xyrin.vxs.api.GpuCommandSubmitter;
import dev.xyrin.vxs.api.GpuCompletion;
import org.lwjgl.system.MemoryStack;
import org.lwjgl.vulkan.VkCommandBuffer;
import org.lwjgl.vulkan.VkDevice;
import org.lwjgl.vulkan.VkFenceCreateInfo;
import org.lwjgl.vulkan.VkQueue;
import org.lwjgl.vulkan.VkSubmitInfo;

import java.nio.LongBuffer;
import java.util.Objects;

import static org.lwjgl.vulkan.VK10.VK_FENCE_CREATE_INFO;
import static org.lwjgl.vulkan.VK10.VK_SUCCESS;
import static org.lwjgl.vulkan.VK10.vkCreateFence;
import static org.lwjgl.vulkan.VK10.vkDestroyFence;
import static org.lwjgl.vulkan.VK10.vkQueueSubmit;

/**
 * Minimal Vulkan 1.0-compatible queue submitter using one fence per submission.
 *
 * <p>The command buffer must already be ended and executable. The caller must
 * not reset, free, or reuse it until the returned completion reports true.
 * Queue access must be externally synchronized, as required by Vulkan.</p>
 */
public final class LwjglVkQueueSubmitter implements GpuCommandSubmitter {
    private final VkDevice device;
    private final VkQueue queue;

    public LwjglVkQueueSubmitter(VkDevice device, VkQueue queue) {
        this.device = Objects.requireNonNull(device, "device");
        this.queue = Objects.requireNonNull(queue, "queue");
    }

    @Override
    public GpuCompletion submit(GpuCommandBufferRef commandBuffer) {
        Objects.requireNonNull(commandBuffer, "commandBuffer");

        final long fence;
        try (MemoryStack stack = MemoryStack.stackPush()) {
            VkFenceCreateInfo fenceInfo = VkFenceCreateInfo.calloc(stack)
                    .sType$Default();
            LongBuffer fenceOut = stack.mallocLong(1);

            int createResult = vkCreateFence(device, fenceInfo, null, fenceOut);
            if (createResult != VK_SUCCESS) {
                throw new IllegalStateException(
                        "vkCreateFence failed with VkResult " + createResult
                );
            }
            fence = fenceOut.get(0);
        }

        boolean submitted = false;
        try (MemoryStack stack = MemoryStack.stackPush()) {
            VkCommandBuffer nativeCommandBuffer =
                    new VkCommandBuffer(commandBuffer.handle(), device);
            VkSubmitInfo submitInfo = VkSubmitInfo.calloc(stack)
                    .sType$Default()
                    .pCommandBuffers(stack.pointers(nativeCommandBuffer));

            int submitResult = vkQueueSubmit(queue, submitInfo, fence);
            if (submitResult != VK_SUCCESS) {
                throw new IllegalStateException(
                        "vkQueueSubmit failed with VkResult " + submitResult
                );
            }
            submitted = true;
        } finally {
            if (!submitted) {
                vkDestroyFence(device, fence, null);
            }
        }

        return new LwjglFenceCompletion(device, fence);
    }
}
