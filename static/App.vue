<script lang="ts" setup>
import { defineAsyncComponent } from 'vue'
import IframeLayout from '~/components/layout/IframeLayout.vue'
import { usePage } from './inertia'

const pages: Record<string, ReturnType<typeof defineAsyncComponent>> = {
  'simulateurs/simulateur': defineAsyncComponent(() => import('~/pages/simulateurs/simulateur.vue')),
  'simulateurs/recapitulatif': defineAsyncComponent(() => import('~/pages/simulateurs/recapitulatif.vue')),
  'simulateurs/resultats': defineAsyncComponent(() => import('~/pages/simulateurs/resultats.vue')),
  'content/aides/resultats-aide': defineAsyncComponent(() => import('~/pages/content/aides/resultats-aide.vue')),
  'content/pages/page': defineAsyncComponent(() => import('~/pages/content/pages/page.vue')),
}

const page = usePage()
</script>

<template>
  <IframeLayout>
    <component
      :is="pages[page.component]"
      v-if="pages[page.component]"
      :key="page.url"
    />
  </IframeLayout>
</template>
