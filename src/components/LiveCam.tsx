import { useEffect, useRef, useState, type CSSProperties } from 'react'
import type { SelfieSegmentation as SelfieSegmentationInstance } from '@mediapipe/selfie_segmentation'
import { WebcamPixelGrid } from './ui/webcam-pixel-grid'
import { acquireCamera, releaseCamera } from '../lib/camera-stream'
import { assetUrl } from '../lib/assets'

type LiveCamProps = {
	backgroundColor?: string
	monochromeColor?: string
	gridCols?: number
	gridRows?: number
	maxElevation?: number
	gapRatio?: number
	darken?: number
	className?: string
}

// Minimal shape of the MediaPipe results we actually read (keeps TS strict happy).
type SegmentationResults = {
	image: CanvasImageSource
	segmentationMask: CanvasImageSource
}

// Keep the MediaPipe graph, models, and WASM binaries in /public/mediapipe so
// GitHub Pages serves them from this deployment instead of a third-party CDN.
const MEDIAPIPE_ASSETS = assetUrl('mediapipe/')
const SEGMENTATION_FPS = 12

const wrapperStyle: CSSProperties = {
	position: 'relative',
	height: '100%',
	width: '100%',
}

const overlayStyle: CSSProperties = {
	position: 'absolute',
	inset: 0,
	height: '100%',
	width: '100%',
	pointerEvents: 'none',
}

const hiddenVideoStyle: CSSProperties = {
	position: 'absolute',
	height: 0,
	width: 0,
	opacity: 0,
	pointerEvents: 'none',
}

/**
 * Live camera where the BACKGROUND renders as the pixel grid while the PERSON
 * stays sharp. A camera can't tell a person from the background on its own, so
 * we run MediaPipe Selfie Segmentation to get a per-frame person mask, then
 * stack a sharp, mask-cut person on top of the pixel-grid background. A single
 * shared camera stream feeds both layers.
 */
