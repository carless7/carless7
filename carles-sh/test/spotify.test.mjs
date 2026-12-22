import assert from 'node:assert/strict';
import test from 'node:test';
import { setEnvValue } from '../scripts/spotify-login.mjs';
import { mapArtists, mapNowPlaying, mapPlaylists } from '../src/lib/spotify.mjs';

test('Spotify payloads are reduced to controlled public fields', () => {
  const external_urls = { spotify: 'https://open.spotify.com/example' };
  const images = [{ url: 'https://i.scdn.co/image/example' }];

  assert.deepEqual(mapArtists({ items: [{ name: 'Artist', images, external_urls, followers: { total: 99 } }] }), [
    { name: 'Artist', image: images[0].url, url: external_urls.spotify },
  ]);
  assert.deepEqual(mapPlaylists({ items: [{ name: 'Playlist', public: true, images, external_urls, tracks: { total: 12 }, owner: { id: 'private' } }] }), [
    { name: 'Playlist', image: images[0].url, url: external_urls.spotify, tracks: 12 },
  ]);
  assert.deepEqual(mapPlaylists({ items: [{ name: 'Private', public: false, external_urls }] }), []);
  assert.deepEqual(mapNowPlaying(null), { playing: false, track: null });
  assert.equal(mapArtists({ items: [{ name: 'Unsafe', external_urls: { spotify: 'javascript:alert(1)' } }] }).length, 0);
});

test('Playlist track counts work with the current and the old Spotify field', () => {
  const playlist = { name: 'Playlist', public: true, external_urls: { spotify: 'https://open.spotify.com/example' } };
  const tracks = (fields) => mapPlaylists({ items: [{ ...playlist, ...fields }] })[0].tracks;

  assert.equal(tracks({ items: { total: 34 } }), 34);
  assert.equal(tracks({ tracks: { total: 12 } }), 12);
  assert.equal(tracks({}), 0);
});

test('Renewing the token only changes its own line in .env', () => {
  const name = 'SPOTIFY_REFRESH_TOKEN';

  assert.equal(setEnvValue(`# keys\r\nA=1\r\n${name}="old"\r\nB=2\r\n`, name, 'new$&'), `# keys\r\nA=1\r\n${name}=new$&\r\nB=2\r\n`);
  assert.equal(setEnvValue('A=1', name, 'new'), `A=1\n${name}=new\n`);
  assert.equal(setEnvValue(`# ${name}=example\n`, name, 'new'), `# ${name}=example\n${name}=new\n`);
});
