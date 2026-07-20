import { useEffect, useState, type ReactNode } from 'react'
import { content } from '../data/content'
import { assetUrl } from '../lib/assets'

type NavLink = { label: string; target: string; icon: ReactNode }

// Targets are scene class names already present in the markup. Each link also
// carries a small line icon shown in place of its label once the bar floats.
const LINKS: NavLink[] = [
	{
		label: 'Letter',
		target: '.letter',
		icon: (
			<svg
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				strokeWidth={1.6}
				strokeLinecap="round"
				strokeLinejoin="round"
				aria-hidden="true"
			>
				<rect x="3" y="5" width="18" height="14" rx="2" />
				<path d="M3 7l9 6 9-6" />
			</svg>
		),
	},
	{
		label: 'Moments',
		target: '.gallery',
		icon: (
			<svg
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				strokeWidth={1.6}
				strokeLinecap="round"
				strokeLinejoin="round"
				aria-hidden="true"
			>
				<rect x="3" y="4" width="18" height="16" rx="2" />
				<circle cx="8.5" cy="9" r="1.5" />
				<path d="M21 16l-5-5L5 21" />
			</svg>
		),
	},
	{
		label: 'Song',
		target: '.song',
		icon: (
			<svg
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				strokeWidth={1.6}
				strokeLinecap="round"
				strokeLinejoin="round"
				aria-hidden="true"
			>
				<path d="M9 18V5l10-2v13" />
				<circle cx="6" cy="18" r="3" />
				<circle cx="16" cy="16" r="3" />
			</svg>
		),
	},
	{
		label: 'Wish',
		target: '.closing',
		icon: (
			<svg
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				strokeWidth={1.6}
				strokeLinecap="round"
				strokeLinejoin="round"
				aria-hidden="true"
			>
				<path d="M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" />
			</svg>
		),
	},
]

type LenisLike = {
	scrollTo: (
		target: string | number | HTMLElement,
		options?: { offset?: number; duration?: number },
	) => void
}

const getLenis = (): LenisLike | undefined => {
	return (window as unknown as { lenis?: LenisLike }).lenis
}

const scrollToTarget = (target: string): void => {
	const lenis = getLenis()

	if (target === '.hero') {
		if (lenis) {
			lenis.scrollTo(0, { duration: 1.4 })
		} else {
			window.scrollTo({ top: 0, behavior: 'smooth' })
		}
		return
	}

	const el = document.querySelector<HTMLElement>(target)
	if (!el) {
		return
	}

	if (lenis) {
		lenis.scrollTo(el, { offset: 0, duration: 1.4 })
	} else {
		el.scrollIntoView({ behavior: 'smooth' })
	}
}

/**
 * Navigation in two zones: the flower logo and name together on the far left,
 * and the section links on the far right. It rests as a full-width bar at the
 * top of the page and condenses into a floating glass bar on scroll, where the
 * link labels give way to compact line icons.
 */
export function Navbar() {
	const [scrolled, setScrolled] = useState<boolean>(false)
	const [active, setActive] = useState<string>('')

	useEffect(() => {
		const onScroll = (): void => {
			setScrolled(window.scrollY > 40)

			// Scrollspy: the active section is the one holding the vertical
			// middle of the viewport.
			const mid = window.innerHeight * 0.5
			let current = ''
			for (const link of LINKS) {
				const el = document.querySelector<HTMLElement>(link.target)
				if (!el) continue
				const rect = el.getBoundingClientRect()
				if (rect.top <= mid && rect.bottom > mid) {
					current = link.target
					break
				}
			}
			setActive(current)
		}
		onScroll()
		window.addEventListener('scroll', onScroll, { passive: true })
		return () => window.removeEventListener('scroll', onScroll)
	}, [])

	return (
		<header className={scrolled ? 'navbar is-scrolled' : 'navbar'}>
			<div className="navbar__inner">
				<div className="navbar__lead">
					<button
						type="button"
						className="navbar__logo"
						aria-label="Back to top"
						onClick={() => scrollToTarget('.hero')}
					>
						<img className="navbar__logo-mark" src={assetUrl('favicon.svg')} alt="" />
					</button>
					<button
						type="button"
						className="navbar__brand"
						onClick={() => scrollToTarget('.hero')}
					>
						{content.name}
					</button>
				</div>

				<nav className="navbar__group navbar__group--right">
					<ul className="navbar__links">
						{LINKS.map((link) => (
							<li key={link.target}>
								<button
									type="button"
									className={active === link.target ? 'navbar__link is-active' : 'navbar__link'}
									aria-current={active === link.target ? 'true' : undefined}
									aria-label={link.label}
									onClick={() => scrollToTarget(link.target)}
								>
									<span className="navbar__link-label">{link.label}</span>
									<span className="navbar__link-icon">{link.icon}</span>
								</button>
							</li>
						))}
					</ul>
				</nav>
			</div>
		</header>
	)
}
