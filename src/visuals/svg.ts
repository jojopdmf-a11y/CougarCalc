const SVG_NS = 'http://www.w3.org/2000/svg'

export function svgEl<K extends keyof SVGElementTagNameMap>(
	name: K,
	attrs: Record<string, string | number | undefined> = {},
	...children: Array<Node | string | null | undefined>
): SVGElementTagNameMap[K] {
	const node = document.createElementNS(SVG_NS, name)
	for (const [key, value] of Object.entries(attrs)) {
		if (value === undefined) continue
		node.setAttribute(key, String(value))
	}
	for (const child of children) {
		if (child == null) continue
		node.append(typeof child === 'string' ? document.createTextNode(child) : child)
	}
	return node
}

export function svgTitleDesc(title: string, desc: string): [SVGTitleElement, SVGDescElement] {
	return [svgEl('title', {}, title), svgEl('desc', {}, desc)]
}
