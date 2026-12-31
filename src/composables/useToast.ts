import { readonly, ref } from "vue";

export type ToastType = "success" | "error" | "info";

export interface ToastItem {
  id: number;
  type: ToastType;
  message: string;
}

const toasts = ref<ToastItem[]>([]);
let nextToastId = 1;

const removeToast = (id: number) => {
  toasts.value = toasts.value.filter((item) => item.id !== id);
};

const showToast = (message: string, type: ToastType = "info", duration = 3200) => {
  const id = nextToastId++;
  toasts.value.push({ id, type, message });
  if (duration > 0) {
    window.setTimeout(() => removeToast(id), duration);
  }
};

export const useToast = () => {
  return {
    toasts: readonly(toasts),
    showToast,
    removeToast,
    success: (message: string) => showToast(message, "success"),
    error: (message: string) => showToast(message, "error", 4500),
    info: (message: string) => showToast(message, "info"),
  };
};
