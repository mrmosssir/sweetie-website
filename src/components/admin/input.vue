<template>
  <!-- Boolean Switch Row -->
  <div
    v-if="type === 'boolean'"
    class="flex items-center justify-between gap-4 px-4 py-3 rounded-xl bg-[#F3F7F9] border border-[#E2ECEF]"
  >
    <label v-if="label" :for="inputId" class="text-sm font-medium text-[#1C2B33] cursor-pointer">
      {{ label }}
    </label>
    <div class="switch-wrapper">
      <input :id="inputId" v-model="switchValue" type="checkbox" class="switch-input" />
      <label :for="inputId" class="switch-label"></label>
    </div>
  </div>

  <!-- Standard / Select / Datepicker / File Stacked Field -->
  <div v-else class="flex flex-col gap-1.5">
    <label v-if="label" :for="inputId" class="text-xs font-semibold text-[#5A6B75]">
      {{ label }}
      <span v-if="required" class="text-[#CF3E4B] ml-0.5">*</span>
    </label>

    <!-- Select Dropdown -->
    <select
      v-if="type === 'select'"
      :id="inputId"
      :value="modelValue"
      :disabled="disabled"
      :required="required"
      class="w-full h-10 px-3.5 rounded-xl bg-[#F3F7F9] border text-sm text-[#1C2B33] outline-none transition-all focus:bg-white focus:border-[#2A728D] focus:ring-2 focus:ring-[#2A728D]/15 cursor-pointer"
      :class="hasError ? 'border-[#CF3E4B]' : 'border-[#E2ECEF]'"
      @change="handleSelect"
    >
      <option value="" disabled>{{ placeholder || "請選擇" }}</option>
      <option v-for="opt in options" :key="opt.value" :value="opt.value">
        {{ opt.label }}
      </option>
    </select>

    <!-- Datepicker -->
    <div
      v-else-if="type === 'datetime'"
      class="rounded-xl bg-[#F3F7F9] border px-2 py-0.5 transition-all focus-within:bg-white focus-within:border-[#2A728D] focus-within:ring-2 focus-within:ring-[#2A728D]/15"
      :class="hasError ? 'border-[#CF3E4B]' : 'border-[#E2ECEF]'"
    >
      <VueDatePicker
        :model-value="modelValue as number"
        teleport-center
        :placeholder="placeholder"
        :disabled="disabled"
        class="w-full"
        @update:model-value="handleDateUpdate"
      />
    </div>

    <!-- File Upload -->
    <div v-else-if="type === 'file'">
      <input ref="fileInput" type="file" accept="image/*" hidden @change="handleUploadChange" />
      <button
        type="button"
        :disabled="isUploading"
        class="w-full flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl bg-[#F3F7F9] hover:bg-[#EBF2F5] border border-dashed transition-colors cursor-pointer text-left disabled:opacity-60"
        :class="hasError ? 'border-[#CF3E4B]' : 'border-[#C4D6DD]'"
        @click="handleUploadClick"
      >
        <div class="flex items-center gap-2.5 min-w-0">
          <span class="w-8 h-8 rounded-lg bg-white text-[#2A728D] flex items-center justify-center shrink-0 shadow-2xs">
            <fa-icon :icon="isUploading ? 'spinner' : 'cloud-arrow-up'" :class="{ 'animate-spin': isUploading }" class="text-sm" />
          </span>
          <span class="text-xs truncate" :class="modelValue ? 'text-[#1C2B33] font-medium' : 'text-[#8FA0AA]'">
            {{ isUploading ? "圖片上傳中..." : modelValue || placeholder || "點擊選擇圖片上傳" }}
          </span>
        </div>
        <span class="text-xs font-semibold text-[#2A728D] shrink-0">
          {{ modelValue ? "更換" : "上傳" }}
        </span>
      </button>
      <p v-if="uploadError" class="mt-1 text-xs text-[#CF3E4B]">{{ uploadError }}</p>
    </div>

    <!-- Text / Number / Password Input -->
    <input
      v-else
      :id="inputId"
      :type="currentType"
      :value="modelValue"
      :placeholder="placeholder"
      :disabled="disabled"
      :required="required"
      :readonly="readonly"
      :min="min"
      :max="max"
      :step="step"
      class="w-full h-10 px-3.5 rounded-xl bg-[#F3F7F9] border text-sm text-[#1C2B33] placeholder:text-[#9AAAB4] outline-none transition-all focus:bg-white focus:border-[#2A728D] focus:ring-2 focus:ring-[#2A728D]/15"
      :class="hasError ? 'border-[#CF3E4B]' : 'border-[#E2ECEF]'"
      @input="handleInput"
      @focus="emit('focus', $event)"
      @blur="emit('blur', $event)"
      @keydown="emit('keydown', $event)"
    />

    <!-- Validation Error Message -->
    <p v-if="hasError" class="text-xs text-[#CF3E4B] mt-0.5">
      {{ errorMessage }}
    </p>

    <!-- Helper Text -->
    <p v-else-if="helperText" class="text-xs text-[#8FA0AA] mt-0.5">
      {{ helperText }}
    </p>
  </div>
