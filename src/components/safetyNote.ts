/**
 * One short line for the result card. The full warning stays on the page
 * below the result; this only picks a sentence the page already publishes.
 */
export function shortSafetyNote(warning: string): string {
	const parts = warning
		.split(/(?<=[.!])\s+/)
		.map((part) => part.trim())
		.filter(Boolean)
	const important = parts.find((part) => /irreversible|dosimeter|500 mA|life-safety|hearing-dose/i.test(part))
	if (important) return important
	const first = parts[0] ?? warning
	if (parts[1] && first.length < 48) return `${first} ${parts[1]}`
	return first
}
