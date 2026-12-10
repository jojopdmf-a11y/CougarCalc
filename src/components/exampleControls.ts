/**
 * Prefill lives on each input's default value (the published worked example).
 * These helpers clear that, or put it back, including repeating rows.
 */

type ControlSnap = { kind: 'check'; checked: boolean } | { kind: 'value'; value: string }

type RowListSnap = {
	list: HTMLElement
	addButton: HTMLButtonElement | null
	rows: ControlSnap[][]
}

export type ExampleSnapshot = {
	lists: RowListSnap[]
	pressed: { el: HTMLElement; pressed: boolean }[]
}

function isField(el: Element): el is HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement {
	if (el instanceof HTMLTextAreaElement || el instanceof HTMLSelectElement) return true
	if (el instanceof HTMLInputElement) {
		return el.type !== 'button' && el.type !== 'submit' && el.type !== 'reset'
	}
	return false
}

function fieldsIn(root: ParentNode): Array<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement> {
	return [...root.querySelectorAll('input, select, textarea')].filter(isField)
}

function readControl(el: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement): ControlSnap {
	if (el instanceof HTMLInputElement && (el.type === 'checkbox' || el.type === 'radio')) {
		return { kind: 'check', checked: el.checked }
	}
	return { kind: 'value', value: el.value }
}

function writeControl(
	el: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement,
	snap: ControlSnap,
): void {
	if (snap.kind === 'check') {
		if (el instanceof HTMLInputElement) el.checked = snap.checked
		return
	}
	if (el instanceof HTMLInputElement && (el.type === 'checkbox' || el.type === 'radio')) return
	el.value = snap.value
}

function rowNodes(list: HTMLElement): HTMLElement[] {
	return [...list.querySelectorAll<HTMLElement>(':scope > [data-row], :scope > [data-string-row]')]
}

export function snapshotExample(form: HTMLFormElement): ExampleSnapshot {
	const lists = [...form.querySelectorAll<HTMLElement>('[data-row-list], [data-string-rows]')]
	return {
		lists: lists.map((list) => ({
			list,
			addButton: (list.parentElement ?? list).querySelector<HTMLButtonElement>('[data-add-row]'),
			rows: rowNodes(list).map((row) => fieldsIn(row).map(readControl)),
		})),
		pressed: [...form.querySelectorAll<HTMLElement>('[aria-pressed]')].map((el) => ({
			el,
			pressed: el.getAttribute('aria-pressed') === 'true',
		})),
	}
}

function restoreDefaults(form: HTMLFormElement): void {
	for (const el of fieldsIn(form)) {
		if (el instanceof HTMLInputElement && (el.type === 'checkbox' || el.type === 'radio')) {
			el.checked = el.defaultChecked
		} else if (el instanceof HTMLSelectElement) {
			const selected = [...el.options].find((option) => option.defaultSelected)
			el.value = selected ? selected.value : (el.options[0]?.value ?? '')
		} else {
			el.value = el.defaultValue
		}
	}
}

function restoreRows(snap: ExampleSnapshot): void {
	for (const listSnap of snap.lists) {
		let rows = rowNodes(listSnap.list)
		while (rows.length > listSnap.rows.length) {
			rows.at(-1)?.remove()
			rows = rowNodes(listSnap.list)
		}
		let guard = 0
		while (rows.length < listSnap.rows.length && listSnap.addButton && guard < 12) {
			guard += 1
			const before = rows.length
			listSnap.addButton.click()
			rows = rowNodes(listSnap.list)
			if (rows.length === before) break
		}
		rows.forEach((row, index) => {
			const saved = listSnap.rows[index]
			if (!saved) return
			const live = fieldsIn(row)
			saved.forEach((control, controlIndex) => {
				const el = live[controlIndex]
				if (el) writeControl(el, control)
			})
		})
	}
}

function paint(form: HTMLFormElement): void {
	form.querySelectorAll('select').forEach((el) => {
		el.dispatchEvent(new Event('change', { bubbles: true }))
	})
	form.querySelectorAll<HTMLInputElement>('input[type="radio"]:checked, input[type="checkbox"]').forEach((el) => {
		el.dispatchEvent(new Event('change', { bubbles: true }))
	})
	form.dispatchEvent(new Event('input', { bubbles: true }))
	form.dispatchEvent(new Event('change', { bubbles: true }))
}

export function startBlank(form: HTMLFormElement): void {
	for (const el of fieldsIn(form)) {
		if (el instanceof HTMLInputElement && (el.type === 'checkbox' || el.type === 'radio')) {
			el.checked = false
		} else if (el instanceof HTMLSelectElement) {
			if ([...el.options].some((option) => option.value === '')) el.value = ''
		} else {
			el.value = ''
		}
	}
	form.querySelectorAll<HTMLElement>('[aria-pressed]').forEach((el) => {
		el.setAttribute('aria-pressed', 'false')
	})
	paint(form)
}

export function loadExample(form: HTMLFormElement, snap: ExampleSnapshot): void {
	restoreRows(snap)
	restoreDefaults(form)
	restoreRows(snap)
	for (const item of snap.pressed) {
		item.el.setAttribute('aria-pressed', item.pressed ? 'true' : 'false')
	}
	paint(form)
}

export function wireExampleControls(form: HTMLFormElement, snap: ExampleSnapshot): void {
	form.querySelector<HTMLButtonElement>('[data-start-blank]')?.addEventListener('click', () => {
		startBlank(form)
	})
	form.querySelector<HTMLButtonElement>('[data-load-example]')?.addEventListener('click', () => {
		loadExample(form, snap)
	})
}