</template>

<script lang="ts" setup>
import "@vuepic/vue-datepicker/dist/main.css";

import { ref, computed, onMounted } from "vue";
import VueDatePicker from "@vuepic/vue-datepicker";
import { uploadFileApi } from "@/request/upload";

defineOptions({ name: "AdminInput" });

type InputValue = string | number | Date | boolean | File | Blob;

export interface SelectOption {
  label: string;
  value: string;
}

interface Props {
  modelValue?: InputValue;
  type?: "text" | "number" | "password" | "datetime" | "boolean" | "file" | "select";
  options?: SelectOption[];
  label?: string;
  placeholder?: string;
  disabled?: boolean;
  readonly?: boolean;
  required?: boolean;
  min?: string | number;
  max?: string | number;
  step?: string | number;
  icon?: string;
  errorMessage?: string;
  helperText?: string;
  page: string;
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: "",
  type: "text",
  options: () => [],
  label: "",
  placeholder: "",
  disabled: false,
  readonly: false,
  required: false,
  min: undefined,
  max: undefined,
  step: undefined,
  icon: "",
  errorMessage: "",
  helperText: "",
});

const emit = defineEmits<{
  "update:modelValue": [value: InputValue];
  focus: [event: FocusEvent];
  blur: [event: FocusEvent];
  keydown: [event: KeyboardEvent];
}>();

const fileInput = ref<HTMLInputElement | null>(null);
const inputId = ref("");
const isUploading = ref(false);
const uploadError = ref("");

const hasError = computed(() => Boolean(props.errorMessage));
const currentType = computed(() => props.type);

const switchValue = computed({
  get() {
    return Boolean(props.modelValue);
  },
  set(newValue: boolean) {
    emit("update:modelValue", newValue);
  },
});

const handleInput = (event: Event) => {
  const target = event.target as HTMLInputElement;
  let value: InputValue = target.value;

  if (props.type === "number") {
    value = value !== "" ? Number(value) : "";
  }

  emit("update:modelValue", value);
};

const handleSelect = (event: Event) => {
  const target = event.target as HTMLSelectElement;
  emit("update:modelValue", target.value);
};

const handleDateUpdate = (value: Date) => {
  emit("update:modelValue", value);
};

const handleUploadClick = () => {
  fileInput.value?.click();
};

const handleUploadChange = async (event: Event) => {
  uploadError.value = "";
  const target = event.target as HTMLInputElement;
  if (!target.files || target.files.length === 0) return;

  isUploading.value = true;
  try {
    const { data } = await uploadFileApi(target.files[0], props.page);
    if (!data?.url) {
      uploadError.value = "上傳失敗，未取得圖片路徑";
      return;
    }
    emit("update:modelValue", data.url);
  } catch (error: any) {
    uploadError.value = error?.response?.data?.message || "圖片上傳失敗，請確認格式與大小（10MB 內）";
  } finally {
    isUploading.value = false;
    target.value = "";
  }
};

onMounted(() => {
  inputId.value = `admin-input-${Math.random().toString(36).slice(2, 10)}`;
});
</script>

<style lang="scss" scoped>
.switch-wrapper {
  display: inline-flex;
  align-items: center;
}

.switch-input {
  height: 0;
  width: 0;
  visibility: hidden;
  position: absolute;
}

.switch-label {
  cursor: pointer;
  width: 44px;
  height: 24px;
  background: #c8d6dd;
  display: block;
  border-radius: 9999px;
  position: relative;
  transition: background-color 0.2s ease;
}

.switch-label::after {
  content: "";
  position: absolute;
  top: 2px;
  left: 2px;
  width: 20px;
  height: 20px;
  background: #fff;
  border-radius: 50%;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.16);
  transition: transform 0.2s ease;
}

.switch-input:checked + .switch-label {
  background: #2a728d;
}

.switch-input:checked + .switch-label::after {
  transform: translateX(20px);
}

:deep([data-test-id="dp-input"]) {
  background: transparent;
  border: none;
  font-size: 0.875rem;
  color: #1c2b33;
}
</style>
