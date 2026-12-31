<template>
  <div class="flex flex-col gap-1.5">
    <label v-if="props.label" class="text-xs font-semibold text-[#5A6B75]">
      {{ props.label }}
      <span v-if="props.required" class="text-[#CF3E4B] ml-0.5">*</span>
    </label>
    <textarea
      v-if="props.multiline"
      :rows="3"
      :required="props.required"
      :placeholder="props.placeholder"
      class="rounded-xl bg-[#F4F7F9] border border-[#E2ECEF] text-sm text-[#1C2B33] placeholder:text-[#94A3AD] px-3.5 py-2.5 outline-none transition-all focus:bg-white focus:border-[#477182] focus:ring-2 focus:ring-[#477182]/15 resize-none"
      :value="props.modelValue"
      @input="emit('update:modelValue', ($event.target as HTMLTextAreaElement).value)"
    ></textarea>
    <input
      v-else
      :type="props.type"
      :required="props.required"
      :placeholder="props.placeholder"
      class="h-11 rounded-xl bg-[#F4F7F9] border border-[#E2ECEF] text-sm text-[#1C2B33] placeholder:text-[#94A3AD] px-3.5 outline-none transition-all focus:bg-white focus:border-[#477182] focus:ring-2 focus:ring-[#477182]/15"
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
    multiline?: boolean;
  }>(),
  {
    type: "text",
    placeholder: "",
    multiline: false,
  },
);

const emit = defineEmits<{
  "update:modelValue": [value: string];
}>();
</script>
