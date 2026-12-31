<template>
  <transition name="modal-fade">
    <div
      v-if="modalState.component"
      class="fixed inset-0 z-[1050] bg-[#1C2B33]/45 backdrop-blur-xs flex items-center justify-center p-4"
      @click.self="closeModal"
    >
      <component
        :is="modalState.component"
        v-bind="modalState.props"
        v-on="modalState.listeners"
        @close="closeModal"
      />
    </div>
  </transition>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted } from "vue";
import { useModal } from "@/composables/useModal";

defineOptions({ name: "AdminModalHost" });

const { modalState, closeModal } = useModal();

const handleKeydown = (event: KeyboardEvent) => {
  if (event.key === "Escape" && modalState.value.component) {
    closeModal();
  }
};

onMounted(() => window.addEventListener("keydown", handleKeydown));
onUnmounted(() => window.removeEventListener("keydown", handleKeydown));
</script>

<style scoped>
.modal-fade-enter-active,
.modal-fade-leave-active {
  transition: opacity 0.2s ease;
}
.modal-fade-enter-from,
.modal-fade-leave-to {
  opacity: 0;
}
</style>
