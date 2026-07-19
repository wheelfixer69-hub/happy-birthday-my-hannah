import {
	type CSSProperties,
	type ReactElement,
	type SyntheticEvent,
} from 'react'
import { content } from '../../../data/content'
import { ScallopFrame } from '../../accents/ScallopFrame'

const hideBroken = (event: SyntheticEvent<HTMLImageElement>): void => {
	event.currentTarget.style.visibility = 'hidden'
}

const seeded = (seed: number): number => {
	const v = Math.sin((seed + 1) * 127.1) * 43758.5453
	return v - Math.floor(v)
}

/**
 * Phase 1 — MED: AgeCounter reels with uneven sizes, deeper tilts,
 * occasional scallop cards — number still owns the center.
 */
export function AgeReelsDense(): ReactElement {
	const photos = content.polaroids.slice(0, 12)

	return (
		<div className="pin-exp pin-exp--age">
			<p className="pin-exp__note">
				Film-reel density without covering the counter. Production AgeCounter is
				unchanged.
			</p>
			<div className="pin-age">
				<div className="pin-age__reel pin-age__reel--top" aria-hidden="true">
					{photos.slice(0, 6).map((photo, index) => {
						const size = index % 3 === 0 ? 'lg' : index % 3 === 1 ? 'sm' : 'md'
						const tilt = ((seeded(index) - 0.5) * 14).toFixed(1)
						const style = { '--tilt': `${tilt}deg` } as CSSProperties
						const useScallop = index === 2
						return (
							<figure
								key={index}
								className={`pin-age__card pin-age__card--${size}`}
								style={style}
							>
								{useScallop ? (
									<ScallopFrame className="pin-age__scallop">
										<img src={photo.src} alt="" onError={hideBroken} />
									</ScallopFrame>
								) : (
									<img src={photo.src} alt="" onError={hideBroken} />
								)}
							</figure>
						)
					})}
				</div>

				<div className="pin-age__center">
					<p className="pin-exp__chapter">IV — Today</p>
					<p className="pin-age__number">{content.age}</p>
					<p className="pin-age__label">{content.ageLabel}</p>
				</div>

				<div className="pin-age__reel pin-age__reel--bottom" aria-hidden="true">
					{photos.slice(6, 12).map((photo, index) => {
						const size = index % 3 === 1 ? 'lg' : index % 3 === 0 ? 'sm' : 'md'
						const tilt = ((seeded(index + 20) - 0.5) * 14).toFixed(1)
						const style = { '--tilt': `${tilt}deg` } as CSSProperties
						return (
							<figure
								key={index}
								className={`pin-age__card pin-age__card--${size}`}
								style={style}
							>
								<img src={photo.src} alt="" onError={hideBroken} />
							</figure>
						)
					})}
				</div>
			</div>
		</div>
	)
}
