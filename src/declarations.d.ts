// Type declarations for plain JSX components (e.g. src/assets/*Icon.jsx)
// so they can be imported from TypeScript files.
declare module "*.jsx" {
  import type { ComponentType, SVGProps } from "react";
  const Component: ComponentType<SVGProps<SVGSVGElement>>;
  export default Component;
}
