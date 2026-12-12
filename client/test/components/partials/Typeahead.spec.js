import { describe, it, expect, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import Typeahead from '../../../app/components/partials/Typeahead.vue'

const genes = [{ gene_name: 'BRCA1' }, { gene_name: 'BRCA2' }, { gene_name: 'TP53' }]

const tick = () => new Promise(resolve => setTimeout(resolve, 5))

// The component finds its input on the tick after mounting.
async function setup(props = {}) {
  document.body.innerHTML = '<input id="gene-input">'
  const wrapper = mount(Typeahead, {
    props: { target: '#gene-input', data: genes, itemKey: 'gene_name', debounce: 0, ...props },
    attachTo: document.body
  })
  await tick()
  return { wrapper, input: document.getElementById('gene-input') }
}


describe('Typeahead', () => {
  afterEach(() => { document.body.innerHTML = '' })

  it('lists matching items as the user types', async () => {
    const { wrapper, input } = await setup()
    input.value = 'brc'
    input.dispatchEvent(new Event('input'))
    await tick()
    expect(wrapper.vm.items.map(i => i.gene_name)).toEqual(['BRCA1', 'BRCA2'])
    wrapper.unmount()
  })

  it('emits the picked item and fills the input on Enter', async () => {
    const { wrapper, input } = await setup()
    input.value = 'tp'
    input.dispatchEvent(new Event('input'))
    await tick()
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }))
    expect(wrapper.emitted('update:modelValue').pop()[0]).toEqual({ gene_name: 'TP53' })
    expect(input.value).toBe('TP53')
    wrapper.unmount()
  })

  it('uses asyncFunction when given', async () => {
    const { wrapper, input } = await setup({ data: null, asyncFunction: (q, done) => done([{ gene_name: q.toUpperCase() + '1' }]) })
    input.value = 'abc'
    input.dispatchEvent(new Event('input'))
    await tick()
    expect(wrapper.vm.items).toEqual([{ gene_name: 'ABC1' }])
    wrapper.unmount()
  })
})
