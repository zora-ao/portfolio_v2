import type { Track } from "@/lib/music/schemas";

export const FAVORITE_TRACK_IDS = [
  1282018850, 1799080780, 716182401,
] as const satisfies readonly [number, number, number];

export const FAVORITE_SNAPSHOT = [
  {
    trackId: 1282018850,
    title: "Happiness",
    artist: "Rex Orange County",
    artworkUrl:
      "https://is1-ssl.mzstatic.com/image/thumb/Music114/v4/2d/1e/73/2d1e7358-0dde-30fc-b5fe-d6ca7d975954/5060450063043_1.jpg/300x300bb.jpg",
    previewUrl:
      "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/3f/ea/dd/3feaddfb-e88f-0276-6649-7d1b4ddbc4f4/mzaf_18042750335894053661.plus.aac.p.m4a",
    trackUrl:
      "https://music.apple.com/us/album/happiness/1282018263?i=1282018850&uo=4",
  },
  {
    trackId: 1799080780,
    title: "Loose",
    artist: "Daniel Caesar",
    artworkUrl:
      "https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/b6/cd/1a/b6cd1a5b-83af-a1e2-0ad7-ea530fcf2522/859722261219.jpg/300x300bb.jpg",
    previewUrl:
      "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/3c/52/17/3c52172e-26b0-7f7f-acb7-b36d7d81fe34/mzaf_10779915366735586406.plus.aac.p.m4a",
    trackUrl: "https://music.apple.com/us/album/loose/1799080774?i=1799080780&uo=4",
  },
  {
    trackId: 716182401,
    title: "Moment of Truth",
    artist: "FM Static",
    artworkUrl:
      "https://is1-ssl.mzstatic.com/image/thumb/Music125/v4/21/d1/86/21d1865b-121f-2170-55cd-69ddd8996bdc/05099952127656.jpg/300x300bb.jpg",
    previewUrl:
      "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/a6/e7/7d/a6e77d14-451e-5c66-bee1-f3f4180ebd17/mzaf_12332647808088251302.plus.aac.p.m4a",
    trackUrl:
      "https://music.apple.com/us/album/moment-of-truth/716181892?i=716182401&uo=4",
  },
] as const satisfies readonly Track[];
