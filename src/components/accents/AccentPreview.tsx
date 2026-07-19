import { useState, type ReactElement } from 'react'
import { RibbonBow } from './RibbonBow'
import { ScallopFrame } from './ScallopFrame'
import { PaperWash } from './PaperWash'
import { SparkleTrail } from './SparkleTrail'

/**
 * Isolated gallery of the coquette-garden accents.
 * Open with `?preview=accents`.
 */
export function AccentPreview(): ReactElement {
	const [trailOn, setTrailOn] = useState(true)

	return (
		<div className="accent-preview">
			<PaperWash />

			<header className="accent-preview__hero">
				<p className="accent-preview__kicker">accent atelier</p>
				<h1 className="accent-preview__title">coquette garden kit</h1>
				<p className="accent-preview__lede">
					Soft accents still in play — wash, lace frames, sparkle trail.
				</p>
				<p className="accent-preview__hint">
					remove <code>?preview=accents</code> from the URL to return home
				</p>
			</header>

			<section className="accent-preview__panel" id="ribbon">
				<p className="accent-preview__label">01 — ribbon bow (atelier only)</p>
				<div className="accent-preview__stage">
					<RibbonBow />
				</div>
			</section>

			<section
				className="accent-preview__panel accent-preview__panel--trail"
				id="trail"
			>
				<p className="accent-preview__label">02 — sparkle cursor trail</p>
				<div className="accent-preview__stage accent-preview__stage--trail">
					<p className="accent-preview__stage-copy">
						move your cursor here · live on heart / dive / age
					</p>
					<button
						type="button"
						className="accent-preview__toggle"
						onClick={() => setTrailOn((v) => !v)}
						aria-pressed={trailOn}
					>
						{trailOn ? 'trail on' : 'trail off'}
					</button>
				</div>
				<SparkleTrail
					enabled={trailOn}
					activeIn=".accent-preview__panel--trail"
				/>
			</section>

			<section className="accent-preview__panel" id="scallop">
				<p className="accent-preview__label">03 — scalloped lace mask</p>
				<div className="accent-preview__stage accent-preview__stage--scallops">
					<figure className="accent-preview__photo accent-preview__photo--square">
						<div
							className="accent-preview__swatch"
							style={{
								background:
									'linear-gradient(145deg, #ead0da 0%, #d480bb 55%, #c9749f 100%)',
							}}
						/>
						<figcaption>square</figcaption>
					</figure>
					<figure className="accent-preview__photo">
						<ScallopFrame className="accent-preview__scallop">
							<div
								className="accent-preview__swatch"
								style={{
									background:
										'linear-gradient(145deg, #f2dde6 0%, #deafc2 50%, #a95580 100%)',
								}}
							/>
						</ScallopFrame>
						<figcaption>lace scallop</figcaption>
					</figure>
				</div>
			</section>

			<footer className="accent-preview__footer">
				<p>calm porcelain + rose</p>
			</footer>
		</div>
	)
}
