// Shared camera stream.
//
// LiveCam (always-on ambient camera in the Letter section) and Photobooth
// (opt-in capture modal) each used to call getUserMedia() independently.
// Most webcam hardware/drivers only allow ONE exclusive consumer at a
// time, so whichever component asked second got a "device busy" rejection
// — which both components surfaced as a generic "camera access was
// blocked" message, even though the OS had already granted permission.
//
// This module hands out a single MediaStream, ref-counted across every
// consumer, so any number of components can read from the same camera
// hardware at once without fighting each other for it. Call acquireCamera()
// on mount / on open, and releaseCamera() on unmount / on close — every
// call site must be paired.

type VideoConstraints = MediaTrackConstraints

let sharedStream: MediaStream | null = null
let inFlight: Promise<MediaStream> | null = null
let refCount = 0

export async function acquireCamera(
	constraints: VideoConstraints,
): Promise<MediaStream> {
	if (sharedStream) {
		refCount += 1
		// Best-effort: if this consumer wants a better resolution than
		// whatever's already active (e.g. Photobooth after LiveCam), try to
		// bump it. Never throws — the existing stream stays usable either way.
		try {
			await sharedStream.getVideoTracks()[0]?.applyConstraints(constraints)
		} catch {
			/* existing stream still usable at its current resolution */
		}
		return sharedStream
	}

	if (inFlight) {
		refCount += 1
		return inFlight
	}

	if (!navigator.mediaDevices?.getUserMedia) {
		throw new Error('Camera is not available in this browser.')
	}

	refCount += 1
	inFlight = navigator.mediaDevices
		.getUserMedia({ video: constraints, audio: false })
		.then((media) => {
			sharedStream = media
			inFlight = null
			return media
		})
		.catch((err) => {
			inFlight = null
			refCount = Math.max(0, refCount - 1)
			throw err
		})

	return inFlight
}

export function releaseCamera(): void {
	refCount = Math.max(0, refCount - 1)
	if (refCount === 0 && sharedStream) {
		sharedStream.getTracks().forEach((track) => track.stop())
		sharedStream = null
	}
}
