import { useState, type ReactElement } from 'react'
import { SparkleTrail } from '../../accents/SparkleTrail'

/**
 * Phase 1 optional — cursor / trail feel inside the pinterest lab.
 */
export function CursorBoard(): ReactElement {
	const [trailOn, setTrailOn] = useState(true)

	return (
		<div className="pin-exp pin-exp--cursor pin-exp--cursor-active">
			<p className="pin-exp__note">
				Sparkle trail scoped to this panel — promote later onto denser boards if
				it feels right.
			</p>
			<div className="pin-cursor-stage">
				<p>move here · soft blush trail</p>
				<button
					type="button"
					className="pin-preview__chip"
					aria-pressed={trailOn}
					onClick={() => setTrailOn((v) => !v)}
				>
					{trailOn ? 'trail on' : 'trail off'}
				</button>
			</div>
			<SparkleTrail enabled={trailOn} activeIn=".pin-exp--cursor-active" />
		</div>
	)
}
