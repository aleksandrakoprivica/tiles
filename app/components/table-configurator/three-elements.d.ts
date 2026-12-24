import type { ThreeElements } from '@react-three/fiber';

declare module 'react' {
  namespace JSX {
    // eslint-disable-next-line @typescript-eslint/no-empty-object-type -- adds the three.js elements to JSX
    interface IntrinsicElements extends ThreeElements {}
  }
}

export {};
