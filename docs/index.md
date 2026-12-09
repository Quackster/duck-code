---
layout: home
hero:
  name: Duck Code CLI
  text: ' '
  actions:
    - theme: brand
      text: English
      link: en/
---

<script setup>
import { onMounted } from 'vue'
import { useRouter, withBase } from 'vitepress'

const router = useRouter()

onMounted(() => {
  router.go(withBase('/en/'))
})
</script>
