import type { MDXComponents } from "mdx/types";

const components: MDXComponents = {
  h2: ({ children }) => (
    <h2 className="mt-10 font-display text-2xl font-normal text-copperlight md:text-3xl">
      {children}
    </h2>
  ),
  h3: ({ children }) => (
    <h3 className="mt-8 font-sans text-lg font-semibold text-bone">{children}</h3>
  ),
  p: ({ children }) => (
    <p className="mt-4 font-sans text-[15px] leading-relaxed text-muted">{children}</p>
  ),
  ul: ({ children }) => (
    <ul className="mt-4 list-disc space-y-2 pl-5 font-sans text-[15px] text-muted">{children}</ul>
  ),
  strong: ({ children }) => <strong className="text-bone">{children}</strong>,
};

export function useMDXComponents(): MDXComponents {
  return components;
}
