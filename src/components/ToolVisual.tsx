type ToolVisualProps = {
	/** CalcShell slot name. Later tools pass `visual` to sit under the result card. */
	slot?: string
	emptyMessage?: string
}

/**
 * Shared live-diagram slot for calculator pages.
 * Islands paint an SVG into `[data-tool-visual-mount]` from the same compute
 * result as the result card. Later tools plug in by rendering this slot and
 * calling a visual renderer from their binder.
 */
export default function ToolVisual({
	emptyMessage = 'Enter values to see a diagram.',
}: ToolVisualProps) {
	return (
		<div className="tool-visual" data-tool-visual data-state="empty">
			<div className="tool-visual-frame">
				<div data-tool-visual-mount />
				<p className="tool-visual-empty" data-tool-visual-empty>
					{emptyMessage}
				</p>
			</div>
		</div>
	)
}
