/** Shared controls for every calculator: clear the form, or put the published example back. */
export default function ExampleActions() {
	return (
		<div className="actions example-actions">
			<button className="btn-secondary" type="button" data-load-example>
				Load example
			</button>
			<button className="btn-secondary" type="button" data-start-blank>
				Start blank
			</button>
		</div>
	)
}
