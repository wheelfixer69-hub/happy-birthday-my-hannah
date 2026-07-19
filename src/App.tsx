import { type ReactElement } from 'react'
import { SmoothScrollProvider } from './providers/SmoothScrollProvider'
import { ColorStory } from './components/ColorStory'
import { MagicGarden } from './components/MagicGarden'
import { Manifesto } from './components/Manifesto'
import { Navbar } from './components/Navbar'
import { ParallaxHero } from './components/ParallaxHero'
import { Letter } from './components/Letter'
import { PhotoWall } from './components/PhotoWall'
import { SongSection } from './components/SongSection'
import { HeartCollage } from './components/HeartCollage'
import { ThreeDSlider } from './components/ThreeDSlider'
import { AgeCounter } from './components/AgeCounter'
import { Closing } from './components/Closing'
import { PaperWash, SparkleTrail } from './components/accents'
import { PREVIEWS } from './components/previews'

export default function App(): ReactElement {
	const previewKey =
		typeof window !== 'undefined'
			? new URLSearchParams(window.location.search).get('preview')
			: null
	const Preview = previewKey ? PREVIEWS[previewKey] : undefined

	if (Preview) {
		return <Preview />
	}

	return (
		<SmoothScrollProvider>
			<ColorStory />
			<PaperWash />
			<MagicGarden />
			<Navbar />
			<main>
				<ParallaxHero />
				<Manifesto kicker="to the birthday girl">
					the most interesting, loving, passionate, artistic, intricate, dynamic
					person I've ever met
				</Manifesto>
				<Letter />
				<PhotoWall />
				<Manifesto kicker="between the chapters">
					it might take me years to describe everything you are — consider this a
					first draft
				</Manifesto>
				<SongSection />
				<HeartCollage />
				<ThreeDSlider />
				<AgeCounter />
				<Closing />
			</main>
			<SparkleTrail
				enabled
				activeIn=".hero, .manifesto, .letter, .gallery, .heartc, .age, .zoomp"
			/>
		</SmoothScrollProvider>
	)
}
