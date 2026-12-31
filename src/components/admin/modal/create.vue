<template>
  <baseModal :title="title" :size="columns === 2 ? 'lg' : 'md'" @close="emit('close')">
    <template #body>
      <form
        id="admin-entity-form"
        class="grid gap-4"
        :class="columns === 2 ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1'"
        @submit.prevent="onSubmit"
      >
        <div
          v-for="field in fields"
          :key="field.key"
          :class="columns === 2 && field.fullWidth ? 'sm:col-span-2' : ''"
        >
          <baseInput
            :label="field.label"
            :name="field.key"
            :type="field.type"
            :options="field.options"
            :placeholder="field.placeholder"
            :required="isFieldRequired(field.rules)"
            :error-message="errors[field.key]"
            :model-value="formValues[field.key]"
            :page="page"
            @update:model-value="(value: any) => setFieldValue(field.key, value)"
          />
          <div
            v-if="field.type === 'file' && formValues[field.key]"
            class="mt-3 p-2 rounded-2xl bg-[#F3F7F9] border border-[#E2ECEF] w-fit mx-auto"
          >
            <lazyImage
              class="w-auto h-36 rounded-xl object-cover"
              :path="formValues[field.key]"
              :height="200"
              :alt="field.label"
            />
          </div>
        </div>
      </form>
    </template>
    <template #footer>
      <div class="flex items-center justify-between gap-3">
        <button
          v-if="form?.id"
          type="button"
          :disabled="isSubmitting"
          class="h-10 px-4 rounded-xl bg-[#FDECEF] hover:bg-[#FAD6DD] text-[#CF3E4B] text-sm font-semibold cursor-pointer transition-colors disabled:opacity-50"
          @click="handleDelete"
        >
          刪除
        </button>
        <div v-else></div>

        <div class="flex items-center gap-2.5">
          <button
            type="button"
            class="h-10 px-5 rounded-xl bg-[#F3F7F9] hover:bg-[#E2ECEF] text-[#5A6B75] text-sm font-medium cursor-pointer transition-colors"
            @click="emit('close')"
          >
            取消
          </button>
          <button
            type="submit"
            form="admin-entity-form"
            :disabled="isSubmitting"
            class="h-10 px-6 rounded-xl bg-[#2A728D] hover:bg-[#215C73] active:scale-[0.98] text-white text-sm font-semibold cursor-pointer transition-all disabled:opacity-60 flex items-center gap-2 shadow-[0_4px_14px_rgba(42,114,141,0.25)]"
          >
            <fa-icon v-if="isSubmitting" icon="spinner" class="animate-spin text-xs" />
            <span>{{ isSubmitting ? "儲存中..." : "儲存" }}</span>
          </button>
        </div>
      </div>
    </template>
  </baseModal>
</template>

<script lang="ts" setup>
import { ref, watch } from "vue";
import { useForm } from "vee-validate";
import lazyImage from "@/components/lazyImage.vue";
import baseModal from "@/components/admin/modal.vue";
import baseInput, { type SelectOption } from "@/components/admin/input.vue";

export type FormField = {
  key: string;
  type: "text" | "number" | "password" | "datetime" | "boolean" | "file" | "select";
  options?: SelectOption[];
  label: string;
  placeholder?: string;
  rules?: string | Record<string, any>;
  fullWidth?: boolean;
};

const props = withDefaults(
  defineProps<{
    title: string;
    fields: FormField[];
    form?: Record<string, any>;
    page: string;
    columns?: 1 | 2;
  }>(),
  {
    columns: 1,
  },
);

const emit = defineEmits<{
  submit: [form: Record<string, any>];
  delete: [id: any];
  close: [];
}>();

const isSubmitting = ref(false);

const isFieldRequired = (rules?: string | Record<string, any>) => {
  if (!rules) return false;
  if (typeof rules === "string") return rules.includes("required");
  return Boolean(rules.required);
};

const validationSchema = props.fields.reduce(
  (schema, field) => {
    if (field.rules) {
      schema[field.key] = field.rules;
    }
    return schema;
  },
  {} as Record<string, any>,
);

const {
  handleSubmit,
  values: formValues,
  errors,
  setValues,
  resetForm,
  setFieldValue,
} = useForm({
  validationSchema,
});

const onSubmit = handleSubmit(async (values) => {
  if (isSubmitting.value) return;
  isSubmitting.value = true;
  try {
    emit("submit", values);
  } finally {
    window.setTimeout(() => {
      isSubmitting.value = false;
    }, 300);
  }
});

const handleDelete = () => {
  if (!props.form?.id) return;
  if (!window.confirm("確定要刪除這筆資料嗎？刪除後將無法復原。")) return;
  emit("delete", props.form.id);
};

watch(
  () => props.form,
  async (newData) => {
    if (newData) {
      resetForm();
      const cleanData: Record<string, any> = {};
      Object.keys(newData).forEach((key) => {
        const value = newData[key];
        if (value !== null && value !== undefined) {
          cleanData[key] = typeof value === "object" && value !== null ? JSON.parse(JSON.stringify(value)) : value;
        }
      });
      setValues(cleanData);
    } else {
      resetForm();
    }
  },
  { immediate: true, deep: true },
);
</script>
