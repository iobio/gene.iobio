export default {
  id: 'analyst', name: 'Analyst', dark: true, mode: 'advanced',
  ui: {
    colors: { primary: 'cyan', neutral: 'zinc' },
    button: { defaultVariants: { size: 'xs' } },
    input: { defaultVariants: { size: 'xs' } },
    select: { defaultVariants: { size: 'xs' } },
    inputNumber: { defaultVariants: { size: 'xs' } },
    badge: { defaultVariants: { size: 'sm', variant: 'subtle' } },
    table: { slots: { th: 'py-1.5 px-2.5 text-xs', td: 'py-1 px-2.5 text-xs' } }
  }
}
