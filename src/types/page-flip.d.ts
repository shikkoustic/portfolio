declare module "page-flip" {
  export type PageDensityType = "soft" | "hard";

  export interface Page {
    setDensity(density: PageDensityType): void;
  }

  export interface PageCollection {
    getPages(): Page[];
  }

  export interface FlipSetting {
    width: number;
    height: number;
    size?: "fixed" | "stretch";
    minWidth?: number;
    maxWidth?: number;
    minHeight?: number;
    maxHeight?: number;
    drawShadow?: boolean;
    flippingTime?: number;
    usePortrait?: boolean;
    startZIndex?: number;
    autoSize?: boolean;
    maxShadowOpacity?: number;
    showCover?: boolean;
    mobileScrollSupport?: boolean;
    swipeDistance?: number;
    clickEventForward?: boolean;
    useMouseEvents?: boolean;
    showPageCorners?: boolean;
    disableFlipByClick?: boolean;
    startPage?: number;
  }

  export interface PageFlipEvent {
    data: unknown;
    object: PageFlip;
  }

  export class PageFlip {
    constructor(htmlParentElement: HTMLElement, settings: FlipSetting);
    loadFromHTML(items: NodeListOf<HTMLElement> | HTMLElement[]): void;
    updateFromHtml(items: NodeListOf<HTMLElement> | HTMLElement[]): void;
    on(
      eventName: "flip" | "changeOrientation" | "changeState" | "init" | "update",
      callback: (e: PageFlipEvent) => void,
    ): void;
    flipNext(corner?: "top" | "bottom"): void;
    flipPrev(corner?: "top" | "bottom"): void;
    flip(pageNum: number, corner?: "top" | "bottom"): void;
    turnToPage(pageNum: number): void;
    getCurrentPageIndex(): number;
    getPageCount(): number;
    getOrientation(): "portrait" | "landscape";
    getState(): string;
    getPageCollection(): PageCollection;
    update(): void;
    destroy(): void;
  }
}
