import type { PinExperiment } from './types'
import { DenserPhotoWall } from './DenserPhotoWall'
import { AgeReelsDense } from './AgeReelsDense'
import { LetterScraps } from './LetterScraps'
import { HeroLandingGarnish } from './HeroLandingGarnish'
import { SongScrapCluster } from './SongScrapCluster'
import { ClosingTuck } from './ClosingTuck'
import { CursorBoard } from './CursorBoard'
import { PhotoboothKeepsake } from './PhotoboothKeepsake'

/**
 * Registry of pinterest-lab experiments (sandbox only).
 * Production gift sections now include the promoted Phase 1 densities
 * (PhotoWall board, letter scraps, song cluster, hero scraps, closing tuck, age sizes).
 * Manifesto stays quiet on purpose.
 */
export const PIN_EXPERIMENTS: PinExperiment[] = [
	{
		id: 'photobooth',
		title: 'Photobooth',
		blurb: 'Adapted photobooth.html — frames, opt-in cam, save strip.',
		phase: '1-high',
		Component: PhotoboothKeepsake,
	},
	{
		id: 'photowall',
		title: 'Denser PhotoWall',
		blurb: 'Varied sizes, rotations, tucked polaroids, scallop + tape.',
		phase: '1-high',
		Component: DenserPhotoWall,
	},
	{
		id: 'age',
		title: 'Age reels dense',
		blurb: 'Uneven polaroid sizes and deeper tilts around the number.',
		phase: '1-med',
		Component: AgeReelsDense,
	},
	{
		id: 'letter',
		title: 'Letter scraps',
		blurb: 'Peek polaroids + kiss/garland — camera slot left alone.',
		phase: '1-med',
		Component: LetterScraps,
	},
	{
		id: 'hero',
		title: 'Hero landing garnish',
		blurb: 'Post-zoom scraps at the memento handoff only.',
		phase: '1-low',
		Component: HeroLandingGarnish,
	},
	{
		id: 'song',
		title: 'Song scrap cluster',
		blurb: 'Ticket + polaroid + charm near the vinyl.',
		phase: '1-low',
		Component: SongScrapCluster,
	},
	{
		id: 'closing',
		title: 'Closing tuck',
		blurb: 'One quiet memento beside the wish.',
		phase: '1-low',
		Component: ClosingTuck,
	},
	{
		id: 'cursor',
		title: 'Cursor trail',
		blurb: 'Sparkle trail sandbox for denser boards.',
		phase: '1-low',
		Component: CursorBoard,
	},
]

export function getPinExperiment(id: string | null): PinExperiment | undefined {
	if (!id) return undefined
	return PIN_EXPERIMENTS.find((exp) => exp.id === id)
}
