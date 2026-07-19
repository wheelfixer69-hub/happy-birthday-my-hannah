import type { ReactElement, ReactNode } from 'react'

type PreviewShellProps = {
	/** Which preview lab this is (shown in the URL hint). */
	previewKey: string
	kicker: string
	title: string
	lede: string
	children: ReactNode
	/** Optional top nav (experiment links). */
	nav?: ReactNode
}

/**
 * Shared chrome for isolated preview routes (?preview=…).
 * Keeps lab pages visually consistent without touching the gift App tree.
 */
export function PreviewShell({
	previewKey,
	kicker,
	title,
	lede,
	children,
	nav,
}: PreviewShellProps): ReactElement {
	return (
		<div className="pin-preview">
			<header className="pin-preview__hero">
				<p className="pin-preview__kicker">{kicker}</p>
				<h1 className="pin-preview__title">{title}</h1>
				<p className="pin-preview__lede">{lede}</p>
				<p className="pin-preview__hint">
					remove <code>?preview={previewKey}</code> from the URL to return home
				</p>
				{nav ? <div className="pin-preview__nav">{nav}</div> : null}
			</header>
			{children}
			<footer className="pin-preview__footer">
				<p>lab only — nothing here ships to the gift until you promote it</p>
			</footer>
		</div>
	)
}
