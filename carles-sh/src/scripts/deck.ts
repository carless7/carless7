// Shared by the home page rail and the music page: talks to the Worker and drives the hi-fi display.
export type Track = { name: string; artists: string[]; album: string; image: string; url: string };
export type DeckState = 'loading' | 'playing' | 'paused' | 'idle' | 'offline';

export const getJson = async (url: string) => {
  const response = await fetch(url, { headers: { Accept: 'application/json' } });
  const data = await response.json().catch(() => ({}));
  if (!response.ok || !data.ok) throw new Error(data.error || 'Spotify is unavailable.');
  return data;
};

type Display = { state: DeckState; label: string; title: string; detail?: string; track?: Track };

export const setDeck = (deck: HTMLElement, { state, label, title, detail = '', track }: Display) => {
  const labelNode = deck.querySelector('[data-lcd-label]');
  const titleNode = deck.querySelector('[data-lcd-title]');
  const detailNode = deck.querySelector<HTMLElement>('[data-lcd-detail]');
  const art = deck.querySelector<HTMLImageElement>('[data-deck-art]');

  deck.dataset.state = state;
  if (labelNode) labelNode.textContent = label;
  if (titleNode) {
    if (track?.url) {
      const link = Object.assign(document.createElement('a'), { href: track.url, textContent: title });
      titleNode.replaceChildren(link);
    } else {
      titleNode.textContent = title;
    }
  }
  if (detailNode) {
    detailNode.textContent = detail;
    detailNode.hidden = !detail;
  }
  if (art) {
    if (track?.image) {
      art.src = track.image;
      art.alt = `Cover of ${track.album || track.name}`;
    }
    art.hidden = !track?.image;
  }
};

export const showPlayback = (deck: HTMLElement, data: { playing: boolean; track: Track | null }) => {
  const { track, playing } = data;
  if (!track) {
    setDeck(deck, { state: 'idle', label: 'Stopped', title: 'Nothing playing right now' });
    return;
  }
  setDeck(deck, {
    state: playing ? 'playing' : 'paused',
    label: playing ? 'Now playing' : 'Paused',
    title: track.name,
    detail: [track.artists.join(', '), track.album].filter(Boolean).join(' · '),
    track,
  });
};
