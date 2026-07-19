import { useState, type ReactElement } from 'react'
import { Photobooth } from '../../Photobooth'

/**
 * Sandbox for the adapted photobooth.html booth.
 * Open: ?preview=pinterest&exp=photobooth
 */
export function PhotoboothKeepsake(): ReactElement {
	const [open, setOpen] = useState(true)

	return (
		<div className="pin-exp pin-exp--keepsake">
			<p className="pin-exp__note">
				Adapted from photobooth.html — Coquette + Sakura frames, opt-in camera,
				upload, filters, save strip. On the gift path this opens from Closing
				after the wish.
			</p>
			{!open ? (
				<button
					type="button"
					className="closing__more"
					onClick={() => setOpen(true)}
				>
					open photobooth
				</button>
			) : null}
			<Photobooth open={open} onClose={() => setOpen(false)} />
		</div>
	)
}
