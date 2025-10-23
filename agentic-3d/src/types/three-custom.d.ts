declare module "three/examples/jsm/exporters/GLTFExporter.js" {
  export class GLTFExporter {
    parse(
      input: unknown,
      onCompleted: (result: unknown) => void,
      onError?: (error: unknown) => void,
      options?: { binary?: boolean }
    ): void;
  }
}
