export {};

declare global {
  interface Window {
    __THREE_SCENE__?: import("three").Scene;
  }
}
