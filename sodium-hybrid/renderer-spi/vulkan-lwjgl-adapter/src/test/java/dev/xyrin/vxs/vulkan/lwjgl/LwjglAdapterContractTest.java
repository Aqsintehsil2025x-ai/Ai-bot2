package dev.xyrin.vxs.vulkan.lwjgl;

import dev.xyrin.vxs.api.GpuCommandBufferRef;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

class LwjglAdapterContractTest {
    @Test
    void commandBufferReferenceRejectsNullHandle() {
        assertThrows(IllegalArgumentException.class, () -> new GpuCommandBufferRef(0L));
    }

    @Test
    void commandBufferReferencePreservesOpaqueHandle() {
        GpuCommandBufferRef reference = new GpuCommandBufferRef(0x1234L);

        assertEquals(0x1234L, reference.handle());
    }
}
