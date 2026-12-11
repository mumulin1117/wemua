<script setup lang="ts">
import { ref, watch } from "vue";
import { t, type Tab } from "../services/state";
const props = defineProps<{ tab: Tab; startedAt?: number; homePage?: HTMLElement }>();
const weatherHeight = ref<number>();
// 小屏或较长昵称会让天气问候换行，跟随已排版的真实控件预留高度。
watch(() => props.homePage, (page, _, cleanup) => {
  const weather = page?.querySelector<HTMLElement>(".home-weather");
  if (!weather) return;
  const measure = () => { weatherHeight.value = weather.getBoundingClientRect().height; };
  measure();
  const observer = new ResizeObserver(measure);
  observer.observe(weather);
  cleanup(() => observer.disconnect());
}, { immediate: true, flush: "post" });
// 冷恢复的占位切换到真实首页容器时，让扫光接着原来的位置移动。
const elapsed = props.startedAt === undefined ? 0 : Math.max(0, performance.now() - props.startedAt);
</script>

<template>
  <section class="page tab-skeleton" :class="tab + '-skeleton'" :style="{ '--sheen-delay': -elapsed + 'ms' }"
    role="status" :aria-label="t('feedback.loading')" :data-testid="tab + '.skeleton'">
    <div v-if="tab === 'home'" aria-hidden="true">
      <div class="root-heading"><h1>Wemua</h1><i class="bell-shape"></i></div>
      <div class="home-tagline"><i class="line"></i><i class="line short"></i></div>
      <div class="weather-shape sheen" :style="{ height: weatherHeight && weatherHeight + 'px' }">
        <i class="weather-icon"></i><div><i class="line"></i><i class="line short"></i></div>
      </div>
      <div class="feed-filters"><i class="pill-shape"></i><i class="pill-shape"></i><i class="search-shape"></i></div>
      <div class="skeleton-moments">
        <div v-for="n in 3" :key="n" class="card-shape sheen">
          <div class="cover-shape"></div>
          <div class="caption-shape"><i class="line"></i><i class="line short"></i></div>
        </div>
      </div>
      <div class="directory-tabs"><i class="line"></i><i class="line"></i></div>
      <div class="room-list">
        <div v-for="n in 3" :key="n" class="room-shape sheen">
          <div><i class="line short"></i><i class="line"></i></div><i class="weather-icon"></i>
        </div>
      </div>
    </div>
    <div v-else-if="tab === 'me'" aria-hidden="true">
      <header class="me-toolbar"><i class="back-shape"></i><h1>{{ t('tab.me') }}</h1><i class="wallet-shape"></i><i class="gear-shape"></i></header>
      <div class="me-identity"><i class="avatar-shape sheen"></i><div class="line-group"><i class="line"></i><i class="line short"></i></div></div>
      <div class="me-bio"><i class="line"></i><i class="line short"></i></div>
      <div class="stats-shape"><div v-for="n in 4" :key="n"><i class="line short"></i><i class="line"></i></div></div>
      <div class="section-shape"><i class="line short"></i><div class="collection-shape sheen"></div></div>
      <div class="section-shape"><i class="line short"></i><div class="post-shape sheen"><i class="line"></i><i class="line short"></i></div></div>
    </div>
    <div v-else aria-hidden="true">
      <header class="root-heading"><h1>{{ t(tab === 'plaza' ? 'plaza.heading' : 'messages.heading') }}</h1></header>
      <p class="root-subtitle">{{ t(tab === 'plaza' ? 'plaza.subtitle' : 'messages.subtitle') }}</p>
      <template v-if="tab === 'plaza'">
        <div class="search-entry search-placeholder"><i class="line short"></i></div>
        <div class="plaza-banners"><div v-for="n in 2" :key="n" class="plaza-banner panel sheen"><i class="line"></i></div></div>
      </template>
      <div v-else class="question-banner panel question-shape sheen"><i class="question-art-shape"></i><div class="line-group"><i class="line"></i><i class="line short"></i></div></div>
      <div class="feed-filters"><i class="pill-shape"></i></div>
      <div v-if="tab === 'plaza'" class="feed-shapes">
        <div v-for="n in 3" :key="n" class="post-shape sheen">
          <div class="author-shape"><i class="avatar-shape"></i><i class="line short"></i></div>
          <i class="line"></i><i class="line short"></i>
          <div v-if="n === 2" class="media-shape"></div>
        </div>
      </div>
      <div v-else class="message-shapes">
        <div v-for="n in 5" :key="n" class="message-shape sheen">
          <i class="avatar-shape"></i><div class="line-group"><i class="line short"></i><i class="line"></i></div><i class="time-shape"></i>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.tab-skeleton {
  position: absolute;
  inset: 0;
  z-index: 1;
  overflow: hidden;
  padding-inline: max(15px, var(--safe-left)) max(15px, var(--safe-right));
  --placeholder: rgba(175, 156, 255, .22);
}
.line-group { flex: 1; min-width: 0; }
.panel, .post-shape, .message-shape, .collection-shape { background: #302d48; }
.search-placeholder, .panel { display: flex; align-items: center; box-shadow: none; }
.plaza-banner.panel::before { content: ""; position: absolute; left: 12px; width: 44px; height: 44px; border-radius: 50%; background: var(--placeholder); }
.question-art-shape { width: 48%; height: 64px; margin-right: 12px; background: var(--placeholder); border-radius: 12px; }
.feed-shapes, .message-shapes { display: grid; gap: 10px; }
.post-shape { padding: 15px 12px; border-radius: 15px; }
.author-shape, .message-shape { display: flex; gap: 10px; align-items: center; }
.author-shape { margin-bottom: 16px; }
.avatar-shape, .time-shape { display: block; background: var(--placeholder); }
.avatar-shape { width: 36px; height: 36px; flex: none; border-radius: 50%; }
.media-shape { margin-top: 14px; height: 120px; border-radius: 12px; background: var(--placeholder); }
.message-shapes { gap: 15px; margin: 15px 0; }
.message-shape { min-height: 79px; padding: 16px 12px; border-radius: 10px; }
.message-shape .avatar-shape { width: 46px; height: 46px; }
.time-shape { width: 26px; height: 8px; align-self: flex-start; border-radius: 4px; }
.me-toolbar > i { position: absolute; border-radius: 12px; background: var(--placeholder); }
.back-shape { left: 8px; width: 28px; height: 28px; }
.wallet-shape { right: 49px; width: 72px; height: 29px; }
.gear-shape { right: 16px; width: 20px; height: 20px; }
.me-identity .avatar-shape { width: 70px; height: 70px; }
.me-bio { padding-top: 5px; }
.stats-shape { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); margin-top: 27px; }
.stats-shape > div { display: grid; justify-items: center; align-content: center; gap: 6px; min-height: 48px; }
.stats-shape .line { margin: 0; }
.section-shape { margin: 17px 4px 0; }
.section-shape > .line { margin-bottom: 13px; }
.collection-shape { min-height: 176px; border-radius: 18px; }
.line, .bell-shape, .pill-shape, .weather-icon {
  display: block;
  background: var(--placeholder);
  border-radius: 6px;
}
.line { width: 70%; height: 10px; }
.line.short { width: 44%; }
.bell-shape { width: 42px; height: 42px; margin-block: 8px; border-radius: 15px; }
.home-tagline { justify-content: space-between; }
.home-tagline .line { width: 46%; }
.home-tagline .short { width: 20%; }
.weather-shape, .room-shape {
  display: flex;
  align-items: center;
  min-height: 85px;
  gap: 12px;
  padding: 10px 15px;
  background: linear-gradient(105deg, #494076, #373367 53%, #2c3a67);
  border-radius: 15px;
}
.weather-shape > div, .room-shape > div { flex: 1; }
.weather-icon { width: 56px; height: 56px; border-radius: 50%; }
.line + .line { margin-top: 9px; }
.home-tagline .line, .directory-tabs .line { margin-top: 0; }
.pill-shape { width: 78px; height: 26px; border-radius: 20px; }
.pill-shape + .pill-shape { width: 90px; background: var(--field); }
.search-shape { width: 16px; height: 16px; margin: 14px 14px 14px auto; border: 3px solid var(--placeholder); border-radius: 50%; }
.skeleton-moments { display: flex; gap: 10px; overflow: hidden; padding-bottom: 5px; }
.card-shape { background: #302d50; padding: 8px 5px; }
.cover-shape { height: 162px; border-radius: 10px; background: #423e6b; }
.card-shape:nth-child(2) .cover-shape { background: #393c67; }
.caption-shape { margin-top: 7px; padding: 11px 8px; height: 51px; background: #373355; border-radius: 10px; }
.directory-tabs { height: 44px; align-items: center; }
.directory-tabs .line { width: 66px; }
.room-shape {
  min-height: 105px;
  border-radius: 15px;
  background: linear-gradient(110deg, #383149, #302c49 65%, #2c304a);
}
.sheen { position: relative; overflow: hidden; }
@media (prefers-reduced-motion: no-preference) {
  .sheen::after {
    content: "";
    position: absolute;
    inset: 0;
    background: linear-gradient(105deg, transparent 24%, rgba(184, 172, 255, .16) 50%, transparent 76%);
    animation: tab-sheen 1s ease-in-out var(--sheen-delay) infinite;
  }
  @keyframes tab-sheen {
    from { transform: translateX(-100%); }
    to { transform: translateX(100%); }
  }
}
</style>
