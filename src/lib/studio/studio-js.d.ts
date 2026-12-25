declare module '@/lib/studio/geom' {
  const geom: Record<string, any>;
  export = geom;
}
declare module '@/lib/studio/model' {
  const model: Record<string, any>;
  export = model;
}
declare module '@/lib/studio/render2d' {
  const render2d: Record<string, any>;
  export = render2d;
}
declare module '@/lib/studio/view3d' {
  export class View3D {
    constructor(canvas: HTMLCanvasElement, G: any, M: any, R2: any);
    size(w: number, h: number, pr?: number): void;
    build(st: any, assets: any, images: any): void;
    setNight(n: boolean): void;
    setOpt(o: Record<string, any>): void;
    viewTo(name: string, now?: boolean): void;
    start(): void;
    stop(): void;
    shot(type?: string, q?: number): string;
    dispose(): void;
  }
  export function parseSVG(text: string): any;
}
