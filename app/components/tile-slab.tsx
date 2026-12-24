type SlabVariant =
  | 'mono'
  | 'mosaic'
  | 'jednobojno'
  | 'sahovsko'
  | 'kontrastna-fuga';

type SlabProportion = 'hero' | 'klub' | 'nocni' | 'pomocni' | 'pattern';

type TileSlabProps = {
  variant?: SlabVariant;
  proportion?: SlabProportion;
  className?: string;
};

const slabBackground: Record<SlabVariant, string> = {
  mono: 'linear-gradient(165deg, #ECE9E4 0%, #D3CEC6 100%)',
  mosaic:
    'repeating-linear-gradient(0deg, #F4F4F2 0 3px, transparent 3px 34px), repeating-linear-gradient(90deg, #F4F4F2 0 3px, transparent 3px 34px), linear-gradient(165deg, #DCD8D2, #C4BFB7)',
  jednobojno:
    'repeating-linear-gradient(0deg, #FFFFFF 0 3px, transparent 3px 40px), repeating-linear-gradient(90deg, #FFFFFF 0 3px, transparent 3px 40px), #D9D6D0',
  sahovsko:
    'repeating-linear-gradient(0deg, #FFFFFF 0 3px, transparent 3px 40px), repeating-linear-gradient(90deg, #FFFFFF 0 3px, transparent 3px 40px), repeating-conic-gradient(#3B3B3A 0 25%, #E9E7E3 0 50%) 0 0 / 80px 80px',
  'kontrastna-fuga':
    'repeating-linear-gradient(0deg, #2A2A29 0 3px, transparent 3px 40px), repeating-linear-gradient(90deg, #2A2A29 0 3px, transparent 3px 40px), #EDEBE7',
};

const proportionStyles: Record<
  SlabProportion,
  { frame: string; slab: string }
> = {
  hero: {
    frame:
      'flex h-[clamp(320px,42vw,580px)] items-center justify-center bg-[#F4F4F2]',
    slab: 'w-[46%] aspect-[2.4/1] shadow-[0_60px_60px_-44px_rgba(0,0,0,0.4)]',
  },
  klub: {
    frame:
      'flex aspect-[4/3] items-end justify-center bg-[#F4F4F2] pb-[22%]',
    slab: 'h-[26%] w-[64%]',
  },
  nocni: {
    frame:
      'flex aspect-[4/3] items-end justify-center bg-[#F4F4F2] pb-[22%]',
    slab: 'h-[42%] w-[26%]',
  },
  pomocni: {
    frame:
      'flex aspect-[4/3] items-end justify-center bg-[#F4F4F2] pb-[22%]',
    slab: 'h-[52%] w-[22%]',
  },
  pattern: {
    frame: 'aspect-[4/3] bg-[#F4F4F2]',
    slab: 'h-full w-full',
  },
};

export function TileSlab({
  variant = 'mono',
  proportion = 'hero',
  className = '',
}: TileSlabProps) {
  const styles = proportionStyles[proportion];
  const isPattern = proportion === 'pattern';

  return (
    <div aria-hidden="true" className={`${styles.frame} ${className}`}>
      <div
        className={styles.slab}
        style={{
          background: slabBackground[variant],
          ...(isPattern ? {} : {}),
        }}
      />
    </div>
  );
}
