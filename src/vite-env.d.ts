/// <reference types="vite/client" />
declare module "*.css" {
  const content: Record<string, string>;
  export default content;
}
declare module "react-dom/client" {
  export function createRoot(container: Element | DocumentFragment): {
    render(node: unknown): void;
    unmount(): void;
  };
}
