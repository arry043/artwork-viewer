import { parseIpfsRenderSource } from './ipfs';

export type Medium = 'generative' | 'image' | 'video';
export interface Gateways {
  ipfsGateway?: string;
  onchfsGateway?: string;
  arweaveGateway?: string;
}

export function isOnchfsSource(value: string) {
  if (!/^(?:onchfs:|https:\/\/onch)/i.test(value)) return false;
  const path = value.split(/[?#]/, 1)[0];
  if (/(?:^|\/)(?:\.|%2e){1,2}(?:\/|$)|\\/i.test(path)) return false;
  return /^(?:onchfs:\/\/|https:\/\/(?:onchfs\.fxhash2\.xyz|onchain\.versecontent\.com)\/)[a-f0-9]{64}(?:[/?#]|$)/i.test(
    value,
  );
}

// Never reconstruct search parameters. Some generators read the raw query,
// including ordering, repeated keys, plus signs and percent escapes.
export function resolveArtworkUrl(value: string, gateways: Gateways = {}) {
  const ipfs = gateways.ipfsGateway || 'https://ipfs.io/ipfs/';
  const ar = gateways.arweaveGateway || 'https://arweave.net/';
  const onchain = gateways.onchfsGateway || 'https://onchain.versecontent.com/';
  if (isOnchfsSource(value))
    return value.replace(/^(?:onchfs:\/\/|https:\/\/onchfs\.fxhash2\.xyz\/)/i, onchain);
  if (value.startsWith('ipfs://')) return ipfs + value.slice(7).replace(/^ipfs\//i, '');
  if (value.startsWith('ar://')) return ar + value.slice(5);
  return value;
}

export function browserSource(value: string): boolean {
  if (!value || value !== value.trim() || /[\u0000-\u001f\u007f]/.test(value)) return false;
  if (/^data:(?:text\/html|image\/[\w.+-]+|video\/[\w.+-]+)[;,]/i.test(value)) return true;
  if (/^\/(?![\\/])/.test(value)) return true;
  try {
    const url = new URL(value);
    return (
      !url.username &&
      !url.password &&
      (url.protocol === 'https:' ||
        (url.protocol === 'http:' && ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)))
    );
  } catch {
    return false;
  }
}

export interface Transport extends Gateways {
  // Only hosts with a validated, bounded image route should supply this.
  imageProxy?: (uri: string) => string | null;
  frameHandshake?: (uri: string) => { ready: string; request: string } | undefined;
  ipfsAlternates?: readonly string[];
}

export function sourceCandidates(uri: string, options: Transport = {}, proxyFirst = false, exact = false) {
  const primary = exact ? uri : resolveArtworkUrl(uri, options);
  if (!browserSource(primary)) return [];
  if (exact || primary.startsWith('/') || primary.startsWith('data:')) return [primary];
  const parsed = parseIpfsRenderSource(uri);
  if (!parsed) return [primary];
  // Only replicate sources from native IPFS or explicitly configured gateways.
  // Never send arbitrary hosts' signed URLs to a list of public gateways.
  const allowed = [options.ipfsGateway || 'https://ipfs.io/ipfs/', ...(options.ipfsAlternates || [])];
  const base = allowed.find((prefix) => primary.startsWith(prefix));
  const signed = /[?&](?:X-Amz-|X-Goog-|signature=|token=|expires=)/i.test(primary);
  const proxy = proxyFirst && !signed && options.imageProxy?.(uri);
  const alternatives = base && !signed ? allowed.map((prefix) => prefix + primary.slice(base.length)) : [];
  return [...new Set([...(proxy ? [proxy] : []), primary, ...alternatives].filter(browserSource))];
}

export function artBlocksUrl(chainId: number, contract: string, tokenId: string) {
  if (
    !Number.isSafeInteger(chainId) ||
    chainId < 1 ||
    !/^0x[\da-f]{40}$/i.test(contract) ||
    !/^\d+$/.test(tokenId)
  )
    throw new TypeError('Expected chain ID, EVM contract and decimal token ID');
  return ['https://generator.artblocks.io', chainId, contract, tokenId].join('/');
}
