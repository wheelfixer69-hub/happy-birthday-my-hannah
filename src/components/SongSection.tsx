import { type SyntheticEvent } from 'react'
import { content } from '../data/content'
import { Reveal } from './motion/Reveal'
import { RibbonBow } from './accents/RibbonBow'

const hideBroken = (event: SyntheticEvent<HTMLImageElement>): void => {
	event.currentTarget.style.visibility = 'hidden'
}

/**
 * Her song — lyric + vinyl, with a ticket stub and tucked polaroid
 * scrap cluster (vinyl stays the hero).
 */
export function SongSection() {
	return (
		<section className="scene song">
			<img
				src="/accents/coquette-charm.png"
				className="cq-deco cq-charm-song"
				aria-hidden="true"
				alt=""
			/>
			<div className="song__inner">
				<div className="song__copy">
					<Reveal className="chapter song__chapter">
						<span className="chapter__no">[03]</span> her song // on repeat
					</Reveal>

					<Reveal className="song__lyric" delay={0.1} y={26} blur={14} duration={1.4}>
						&ldquo;{content.songLine}&rdquo;
					</Reveal>

					<Reveal className="song__meta" delay={0.2}>
						<span className="song__title">{content.songTitle}</span>
						<span className="song__dot" aria-hidden="true">
							&middot;
						</span>
						<span className="song__artist">{content.songArtist}</span>
					</Reveal>

					<RibbonBow />

					<Reveal className="song__player" delay={0.25}>
						{content.spotifyEmbed ? (
							<iframe
								title="Spotify player"
								src={content.spotifyEmbed}
								height="152"
								allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
								loading="lazy"
							/>
						) : (
							<p className="song__player-empty">
								Add a Spotify embed link in <code>src/data/content.ts</code> to
								play it here.
							</p>
						)}
					</Reveal>
				</div>

				<div className="song__stage">
					<figure className="song__ticket" aria-hidden="true">
						<span>admit one</span>
						<span>{content.name.toLowerCase()}</span>
					</figure>
					<figure className="song__scrap" aria-hidden="true">
						<img
							src={content.polaroids[6]?.src}
							alt=""
							onError={hideBroken}
							loading="lazy"
						/>
					</figure>
					<Reveal delay={0.3}>
						<div
							className="vinyl-dream"
							role="img"
							aria-label={
								'A rose vinyl record playing ' +
								content.songTitle +
								' by ' +
								content.songArtist
							}
						>
							<span className="vinyl-dream__halo" aria-hidden="true" />
							<img
								className="vinyl-dream__art"
								src="/photos/vinyl-roses.png"
								alt=""
								loading="lazy"
							/>
							<div className="vinyl-dream__label">
								<span className="vinyl-dream__side">side a</span>
								<span className="vinyl-dream__title">{content.songTitle}</span>
								<span className="vinyl-dream__artist">{content.songArtist}</span>
							</div>
							<span
								className="vinyl-dream__sparkle vinyl-dream__sparkle--1"
								aria-hidden="true"
							/>
							<span
								className="vinyl-dream__sparkle vinyl-dream__sparkle--2"
								aria-hidden="true"
							/>
							<span
								className="vinyl-dream__sparkle vinyl-dream__sparkle--3"
								aria-hidden="true"
							/>
							<span
								className="vinyl-dream__sparkle vinyl-dream__sparkle--4"
								aria-hidden="true"
							/>
						</div>
					</Reveal>
				</div>
			</div>
		</section>
	)
}
