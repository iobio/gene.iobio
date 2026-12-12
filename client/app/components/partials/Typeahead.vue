<!--
  Small stand-in for uiv's Typeahead, which only supports Vue 2.

  It keeps the subset of uiv's API that gene.iobio uses, so the callers'
  templates barely change:
    - target:         CSS selector of the <input> (or a wrapper around it) to attach to
    - v-model:        the selected item (undefined until one is picked)
    - data:           a static array to filter, or
    - async-function: function(query, done) that calls done(items)
    - item-key:       the field shown in the input and used for matching
    - limit:          maximum items shown
    - force-select:   clear the model when the user edits the text after picking
    - preselect:      highlight the first item when the list opens (default true)
    - #item slot:     { items, activeIndex, select, highlight }, same as uiv
-->
<template>
  <Teleport to="body">
    <ul
      v-show="open && items.length > 0"
      class="dropdown-menu iobio-typeahead"
      :style="menuStyle"
      @mousedown.prevent
    >
      <slot name="item" :items="items" :active-index="activeIndex" :select="select" :highlight="highlight">
        <li
          v-for="(item, index) in items"
          :key="index"
          :class="{ active: activeIndex === index }"
        >
          <a role="button" @click="select(item)"><span v-html="highlight(item)"></span></a>
        </li>
      </slot>
    </ul>
  </Teleport>
</template>

<script>
export default {
  name: 'Typeahead',
  props: {
    modelValue:    { default: undefined },
    target:        { type: String, required: true },
    data:          { type: Array, default: null },
    asyncFunction: { type: Function, default: null },
    itemKey:       { type: String, default: null },
    limit:         { type: Number, default: 10 },
    forceSelect:   { type: Boolean, default: false },
    preselect:     { type: Boolean, default: true },
    debounce:      { type: Number, default: 200 },
    ignoreCase:    { type: Boolean, default: true },
    matchStart:    { type: Boolean, default: false }
  },
  emits: ['update:modelValue'],
  data() {
    return {
      inputEl: null,
      items: [],
      open: false,
      activeIndex: -1,
      query: '',
      menuStyle: {},
      timer: null,
      settingValue: false,
      requestId: 0
    }
  },
  watch: {
    modelValue(value) {
      // Keep the input text in step when the parent sets the model directly.
      if (value && this.inputEl) {
        const text = this.itemText(value)
        if (this.inputEl.value !== text) {
          this.setInputValue(text)
        }
      }
    }
  },
  mounted() {
    this.$nextTick(() => this.attach())
  },
  beforeUnmount() {
    this.detach()
    clearTimeout(this.timer)
  },
  methods: {
    attach() {
      let el = document.querySelector(this.target)
      if (el && el.tagName !== 'INPUT' && el.tagName !== 'TEXTAREA') {
        el = el.querySelector('input, textarea')
      }
      if (!el) {
        console.warn('Typeahead: target not found', this.target)
        return
      }
      this.inputEl = el
      el.setAttribute('autocomplete', 'off')
      el.addEventListener('input', this.onInput)
      el.addEventListener('keydown', this.onKeyDown)
      el.addEventListener('blur', this.onBlur)
      el.addEventListener('focus', this.onFocus)
    },
    detach() {
      const el = this.inputEl
      if (!el) return
      el.removeEventListener('input', this.onInput)
      el.removeEventListener('keydown', this.onKeyDown)
      el.removeEventListener('blur', this.onBlur)
      el.removeEventListener('focus', this.onFocus)
      this.inputEl = null
    },
    itemText(item) {
      if (item == null) return ''
      return this.itemKey && typeof item === 'object' ? String(item[this.itemKey] ?? '') : String(item)
    },
    setInputValue(text) {
      // Fire an input event so the field's own v-model sees the new text,
      // but don't treat it as the user typing.
      this.settingValue = true
      this.inputEl.value = text
      this.inputEl.dispatchEvent(new Event('input', { bubbles: true }))
      this.settingValue = false
    },
    onInput() {
      if (this.settingValue) return
      const value = this.inputEl.value
      this.query = value
      if (this.forceSelect && this.modelValue !== undefined) {
        this.$emit('update:modelValue', undefined)
      }
      clearTimeout(this.timer)
      if (!value) {
        this.close()
        return
      }
      this.timer = setTimeout(() => this.fetchItems(value), this.debounce)
    },
    onFocus() {
      if (this.items.length && this.inputEl.value) {
        this.openMenu()
      }
    },
    onBlur() {
      this.close()
    },
    fetchItems(query) {
      const id = ++this.requestId
      const show = (list) => {
        if (id !== this.requestId) return
        this.items = (list || []).slice(0, this.limit)
        this.activeIndex = this.preselect && this.items.length ? 0 : -1
        this.openMenu()
      }
      if (this.asyncFunction) {
        this.asyncFunction(query, show)
      } else if (this.data) {
        const q = this.ignoreCase ? query.toLowerCase() : query
        show(this.data.filter(item => {
          let text = this.itemText(item)
          if (this.ignoreCase) text = text.toLowerCase()
          return this.matchStart ? text.startsWith(q) : text.includes(q)
        }))
      }
    },
    openMenu() {
      if (!this.inputEl) return
      const rect = this.inputEl.getBoundingClientRect()
      this.menuStyle = {
        display: 'block',
        position: 'absolute',
        top: (rect.bottom + window.scrollY) + 'px',
        left: (rect.left + window.scrollX) + 'px',
        minWidth: rect.width + 'px',
        maxHeight: '300px',
        overflowY: 'auto',
        zIndex: 3000
      }
      this.open = true
    },
    close() {
      this.open = false
    },
    select(item) {
      if (item === undefined) return
      this.setInputValue(this.itemText(item))
      this.$emit('update:modelValue', item)
      this.close()
    },
    highlight(item) {
      const text = this.itemText(item)
      const escaped = text.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
      if (!this.query) return escaped
      const q = this.query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      return escaped.replace(new RegExp('(' + q + ')', this.ignoreCase ? 'ig' : 'g'), '<b>$1</b>')
    },
    onKeyDown(event) {
      if (!this.open || this.items.length === 0) return
      if (event.key === 'ArrowDown') {
        event.preventDefault()
        this.activeIndex = Math.min(this.activeIndex + 1, this.items.length - 1)
      } else if (event.key === 'ArrowUp') {
        event.preventDefault()
        this.activeIndex = Math.max(this.activeIndex - 1, 0)
      } else if (event.key === 'Enter') {
        if (this.activeIndex >= 0) {
          event.preventDefault()
          this.select(this.items[this.activeIndex])
        }
      } else if (event.key === 'Escape') {
        this.close()
      }
    }
  }
}
</script>

<style>
.iobio-typeahead > li.active > a {
  background-color: #e8e8e8;
}
</style>
