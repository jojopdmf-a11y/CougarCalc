/** PodParlor copy. Facts only — see PRODUCT-NAMES. Nothing here is for sale. */

export const PODPARLOR_SITE = 'https://podparlor.com'
export const PODPARLOR_WAITLIST = 'mailto:hello@cougarcalc.com?subject=PodParlor%20waitlist'

export type Shot = {
  src: string
  width: number
  height: number
  alt: string
  caption: string
}

export type RoomWord = 'Strip' | 'Decks' | 'Cut' | 'Roof'

export type Room = {
  slug: string
  path: string
  word: RoomWord
  job: string
  card: Shot
  /** Second preview, when the room has one. */
  detail: Shot | null
}

export const loungeShot: Shot = {
  src: '/apps/podparlor/lounge-home.webp',
  width: 1600,
  height: 814,
  alt: 'Preview of the Lounge, the PodParlor hub, with TheStrip, TheDecks, TheCut, and TheRoof.',
  caption: 'Preview of the Lounge.',
}

export const rooms: Room[] = [
  {
    slug: 'the-strip',
    path: '/apps/the-strip/',
    word: 'Strip',
    job: 'Splits a stereo episode into one track per speaker plus a Music/SFX track.',
    card: {
      src: '/apps/podparlor/the-strip.webp',
      width: 1400,
      height: 676,
      alt: 'Preview of TheStrip: a stereo episode file with speaker, sample-rate, and format controls.',
      caption: 'Preview of TheStrip.',
    },
    detail: {
      src: '/apps/podparlor/the-strip-lounge.webp',
      width: 808,
      height: 278,
      alt: 'Preview of TheStrip in the Lounge, with the episode file and speaker, sample-rate, and format controls.',
      caption: 'Preview of TheStrip in the Lounge.',
    },
  },
  {
    slug: 'the-decks',
    path: '/apps/the-decks/',
    word: 'Decks',
    job: 'A real-time record-and-mix desk.',
    card: {
      src: '/apps/podparlor/the-decks.webp',
      width: 1400,
      height: 791,
      alt: 'Preview of TheDecks, a real-time record-and-mix desk.',
      caption: 'Preview of TheDecks.',
    },
    detail: {
      src: '/apps/podparlor/the-decks-waveform.webp',
      width: 1050,
      height: 237,
      alt: 'Preview of TheDecks: a waveform with a strip for each speaker, plus music and SFX.',
      caption: 'Preview of TheDecks.',
    },
  },
  {
    slug: 'the-cut',
    path: '/apps/the-cut/',
    word: 'Cut',
    job: 'A three-track episode editor for trims, crossfades, ads and intros, and chapter markers.',
    card: {
      src: '/apps/podparlor/the-cut.webp',
      width: 1600,
      height: 814,
      alt: 'Preview of TheCut, a three-track episode editor.',
      caption: 'Preview of TheCut.',
    },
    detail: null,
  },
  {
    slug: 'the-roof',
    path: '/apps/the-roof/',
    word: 'Roof',
    job: 'Sets the final loudness for each podcast platform.',
    card: {
      src: '/apps/podparlor/the-roof.webp',
      width: 1024,
      height: 766,
      alt: 'Preview of TheRoof, setting the final loudness for podcast platforms.',
      caption: 'Preview of TheRoof.',
    },
    detail: null,
  },
]

export function roomBySlug(slug: string) {
  return rooms.find((room) => room.slug === slug)
}

export function roomShots(room: Room): Shot[] {
  return room.detail ? [room.card, room.detail] : [room.card]
}
