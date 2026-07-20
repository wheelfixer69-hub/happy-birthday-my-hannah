// =============================================================
// EDIT EVERYTHING HERE. This is the only file you need to touch
// to personalize the page. Each field is documented below.
// =============================================================

const base = import.meta.env.BASE_URL

export interface PhotoContent {
	/** Path to the image inside /public, e.g. `${base}photos/photo-1.png`. */
	src: string
	/** Caption shown beneath the photo */
	caption: string
}

export interface SiteContent {
	name: string
	fullName: string
	age: number
	yourName: string

	/** Small kicker shown above her name in the opening scene. */
	heroIntro: string
	/** The whispered line beneath her name. */
	heroWish: string

	/** The letter. Each string is one paragraph; they reveal one by one. */
	letter: string[]
	/** A quiet closing line under the letter. */
	letterSignoff: string

	songTitle: string
	songArtist: string
	songLine: string
	songAudio: string

	/** Label under the animated age number. */
	ageLabel: string

	photos: PhotoContent[]
	polaroids: PhotoContent[]

	/** The final line before the wish interaction. */
	closingLine: string
	/** The prompt on the wish light (e.g. "make a wish"). */
	closingHint: string
}

const jpegIndexes = [13,14,15,16,17,18,20,21,22,23,24];

const polaroidCaptions = [
	'one of a kind',
	'my favorite',
	'my wanderer',
	'my artist',
	'main character',
	'that laugh',
	'that smile',
	'so worthwhile',
	'my light',
	'my hope',
	'my muse',
	'my happy place',
	'my home',
	'lucky me',
	'my whole heart',
	'us, always',
	'truly alive',
	'my dream girl',
	'my world',
	'yours',
	'together, always',
	'here\u2019s to you 🥂',
	'my Hannah',
	'my birthday girl 😚',
]

export const content: SiteContent = {
	name: 'HANNAH',
	fullName: 'Hannah Condada',

	// REPLACE: her age — the counter animates up to this number.
	age: 24,

	// REPLACE: your name, shown after the wish at the very end.
	yourName: 'jmtots',

	heroIntro: 'A page made for',
	heroWish: 'happiest birthdayyyy to youuuu',

	// REPLACE: your letter. Each string is one paragraph.
	letter: [
		'Hannahhh — you\u2019re the most interesting, loving, passionate, artistic, creative, intricate, and dynamic person I\u2019ve ever met, and I love every bit of you.',
		'This isn\u2019t a letter about my feelings for you. This one is dedicated to the birthday girl — to remind you of who you are, and how far you\u2019ll thrive in this life.',
		'You\u2019re one of a kind. A wanderer, an explorer, an artist. Maybe it\u2019ll take me years to truly describe who you are and everything you\u2019re capable of — so consider this a first draft.',
		'In this life, you\u2019re the main character. In mine, too.',
		'Keep pushing and growingg, omkayyy? I\u2019ll be here with you — not just as moral support, but doing everything alongside you. There may be times your mind feels weak, but never forget: your heart is incredibly strong.',
		'You thrive on creating — and you\u2019re the kind of person who makes me enjoy being alive. You bring light and hope wherever you go. Your laugh, your smile, everything about you is so worthwhile.',
		'My wish for you this year: rediscover yourself. Do something for yourself once again. May you have moments that make you feel truly alive.',
		'I\u2019m here, and I\u2019ll always be here. If you ever need a helping hand, a gentle hug, or someone to listen — just come to me hehe.',
		'We\u2019re abundant, happy, joyful, blessed, and filled with everything good this universe has to offer. We\u2019ll achieve our dreams, and we\u2019ll do it together.',
	],
	letterSignoff: 'Here\u2019s to you, my birthday girl. 🥂 Happiest Birthdayyyy to youuu, my Hannah. 😚',

	songTitle: 'golden hour',
	songArtist: 'JVKE',
	songLine: 'For the love of my life\nShe’s got glow on her face\nA glorious look in her eyes\nMy angel of light',
	// REPLACE: drop the song file at public/audio/golden-hour.mp3
	songAudio: `${base}audio/golden-hour.mp3`,
	ageLabel: 'years of being the main character',

	// REPLACE: drop photo-1.png ... photo-4.jpg into /public/photos
		photos: [
			{ src: `${base}photos/photo-1.png`, caption: 'one of a kind' }, // ⚠️ convert this from .heic to .jpg first!
			{ src: `${base}photos/photo-2.jpeg`, caption: 'my hannah' },
			{ src: `${base}photos/photo-3.jpg`, caption: 'a wanderer, an explorer, an artist' },
			{ src: `${base}photos/photo-4.jpeg`, caption: 'my baobei :3' },
		],

polaroids: Array.from({ length: 24 }, (_, i) => {
        const id = i + 1;
        const ext = jpegIndexes.includes(id) ? 'jpeg' : 'jpg';
        return {
            src: `${base}photos/polaroid-${id}.${ext}`,
            caption: polaroidCaptions[i % polaroidCaptions.length],
        };
    }),

	closingLine: 'I\u2019m here, and I\u2019ll always be here. We\u2019ll achieve our dreams — and we\u2019ll do it together.',
	closingHint: 'make a wish',
}
