import {
	useCallback,
	useEffect,
	useId,
	useRef,
	useState,
	type ChangeEvent,
	type CSSProperties,
	type ReactElement,
} from 'react'
import {
	PHOTOBOOTH_FILTERS,
	PHOTOBOOTH_FILTER_KEYS,
	PHOTOBOOTH_FRAME_KEYS,
	PHOTOBOOTH_FRAMES,
	type PhotoboothFrame,
} from '../data/photoboothFrames'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { acquireCamera, releaseCamera } from '../lib/camera-stream'

type PhotoboothProps = {
	open: boolean
	onClose: () => void
}

const wait = (ms: number): Promise<void> =>
	new Promise((resolve) => {
		window.setTimeout(resolve, ms)
	})

const loadImage = (src: string): Promise<HTMLImageElement | null> =>
	new Promise((resolve) => {
		const img = new Image()
		img.onload = () => resolve(img)
		img.onerror = () => resolve(null)
		img.src = src
	})

const coverDraw = (
	ctx: CanvasRenderingContext2D,
	img: CanvasImageSource & { width: number; height: number },
	dx: number,
	dy: number,
	dw: number,
	dh: number,
): void => {
	const ar = dw / dh
	let cw = img.width
	let ch = img.width / ar
	if (ch > img.height) {
		ch = img.height
		cw = img.height * ar
	}
	const sx = (img.width - cw) / 2
	const sy = (img.height - ch) / 2
	ctx.drawImage(img, sx, sy, cw, ch, dx, dy, dw, dh)
}

const emptyShots = (frame: PhotoboothFrame): Array<string | null> =>
	Array.from({ length: frame.slots.length }, () => null)

/**
 * Adapted from photobooth.html — multi-slot strip booth with frame overlays.
 * Camera is opt-in only (Take a photo / Enable camera). Stream stops when
 * the modal closes or the tab is hidden after she leaves.
 */
