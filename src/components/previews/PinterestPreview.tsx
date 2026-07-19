import { type ReactElement } from 'react'
import { PaperWash } from '../accents/PaperWash'
import { PreviewShell } from './PreviewShell'
import { PIN_EXPERIMENTS, getPinExperiment } from './experiments'

function expHref(id: string): string {
	return `?preview=pinterest&exp=${id}`
}

/**
 * Isolated Pinterest-density lab.
 * Open with `?preview=pinterest` or `?preview=pinterest&exp=photowall`.
 */
export function PinterestPreview(): ReactElement {
	const params = new URLSearchParams(window.location.search)
	const expId = params.get('exp')
	const experiment = getPinExperiment(expId)

	const nav = (
		<nav className="pin-preview__chips" aria-label="Experiments">
			<a
				className={
					!experiment
						? 'pin-preview__chip is-active'
						: 'pin-preview__chip'
				}
				href="?preview=pinterest"
			>
				all
			</a>
			{PIN_EXPERIMENTS.map((exp) => (
				<a
					key={exp.id}
					className={
						experiment?.id === exp.id
							? 'pin-preview__chip is-active'
							: 'pin-preview__chip'
					}
					href={expHref(exp.id)}
				>
					{exp.title}
				</a>
			))}
		</nav>
	)

	if (experiment) {
		const { Component, title, blurb, phase } = experiment
		return (
			<>
				<PaperWash />
				<PreviewShell
					previewKey="pinterest"
					kicker="pinterest density lab"
					title={title}
					lede={`${blurb} · phase ${phase}`}
					nav={nav}
				>
					<section className="pin-preview__panel">
						<Component />
					</section>
				</PreviewShell>
			</>
		)
	}

	return (
		<>
			<PaperWash />
			<PreviewShell
				previewKey="pinterest"
				kicker="pinterest density lab"
				title="scroll-board experiments"
				lede="Additive density for a linear chapter story — feels like a curated board without becoming a browsable grid. Pick an experiment; the gift App is untouched."
				nav={nav}
			>
				<ul className="pin-preview__index">
					{PIN_EXPERIMENTS.map((exp, index) => (
						<li key={exp.id} className="pin-preview__index-item">
							<a href={expHref(exp.id)} className="pin-preview__index-link">
								<span className="pin-preview__index-no">
									{String(index + 1).padStart(2, '0')}
								</span>
								<span className="pin-preview__index-body">
									<span className="pin-preview__index-title">{exp.title}</span>
									<span className="pin-preview__index-blurb">{exp.blurb}</span>
								</span>
								<span className="pin-preview__index-phase">{exp.phase}</span>
							</a>
						</li>
					))}
				</ul>
			</PreviewShell>
		</>
	)
}
