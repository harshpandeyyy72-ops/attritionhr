/* eslint-disable @typescript-eslint/no-explicit-any */
export {};

declare global {
  interface Window {
    Chart: any;
    Papa: any;
    XLSX: any;
    THREE: any;
    gsap: any;
  }
}
