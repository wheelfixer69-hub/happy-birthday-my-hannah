import { useState, type ReactElement } from 'react'
import { AnimatePresence } from 'framer-motion'
import { Preloader } from './components/Preloader'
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




export default function App(): ReactElement {
	const [loading, setLoading] = useState(true)

	return (
		<SmoothScrollProvider>
			<AnimatePresence>
				{loading && (
					<Preloader key='preloader' onComplete={() => setLoading(false)} />
				)}
			</AnimatePresence>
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

