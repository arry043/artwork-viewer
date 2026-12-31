import { browserSource, resolveArtworkUrl, type Medium } from './source';

export interface Track {
  title: string;
  type: Medium;
  source: string;
  identity?: { chain: string; contract: string; tokenId: string };
}

function medium(value: unknown, source: string): Medium {
  if (value === 'generative' || value === 'image' || value === 'video') return value;
  if (value !== undefined) throw Error('Unsupported media type');
  const path = source.split(/[?#]/, 1)[0];
  if (/^data:image\/(?!svg)|\.(png|jpe?g|gif|webp|avif)$/i.test(path)) return 'image';
  if (/^data:video\/|\.(mp4|webm|mov|m4v)$/i.test(path)) return 'video';
  if (/^data:(text\/html|image\/svg\+xml)|^onchfs:\/\/|\.(html?|svg)$/i.test(path)) return 'generative';
  throw Error('Choose a medium for an ambiguous source');
}

// Extract the direct-source subset only. The caller handles DP-1 validation,
// signature checks, rights and scheduling before handing items to the viewer.
export function readPlaylist(value: unknown): Track[] {
  if (!value || typeof value !== 'object') throw Error('Expected a playlist');
  const list = 'items' in value ? value.items : [value];
  if (!Array.isArray(list) || !list.length) throw Error('Empty playlist');
  return list.map((item, index) => {
    const source = item?.source;
    if (typeof source !== 'string' || !browserSource(resolveArtworkUrl(source)))
      throw Error('Expected a direct browser source at item ' + (index + 1));
    const ref = item.provenance?.contract;
    const identity =
      typeof ref?.address === 'string' && typeof ref?.chain === 'string' && typeof ref?.tokenId === 'string'
        ? { chain: ref.chain, contract: ref.address, tokenId: ref.tokenId }
        : undefined;
    return {
      title: typeof item.title === 'string' ? item.title : 'Artwork ' + (index + 1),
      type: medium(item.type, source),
      source,
      identity,
    };
  });
}