export function LiveCam({
	backgroundColor = '#2a1a2e',
	monochromeColor = '#d480bb',
	gridCols = 30,
	gridRows = 30,
	maxElevation = 14,
	gapRatio = 0.12,
	darken = 0.08,
	className,
}: LiveCamProps) {
	const rootRef = useRef<HTMLDivElement>(null)
	const videoRef = useRef<HTMLVideoElement>(null)
	const overlayRef = useRef<HTMLCanvasElement>(null)
	const [stream, setStream] = useState<MediaStream | null>(null)
	const [cameraError, setCameraError] = useState<string | null>(null)
	const [segmentationUnavailable, setSegmentationUnavailable] = useState(false)
	const [isNearViewport, setIsNearViewport] = useState(false)

	// Keep the camera, canvas work, and MediaPipe download out of the initial
	// page load. The effect starts shortly before the Letter scrolls into view.
	useEffect(() => {
		const root = rootRef.current
		if (!root) return
		const observer = new IntersectionObserver(
			([entry]) => setIsNearViewport(entry.isIntersecting),
			{ rootMargin: '240px 0px' },
		)
		observer.observe(root)
		return () => observer.disconnect()
	}, [])

	useEffect(() => {
		if (!isNearViewport) return
		let cancelled = false
		let raf = 0
		let acquired = false
		let busy = false
		let lastFrame = 0
		let segmenter: SelfieSegmentationInstance | null = null

		const handleResults = (results: SegmentationResults): void => {
			const canvas = overlayRef.current
			if (!canvas) return
			const ctx = canvas.getContext('2d')
			if (!ctx) return

			const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
			const rect = canvas.getBoundingClientRect()
			const w = Math.max(1, Math.round(rect.width * dpr))
			const h = Math.max(1, Math.round(rect.height * dpr))
			if (w < 2 || h < 2) return
			if (canvas.width !== w || canvas.height !== h) {
				canvas.width = w
				canvas.height = h
			}

			ctx.save()
			ctx.clearRect(0, 0, w, h)
			// Mirror so the sharp person lines up with the mirrored pixel grid.
			ctx.translate(w, 0)
			ctx.scale(-1, 1)
			// Draw the person mask, then keep the real camera pixels only inside it.
			ctx.drawImage(results.segmentationMask, 0, 0, w, h)
			ctx.globalCompositeOperation = 'source-in'
			ctx.drawImage(results.image, 0, 0, w, h)
			ctx.restore()
		}

		const pump = async (): Promise<void> => {
			if (cancelled) return
			const now = performance.now()
			const video = videoRef.current
			if (
				document.visibilityState === 'visible' &&
				video &&
				video.readyState >= 2 &&
				!busy &&
				now - lastFrame >= 1000 / SEGMENTATION_FPS
			) {
				busy = true
				lastFrame = now
				try {
					await segmenter?.send({ image: video })
				} catch {
					/* transient send failures are safe to skip */
				}
				busy = false
			}
			raf = requestAnimationFrame(pump)
		}

		const start = async (): Promise<void> => {
			try {
				const mediaStream = await acquireCamera({
					width: { ideal: 640 },
					height: { ideal: 480 },
					facingMode: 'user',
				})
				acquired = true
				if (cancelled) {
					releaseCamera()
					acquired = false
					return
				}
				setCameraError(null)
				setStream(mediaStream)
				const video = videoRef.current
				if (video) {
					video.srcObject = mediaStream
					try {
						await video.play()
					} catch {
						/* autoplay may reject; pump still waits for readyState */
					}
				}
			} catch (err: unknown) {
				const message =
					err instanceof Error ? err.message : 'Camera access was blocked'
				setCameraError(message)
				return
			}

			try {
				// MediaPipe fetches model files from a third-party CDN. The live pixel
				// camera must remain usable if that optional enhancement is unavailable.
				const { SelfieSegmentation } = await import('@mediapipe/selfie_segmentation')
				if (cancelled) return
				segmenter = new SelfieSegmentation({
					locateFile: (file) => MEDIAPIPE_ASSETS + file,
				})
				segmenter.setOptions({ modelSelection: 1, selfieMode: false })
				segmenter.onResults(handleResults)
				setSegmentationUnavailable(false)
				pump()
			} catch {
				// The canvas grid is already rendering the live stream. Only the sharp
				// person cutout is skipped when the external segmentation model fails.
				if (!cancelled) {
					setSegmentationUnavailable(true)
				}
			}
		}
		void start()

		return () => {
			cancelled = true
			cancelAnimationFrame(raf)
			try {
				segmenter?.close()
			} catch {
				/* MediaPipe may already be torn down on HMR */
			}
			if (acquired) {
				releaseCamera()
				acquired = false
			}
		}
	}, [isNearViewport])

	return (
		<div ref={rootRef} className={className} style={wrapperStyle}>
			<video ref={videoRef} style={hiddenVideoStyle} playsInline muted />
			<WebcamPixelGrid
				externalStream={stream}
				expectExternalStream
				active={isNearViewport}
				maxFps={24}
				gridCols={gridCols}
				gridRows={gridRows}
				maxElevation={maxElevation}
				colorMode="monochrome"
				monochromeColor={monochromeColor}
				backgroundColor={backgroundColor}
				gapRatio={gapRatio}
				darken={darken}
				mirror
			/>
			<canvas ref={overlayRef} style={overlayStyle} />
			{segmentationUnavailable ? (
				<span className="livecam__fallback" aria-live="polite">
					Live camera
				</span>
			) : null}
			{cameraError ? (
				<div
					style={{
						position: 'absolute',
						inset: 4,
						zIndex: 5,
						display: 'grid',
						placeItems: 'center',
						padding: 8,
						background: 'rgba(15, 8, 20, 0.88)',
						color: '#f6f1ef',
						fontSize: 10,
						lineHeight: 1.35,
						textAlign: 'center',
					}}
				>
					Camera unavailable. Allow camera access, then refresh.
				</div>
			) : null}
		</div>
	)
}

export default LiveCam
