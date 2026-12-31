<template>
  <div v-if="loading" class="w-full aspect-[16/6] sm:aspect-[16/5] rounded-2xl bg-[#F3F7F9] animate-pulse"></div>

  <div v-else-if="list.length > 0" class="relative group">
    <div class="embla rounded-2xl overflow-hidden shadow-[0_6px_24px_rgba(28,43,51,0.06)] bg-[#F3F7F9]">
      <div ref="emblaRef" class="embla__viewport">
        <div class="embla__container">
          <div v-for="item in list" :key="item.id" class="embla__slide">
            <a
              v-if="item.link && item.link.startsWith('http')"
              :href="item.link"
              target="_blank"
              rel="noopener noreferrer"
              class="block"
            >
              <lazy-image :path="item.image" :width="1600" :height="500" class="w-full h-auto" :alt="item.name || '活動橫幅'" />
            </a>
            <router-link v-else-if="item.link" :to="item.link" class="block">
              <lazy-image :path="item.image" :width="1600" :height="500" class="w-full h-auto" :alt="item.name || '活動橫幅'" />
            </router-link>
            <div v-else>
              <lazy-image :path="item.image" :width="1600" :height="500" class="w-full h-auto" :alt="item.name || '活動橫幅'" />
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Prev / Next Arrows (only when multiple slides) -->
    <template v-if="list.length > 1">
      <button
        type="button"
        aria-label="上一則廣告"
        class="hidden sm:flex absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/85 hover:bg-white text-[#1C2B33] shadow-md items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer z-10"
        @click="scrollPrev"
      >
        <fa-icon icon="angle-left" class="text-sm" />
      </button>
      <button
        type="button"
        aria-label="下一則廣告"
        class="hidden sm:flex absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/85 hover:bg-white text-[#1C2B33] shadow-md items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer z-10"
        @click="scrollNext"
      >
        <fa-icon icon="angle-right" class="text-sm" />
      </button>
    </template>

    <!-- Indicator Dots -->
    <div v-if="scrollSnaps.length > 1" class="flex justify-center items-center gap-2 pt-3">
      <button
        v-for="(_, index) in scrollSnaps"
        :key="index"
        type="button"
        :aria-label="`切換至第 ${index + 1} 則廣告`"
        class="h-2 rounded-full transition-all duration-300 cursor-pointer border-0 p-0"
        :class="index === selectedIndex ? 'w-6 bg-[#477182]' : 'w-2 bg-[#D0DCE2] hover:bg-[#9FB4BE]'"
        @click="scrollTo(index)"
      ></button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, nextTick, onMounted, onUnmounted } from "vue";
import { RouterLink } from "vue-router";
import useEmblaCarousel from "embla-carousel-vue";
import type { Advertise } from "@/types/advertise";
import LazyImage from "@/components/lazyImage.vue";

defineOptions({ name: "ClientBanner" });

const props = withDefaults(
  defineProps<{
    list: Advertise[];
    loading?: boolean;
  }>(),
  {
    loading: false,
  },
);

const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true });

const selectedIndex = ref(0);
const scrollSnaps = ref<number[]>([]);

const scrollTo = (index: number) => emblaApi.value?.scrollTo(index);
const scrollPrev = () => emblaApi.value?.scrollPrev();
const scrollNext = () => emblaApi.value?.scrollNext();

const onSelect = () => {
  if (!emblaApi.value) return;
  selectedIndex.value = emblaApi.value.selectedScrollSnap();
};

const onInit = () => {
  if (!emblaApi.value) return;
  scrollSnaps.value = emblaApi.value.scrollSnapList();
  onSelect();
};

const bindEmbla = () => {
  if (!emblaApi.value) return;
  onInit();
  emblaApi.value.on("select", onSelect);
  emblaApi.value.on("reInit", onInit);
};

onMounted(bindEmbla);

watch(
  () => props.list,
  async () => {
    await nextTick();
    if (emblaApi.value) {
      emblaApi.value.reInit();
      onInit();
    }
  },
  { deep: true },
);

onUnmounted(() => {
  if (!emblaApi.value) return;
  emblaApi.value.off("select", onSelect);
  emblaApi.value.off("reInit", onInit);
});
</script>

<style lang="scss" scoped>
.embla {
  overflow: hidden;
}

.embla__container {
  display: flex;
}

.embla__slide {
  flex: 0 0 100%;
  min-width: 0;
}
</style>
