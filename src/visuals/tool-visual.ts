export function toolVisualRoot(form: HTMLFormElement): HTMLElement | null {
	return form.querySelector('[data-tool-visual]')
}

export function showToolVisualEmpty(form: HTMLFormElement): void {
	const root = toolVisualRoot(form)
	if (!root) return
	root.dataset.state = 'empty'
	root.removeAttribute('aria-label')
	root.querySelector('[data-tool-visual-mount]')?.replaceChildren()
}

export function showToolVisualSvg(form: HTMLFormElement, svg: SVGSVGElement): void {
	const root = toolVisualRoot(form)
	if (!root) return
	root.dataset.state = 'ready'
	const label = svg.getAttribute('aria-label')
	if (label) root.setAttribute('aria-label', label)
	root.querySelector('[data-tool-visual-mount]')?.replaceChildren(svg)
}
