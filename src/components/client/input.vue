<template>
  <div class="flex flex-col gap-y-1">
    <label class="text-sm text-gray-700">
      {{ props.label }}
      <span v-if="props.required" class="text-red-500">*</span>
    </label>
    <input
      :type="props.type"
      :required="props.required"
      :placeholder="props.placeholder"
      class="border border-gray-300 rounded text-sm text-gray-900 p-2 outline-none focus:border-[#477182]"
      :value="props.modelValue"
      @input="emit('update:modelValue', ($event.target as HTMLInputElement).value)"
    />
  </div>
</template>

<script lang="ts" setup>
defineOptions({
  name: "ClientInput",
});

const props = withDefaults(
  defineProps<{
    label?: string;
    modelValue?: string;
    required?: boolean;
    type?: string;
    placeholder?: string;
  }>(),
  {
    type: "text",
    placeholder: "",
  },
);

const emit = defineEmits<{
  "update:modelValue": [value: string];
}>();
</script>