export function Photobooth({ open, onClose }: PhotoboothProps): ReactElement | null {
	const reduced = useReducedMotion()
	const titleId = useId()
	const videoRef = useRef<HTMLVideoElement>(null)
	const fileRef = useRef<HTMLInputElement>(null)
	const streamRef = useRef<MediaStream | null>(null)
	const acquiredRef = useRef(false)
	const busyRef = useRef(false)
	const modalRef = useRef<HTMLDivElement>(null)
	const nativeFsActiveRef = useRef(false)

	const [frameKey, setFrameKey] = useState('coquette')
	const frame = PHOTOBOOTH_FRAMES[frameKey] ?? PHOTOBOOTH_FRAMES.coquette
	const [shots, setShots] = useState<Array<string | null>>(() =>
		emptyShots(PHOTOBOOTH_FRAMES.coquette),
	)
	const [active, setActive] = useState(0)
	const [filter, setFilter] = useState<string>('none')

	const normalizeSlot = (s: any) => {
		if (!s) return null
		if (Array.isArray(s)) {
			const [x, y, w, h] = s
			return { cx: x + w / 2, cy: y + h / 2, w, h, rotate: 0 }
		}
		// support object shape { cx, cy, w, h, rotate }
		return {
			cx: s.cx ?? (s[0] ?? 0),
			cy: s.cy ?? (s[1] ?? 0),
			w: s.w ?? (s[2] ?? 0),
			h: s.h ?? (s[3] ?? 0),
			rotate: s.rotate ?? 0,
		}
	}
	const [hasStream, setHasStream] = useState(false)
	const [cameraError, setCameraError] = useState<string | null>(null)
	const [countdown, setCountdown] = useState<number | null>(null)
	const [flash, setFlash] = useState(false)
	const [toast, setToast] = useState<string | null>(null)
	const [busy, setBusy] = useState(false)
	const [expanded, setExpanded] = useState(false)

	const exitNativeFullscreen = useCallback(async (): Promise<void> => {
		const doc = document as Document & {
			webkitExitFullscreen?: () => Promise<void> | void
			webkitFullscreenElement?: Element | null
		}
		try {
			if (document.fullscreenElement) {
				await document.exitFullscreen()
			} else if (doc.webkitFullscreenElement && doc.webkitExitFullscreen) {
				await doc.webkitExitFullscreen()
			}
		} catch {
			/* ignore — CSS expand still works */
		}
	}, [])

	const enterNativeFullscreen = useCallback(async (el: HTMLElement): Promise<void> => {
		const target = el as HTMLElement & {
			webkitRequestFullscreen?: () => Promise<void> | void
		}
		try {
			if (el.requestFullscreen) {
				await el.requestFullscreen()
			} else if (target.webkitRequestFullscreen) {
				await target.webkitRequestFullscreen()
			}
		} catch {
			/* iOS / blocked — CSS expand is enough */
		}
	}, [])

	const setExpandedMode = useCallback(
		async (next: boolean): Promise<void> => {
			setExpanded(next)
			const modal = modalRef.current
			if (!modal) return
			if (next) {
				await enterNativeFullscreen(modal)
			} else {
				await exitNativeFullscreen()
			}
		},
		[enterNativeFullscreen, exitNativeFullscreen],
	)

	const stopCamera = useCallback((): void => {
		streamRef.current = null
		if (videoRef.current) {
			videoRef.current.srcObject = null
		}
		if (acquiredRef.current) {
			releaseCamera()
			acquiredRef.current = false
		}
		setHasStream(false)
	}, [])

	const showToast = useCallback((msg: string): void => {
		setToast(msg)
	}, [])

	useEffect(() => {
		if (!toast) return
		const id = window.setTimeout(() => setToast(null), 2200)
		return () => window.clearTimeout(id)
	}, [toast])

	// Teardown when closed or unmounted.
	useEffect(() => {
		if (!open) {
			stopCamera()
			setCountdown(null)
			setFlash(false)
			setBusy(false)
			busyRef.current = false
			setExpanded(false)
			nativeFsActiveRef.current = false
			void exitNativeFullscreen()
			return
		}
		const prevOverflow = document.body.style.overflow
		document.body.style.overflow = 'hidden'
		return () => {
			document.body.style.overflow = prevOverflow
			stopCamera()
			void exitNativeFullscreen()
		}
	}, [open, stopCamera, exitNativeFullscreen])

	// If she leaves native fullscreen (Esc / browser UI), collapse the sheet too.
	// Only react when we actually held native FS — CSS-only expand stays put on iOS.
	useEffect(() => {
		if (!open) return
		const sync = (): void => {
			const doc = document as Document & { webkitFullscreenElement?: Element | null }
			const fsEl = document.fullscreenElement ?? doc.webkitFullscreenElement ?? null
			if (fsEl === modalRef.current) {
				nativeFsActiveRef.current = true
				setExpanded(true)
				return
			}
			if (!fsEl && nativeFsActiveRef.current) {
				nativeFsActiveRef.current = false
				setExpanded(false)
			}
		}
		document.addEventListener('fullscreenchange', sync)
		document.addEventListener('webkitfullscreenchange', sync as EventListener)
		return () => {
			document.removeEventListener('fullscreenchange', sync)
			document.removeEventListener('webkitfullscreenchange', sync as EventListener)
		}
	}, [open])

	// Stop tracks if she backgrounds the tab while the booth is open.
	useEffect(() => {
		if (!open) return
		const onVis = (): void => {
			if (document.visibilityState === 'hidden') stopCamera()
		}
		document.addEventListener('visibilitychange', onVis)
		return () => document.removeEventListener('visibilitychange', onVis)
	}, [open, stopCamera])

	useEffect(() => {
		if (!open) return
		const onKey = (event: KeyboardEvent): void => {
			if (event.key !== 'Escape') return
			if (expanded) {
				event.preventDefault()
				void setExpandedMode(false)
				return
			}
			onClose()
		}
		window.addEventListener('keydown', onKey)
		return () => window.removeEventListener('keydown', onKey)
	}, [open, onClose, expanded, setExpandedMode])

	const startCamera = useCallback(async (): Promise<boolean> => {
		if (streamRef.current) return true
		if (!navigator.mediaDevices?.getUserMedia) {
			setCameraError('Camera is not available in this browser.')
			showToast('Camera unavailable — you can still Upload photos')
			return false
		}
		try {
			const media = await acquireCamera({
				facingMode: 'user',
				width: { ideal: 1280 },
				height: { ideal: 1280 },
			})
			acquiredRef.current = true
			streamRef.current = media
			setCameraError(null)
			setHasStream(true)
			const video = videoRef.current
			if (video) {
				video.srcObject = media
				try {
					await video.play()
				} catch {
					/* autoplay may reject; readyState still advances */
				}
			}
			return true
		} catch {
			setCameraError(
				'Camera access was blocked. You can still upload photos into the strip.',
			)
			showToast('Camera blocked — you can still Upload photos')
			return false
		}
	}, [showToast])

	const setFrame = (key: string): void => {
		if (key === frameKey) return
		const next = PHOTOBOOTH_FRAMES[key]
		if (!next) return
		setFrameKey(key)
		setShots(emptyShots(next))
		setActive(0)
	}

	const nextEmpty = (list: Array<string | null>): number =>
		list.findIndex((shot) => shot === null)

	const grab = (slotIndex: number): string | null => {
		const video = videoRef.current
		const slot = frame.slots[slotIndex]
		if (!video || !slot || video.readyState < 2) return null

		const s = normalizeSlot(slot)
		if (!s) return null
		const tw = Math.max(2, Math.round(s.w * frame.w * 2))
		const th = Math.max(2, Math.round(s.h * frame.h * 2))
		const canvas = document.createElement('canvas')
		canvas.width = tw
		canvas.height = th
		const ctx = canvas.getContext('2d')
		if (!ctx) return null

		const vw = video.videoWidth || 1280
		const vh = video.videoHeight || 1280
		const ar = tw / th
		let cw = vw
		let ch = vw / ar
		if (ch > vh) {
			ch = vh
			cw = vh * ar
		}
		const sx = (vw - cw) / 2
		const sy = (vh - ch) / 2
		ctx.save()
		ctx.translate(tw, 0)
		ctx.scale(-1, 1)
		ctx.drawImage(video, sx, sy, cw, ch, 0, 0, tw, th)
		ctx.restore()
		return canvas.toDataURL('image/jpeg', 0.9)
	}

	const takePhoto = async (): Promise<void> => {
		if (busyRef.current) return

		const ok = await startCamera()
		if (!ok) return

		let fillAt = active
		if (shots[fillAt] != null) {
			const n = nextEmpty(shots)
			if (n === -1) {
				showToast('All slots full — tap one to retake')
				return
			}
			fillAt = n
			setActive(n)
		}

		busyRef.current = true
		setBusy(true)

		if (reduced) {
			setCountdown(null)
		} else {
			for (let n = 3; n >= 1; n--) {
				setCountdown(n)
				await wait(680)
			}
			setCountdown(null)
			setFlash(true)
			await wait(500)
			setFlash(false)
		}

		const data = grab(fillAt)
		if (data) {
			setShots((prev) => {
				const next = [...prev]
				next[fillAt] = data
				const empty = nextEmpty(next)
				if (empty !== -1) setActive(empty)
				return next
			})
		}

		busyRef.current = false
		setBusy(false)
	}

	const coverToSlot = (src: string, slotIndex: number): void => {
		const img = new Image()
		img.onload = () => {
			const slot = frame.slots[slotIndex]
			const s = normalizeSlot(slot)
			if (!s) return
			const tw = Math.round(s.w * frame.w * 2)
			const th = Math.round(s.h * frame.h * 2)
			const ar = tw / th
			let cw = img.width
			let ch = img.width / ar
			if (ch > img.height) {
				ch = img.height
				cw = img.height * ar
			}
			const sx = (img.width - cw) / 2
			const sy = (img.height - ch) / 2
			const canvas = document.createElement('canvas')
			canvas.width = tw
			canvas.height = th
			const ctx = canvas.getContext('2d')
			if (!ctx) return
			ctx.drawImage(img, sx, sy, cw, ch, 0, 0, tw, th)
			const data = canvas.toDataURL('image/jpeg', 0.9)
			setShots((prev) => {
				const next = [...prev]
				next[slotIndex] = data
				const empty = nextEmpty(next)
				if (empty !== -1) setActive(empty)
				return next
			})
		}
		img.src = src
	}

	const onUpload = (event: ChangeEvent<HTMLInputElement>): void => {
		const file = event.target.files?.[0]
		if (!file) return
		const reader = new FileReader()
		reader.onload = () => {
			if (typeof reader.result === 'string') {
				coverToSlot(reader.result, active)
			}
			if (fileRef.current) fileRef.current.value = ''
		}
		reader.readAsDataURL(file)
	}

	const doDownload = async (): Promise<void> => {
		const filled = shots.filter(Boolean).length
		if (filled === 0) return

		const sc = 2
		const W = frame.w * sc
		const H = frame.h * sc
		const canvas = document.createElement('canvas')
		canvas.width = W
		canvas.height = H
		const ctx = canvas.getContext('2d')
		if (!ctx) return

		if (frame.bg) {
			const bg = await loadImage(frame.bg)
			if (bg) ctx.drawImage(bg, 0, 0, W, H)
		}
		for (let i = 0; i < frame.slots.length; i++) {
		const shot = shots[i]
		const raw = frame.slots[i]
		if (!shot || !raw) continue
		const slot = normalizeSlot(raw)
		if (!slot) continue
		const im = await loadImage(shot)
		if (!im) continue
		ctx.save()
		ctx.translate(slot.cx * W, slot.cy * H)
		ctx.rotate((slot.rotate ?? 0) * Math.PI / 180)
		ctx.filter = PHOTOBOOTH_FILTERS[filter] ?? 'none'   // ← add this
		coverDraw(ctx, im, -slot.w * W / 2, -slot.h * H / 2, slot.w * W, slot.h * H)
		ctx.filter = 'none'                                  // ← reset before frame/bg draws
		ctx.restore()
	}
		const fr = await loadImage(frame.src)
		if (fr) ctx.drawImage(fr, 0, 0, W, H)

		const link = document.createElement('a')
		link.download = `photobooth-${frameKey}.png`
		link.href = canvas.toDataURL('image/png')
		link.click()
		showToast('Saved your strip')
	}

	const filled = shots.filter(Boolean).length
	const rawSlot = frame.slots[active]
	const slot = normalizeSlot(rawSlot)
	const showLive = hasStream && !!slot && shots[active] == null

	const videoStyle: CSSProperties | undefined =
		showLive && slot
			? {
					display: 'block',
					left: `${(slot.cx - slot.w / 2) * 100}%`,
					top: `${(slot.cy - slot.h / 2) * 100}%`,
					width: `${slot.w * 100}%`,
					height: `${slot.h * 100}%`,
					filter: PHOTOBOOTH_FILTERS[filter] ?? 'none',
				}
			: { display: 'none' }

	if (!open) return null

	return (
		<div
			ref={modalRef}
			className={
				expanded ? 'photobooth-modal is-expanded' : 'photobooth-modal'
			}
			role="dialog"
			aria-modal="true"
			aria-labelledby={titleId}
		>
			{expanded ? null : (
				<button
					type="button"
					className="photobooth-modal__backdrop"
					aria-label="Close photobooth"
					onClick={onClose}
				/>
			)}

			<div className="photobooth-modal__sheet">
				<div className="photobooth-modal__tools">
					<button
						type="button"
						className="photobooth-modal__icon-btn"
						onClick={() => void setExpandedMode(!expanded)}
						aria-pressed={expanded}
						aria-label={expanded ? 'Exit full screen' : 'Full screen'}
						title={expanded ? 'Exit full screen' : 'Full screen'}
					>
						{expanded ? (
							<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
								<path
									fill="currentColor"
									d="M9 3H3v6h2V5h4V3zm12 0h-6v2h4v4h2V3zM5 15H3v6h6v-2H5v-4zm16 0h-2v4h-4v2h6v-6z"
								/>
							</svg>
						) : (
							<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
								<path
									fill="currentColor"
									d="M3 3h7v2H5v5H3V3zm11 0h7v7h-2V5h-5V3zM3 14h2v5h5v2H3v-7zm16 5h-5v2h7v-7h-2v5z"
								/>
							</svg>
						)}
					</button>
					<button
						type="button"
						className="photobooth-modal__icon-btn photobooth-modal__close"
						onClick={onClose}
						aria-label="Close"
					>
						×
					</button>
				</div>

				<div className="photobooth">
					<header className="photobooth__header">
						<p className="photobooth__eyebrow">near or far · always us</p>
						<h2 id={titleId} className="photobooth__title">
							Our <em>Photobooth</em>
						</h2>
						<div className="photobooth__tabs" role="tablist" aria-label="Frames">
							{PHOTOBOOTH_FRAME_KEYS.map((key) => {
								const def = PHOTOBOOTH_FRAMES[key]
								if (!def) return null
								return (
									<button
										key={key}
										type="button"
										role="tab"
										aria-selected={key === frameKey}
										className={
											key === frameKey
												? 'photobooth__tab is-active'
												: 'photobooth__tab'
										}
										onClick={() => setFrame(key)}
									>
										{def.label}
									</button>
								)
							})}
						</div>
					</header>

					<div className="photobooth__layout">
						<div className="photobooth__stage-col">
							<div
								className="photobooth__stage"
								style={{ aspectRatio: `${frame.w} / ${frame.h}` }}
							>
								{frame.bg ? (
									<img
										className="photobooth__bg"
										src={frame.bg}
										alt=""
										aria-hidden="true"
										draggable={false}
									/>
								) : null}
								<div className="photobooth__slot-layer">
									{frame.slots.map((raw, i) => {
										const s = normalizeSlot(raw)
										if (!s) return null
										return (
											<button
												key={i}
												type="button"
												className={[
													'photobooth__slot',
													shots[i] ? 'is-filled' : '',
													i === active ? 'is-active' : '',
												]
													.filter(Boolean)
													.join(' ')}
												style={{
													left: `${(s.cx - s.w / 2) * 100}%`,
													top: `${(s.cy - s.h / 2) * 100}%`,
													width: `${s.w * 100}%`,
													height: `${s.h * 100}%`,
													transform: s.rotate ? `rotate(${s.rotate}deg)` : undefined,
												}}
												onClick={() => setActive(i)}
												aria-label={`Photo slot ${i + 1}`}
											>
												{shots[i] ? (
													<img src={shots[i] ?? ''} alt="" style={{ filter: PHOTOBOOTH_FILTERS[filter] ?? 'none' }} />
												) : (
													<span className="photobooth__slot-plus" aria-hidden="true">
														+
													</span>
												)}
											</button>
										)
									})}
								</div>

								<video
									ref={videoRef}
									className="photobooth__video"
									style={videoStyle}
									autoPlay
									playsInline
									muted
								/>
								<img
									className="photobooth__frame"
									src={frame.src}
									alt=""
									aria-hidden="true"
									draggable={false}
								/>

								{countdown != null ? (
									<div className="photobooth__countdown" aria-live="polite">
										{countdown}
									</div>
								) : null}
								<div
									className={
										flash ? 'photobooth__flash is-on' : 'photobooth__flash'
									}
									aria-hidden="true"
								/>
							</div>

							<p className="photobooth__meta">
								{filled} of {frame.slots.length} filled ·{' '}
								{hasStream
									? `live in slot ${active + 1}`
									: 'tap a slot, then take a photo or upload'}
							</p>
						</div>

						<div className="photobooth__panel">
							{cameraError ? (
								<div className="photobooth__note photobooth__note--error">
									<p>{cameraError}</p>
								</div>
								) : null}

							<div className="photobooth__group">
								<span className="photobooth__glabel">Filter</span>
								<div className="photobooth__chips">
									{PHOTOBOOTH_FILTER_KEYS.map((item) => (
										<button
											key={item.id}
											type="button"
											className={
												filter === item.id
													? 'photobooth__chip is-active'
													: 'photobooth__chip'
											}
											onClick={() => setFilter(item.id)}
										>
											{item.label}
										</button>
									))}
								</div>
							</div>

							<div className="photobooth__btns">
								<button
									type="button"
									className="photobooth__btn photobooth__btn--primary"
									onClick={() => void takePhoto()}
									disabled={busy}
								>
									Take a photo
								</button>
								<div className="photobooth__row2">
									<button
										type="button"
										className="photobooth__btn photobooth__btn--ghost"
										onClick={() => fileRef.current?.click()}
									>
										Upload
									</button>
									<button
										type="button"
										className="photobooth__btn photobooth__btn--ghost"
										onClick={() => {
											if (shots[active]) {
												setShots((prev) => {
													const next = [...prev]
													next[active] = null
													return next
												})
											} else {
												showToast('That slot is already empty')
											}
										}}
									>
										Retake
									</button>
								</div>
								<button
									type="button"
									className="photobooth__btn photobooth__btn--primary"
									onClick={() => void doDownload()}
									disabled={filled === 0}
								>
									Save strip
								</button>
								<button
									type="button"
									className="photobooth__btn-text"
									onClick={() => {
										setShots(emptyShots(frame))
										setActive(0)
									}}
								>
									Clear all
								</button>
							</div>
						</div>
					</div>
				</div>
			</div>

			<input
				ref={fileRef}
				type="file"
				accept="image/*"
				hidden
				onChange={onUpload}
			/>

			{toast ? (
				<div className="photobooth__toast" role="status">
					{toast}
				</div>
			) : null}
		</div>
	)
}
