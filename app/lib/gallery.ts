export type GalleryCollection = 'mono' | 'mosaic';

export type GalleryPhoto = {
  src: string;
  width: number;
  height: number;
  collection: GalleryCollection;
  /** Key under `galleryPage.photos` in messages, used for the alt text. */
  key: string;
};

/** Only real photos of finished tables belong here: no renders and no generated images. */
export const galleryPhotos: GalleryPhoto[] = [
  { src: '/images/galerija/mono-viola-zelena-sofa.jpg', width: 1167, height: 1060, collection: 'mono', key: 'mono-viola-zelena-sofa' },
  { src: '/images/galerija/mono-braon-jelka-detalj.jpg', width: 1920, height: 2560, collection: 'mono', key: 'mono-braon-jelka-detalj' },
  { src: '/images/galerija/mono-bez-maslina-fotelja.jpg', width: 1440, height: 2560, collection: 'mono', key: 'mono-bez-maslina-fotelja' },
  { src: '/images/galerija/mosaic-plavo-beli-sahovski.jpg', width: 1179, height: 1526, collection: 'mosaic', key: 'mosaic-plavo-beli-sahovski' },
  { src: '/images/galerija/mono-sivi-mermer-cvece.jpg', width: 1179, height: 2096, collection: 'mono', key: 'mono-sivi-mermer-cvece' },
  { src: '/images/galerija/mono-travertin-pas-na-sofi.jpg', width: 912, height: 1200, collection: 'mono', key: 'mono-travertin-pas-na-sofi' },
  { src: '/images/galerija/mono-bez-ruze-taburet.jpg', width: 1320, height: 1760, collection: 'mono', key: 'mono-bez-ruze-taburet' },
  { src: '/images/galerija/mosaic-bez-braon-fuga.jpg', width: 1179, height: 1760, collection: 'mosaic', key: 'mosaic-bez-braon-fuga' },
  { src: '/images/galerija/mono-sive-sare-detalj.jpg', width: 1200, height: 1600, collection: 'mono', key: 'mono-sive-sare-detalj' },
  { src: '/images/galerija/mono-bez-narandzasti-jastuci.jpg', width: 2560, height: 1920, collection: 'mono', key: 'mono-bez-narandzasti-jastuci' },
  { src: '/images/galerija/mono-svetli-crvena-sofa.jpg', width: 1536, height: 2048, collection: 'mono', key: 'mono-svetli-crvena-sofa' },
  { src: '/hero-mosaic-sto.png', width: 768, height: 1024, collection: 'mosaic', key: 'hero-mosaic-sto' },
  { src: '/images/galerija/mono-braon-fioka.jpg', width: 1920, height: 2560, collection: 'mono', key: 'mono-braon-fioka' },
  { src: '/images/galerija/mono-viola-bez-sofa.jpg', width: 1179, height: 2096, collection: 'mono', key: 'mono-viola-bez-sofa' },
  { src: '/images/galerija/mono-travertin-bele-zavese.jpg', width: 2560, height: 1973, collection: 'mono', key: 'mono-travertin-bele-zavese' },
  { src: '/images/galerija/mosaic-kuhinjski-pult-crvena-fuga.jpg', width: 1179, height: 2088, collection: 'mosaic', key: 'mosaic-kuhinjski-pult-crvena-fuga' },
  { src: '/images/galerija/mono-beli-zlatne-sare-jelka.jpg', width: 1200, height: 1600, collection: 'mono', key: 'mono-beli-zlatne-sare-jelka' },
  { src: '/images/galerija/mono-travertin-bez-ugaona-sofa.jpg', width: 1536, height: 2048, collection: 'mono', key: 'mono-travertin-bez-ugaona-sofa' },
  { src: '/images/galerija/mono-sive-sare-soba.jpg', width: 1208, height: 1610, collection: 'mono', key: 'mono-sive-sare-soba' },
  { src: '/images/galerija/mosaic-bez-detalj-ugla.jpg', width: 1179, height: 2096, collection: 'mosaic', key: 'mosaic-bez-detalj-ugla' },
  { src: '/images/galerija/mono-beli-mermer-braon-sofe.jpg', width: 1179, height: 1665, collection: 'mono', key: 'mono-beli-mermer-braon-sofe' },
  { src: '/images/galerija/mono-bez-detalj-ivice.jpg', width: 1707, height: 2560, collection: 'mono', key: 'mono-bez-detalj-ivice' },
  { src: '/blog-keramicki-klub-sto-2.jpg', width: 768, height: 1024, collection: 'mono', key: 'blog-keramicki-klub-sto-2' },
  { src: '/images/galerija/mono-bez-siva-sofa.jpg', width: 1179, height: 2096, collection: 'mono', key: 'mono-bez-siva-sofa' },
  { src: '/images/galerija/mono-dva-stocica-beton.jpg', width: 1179, height: 2096, collection: 'mono', key: 'mono-dva-stocica-beton' },
  { src: '/images/galerija/mono-braon-jelka-soba.jpg', width: 1440, height: 2560, collection: 'mono', key: 'mono-braon-jelka-soba' },
];

export const isGalleryCollection = (v: unknown): v is GalleryCollection =>
  v === 'mono' || v === 'mosaic';

export const galleryPath = (locale: string, collection?: GalleryCollection) =>
  `/${locale}/gallery${collection ? `?collection=${collection}` : ''}`;
