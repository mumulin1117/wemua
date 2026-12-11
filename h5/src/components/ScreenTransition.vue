<script setup lang="ts">
import { reducedMotion } from '../composables/viewport';
const emit = defineEmits<{ afterLeave: [] }>();

export type MotionKind = 'none' | 'push' | 'pop' | 'present' | 'dismiss' | 'sheet' | 'alert' | 'cover' | 'fade';
const props = defineProps<{ kind: MotionKind }>();

function retire(element: Element) {
  if (!(element instanceof HTMLElement)) return;
  element.setAttribute('aria-hidden', 'true');
  if (['sheet', 'alert', 'cover', 'fade'].includes(props.kind)) {
    // 退场时保留遮罩接住第二次轻点；旧面板立即停止接收交互。
    for (const child of element.children) {
      if (child instanceof HTMLElement) child.inert = true;
    }
    return;
  }
  // 导航离场页只剩视觉作用，不能获得焦点或执行原来的按钮操作。
  element.inert = true;
}
</script>

<template>
  <Transition :name="'ios-' + props.kind" :css="props.kind !== 'none' && !reducedMotion" @after-leave="emit('afterLeave')" @before-leave="retire">
    <slot />
  </Transition>
</template>
