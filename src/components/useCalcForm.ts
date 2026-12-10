import { useEffect, useRef } from 'react'
import { snapshotExample, wireExampleControls } from './exampleControls.ts'

/**
 * Mount an Origin island binder once. Islands own the DOM after this;
 * formulas stay in src/calcs. Example values are the inputs' defaults.
 */
export function useCalcForm(bind: (form: HTMLFormElement) => void) {
  const ref = useRef<HTMLFormElement>(null)
  const bound = useRef(false)

  useEffect(() => {
    const form = ref.current
    if (!form || bound.current) return
    bound.current = true
    form.querySelectorAll('template').forEach((node) => {
      const tpl = node as HTMLTemplateElement
      if (tpl.content.childElementCount === 0) {
        while (tpl.firstChild) tpl.content.appendChild(tpl.firstChild)
      }
    })
    const example = snapshotExample(form)
    bind(form)
    wireExampleControls(form, example)
  }, [bind])

  return ref
}
