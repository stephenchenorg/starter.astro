<template>
  <div ref="container" />
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue';
import siteConfig from '@/site.config';
import { loadTurnstile } from '@/utils/loadTurnstile';

const props = withDefaults(defineProps<{
  theme?: 'auto' | 'dark' | 'light'
}>(), {
  theme: 'auto',
});

// 用法：<CloudflareTurnstile ref="turnstile" v-model:token="form.turnstile_token" />，送出後呼叫 turnstile.reset()
const token = defineModel<string>('token', { default: '' });

const container = ref<HTMLElement>();
let widgetId: string | undefined;

onMounted(async () => {
  const turnstile = await loadTurnstile();
  // script 載入期間元件可能已被卸載
  if (!container.value) return;

  widgetId = turnstile.render(container.value!, {
    sitekey: siteConfig.turnstileSiteKey,
    theme: props.theme,
    callback: (value: string) => {
      token.value = value;
    },
    // token 過期或驗證失敗時清空，避免送出已失效的 token
    'expired-callback': () => {
      token.value = '';
    },
    'error-callback': () => {
      token.value = '';
    },
  });
});

onBeforeUnmount(() => {
  if (widgetId) window.turnstile?.remove(widgetId);
});

// token 只能用一次：每次送出（不論成功失敗）後都要 reset 拿新的
function reset() {
  token.value = '';
  if (widgetId) window.turnstile?.reset(widgetId);
}

defineExpose({ reset });
</script>
