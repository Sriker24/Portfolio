import type { SVGProps } from "react";
import type { SkillId } from "@/types/portfolio";

type IconComponent = (props: SVGProps<SVGSVGElement>) => React.JSX.Element;

/**
 * Bundled official-style vector marks for confirmed technologies.
 * Avoids external CDN dependencies and guarantees theme-safe contrast.
 */
function PythonLogo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
      <path
        d="M11.9 2C7.4 2 7.7 3.9 7.7 3.9V6h4.4v.7H5.9S3 6.4 3 10.9s2.5 4.3 2.5 4.3H7v-2.1s-.1-2.5 2.5-2.5h4.3s2.4 0 2.4-2.3V4.4S16.6 2 11.9 2Zm-2.3 1.4a.8.8 0 1 1 0 1.6.8.8 0 0 1 0-1.6Z"
        fill="#3776AB"
      />
      <path
        d="M12.1 22c4.5 0 4.2-1.9 4.2-1.9V18h-4.4v-.7h6.2s2.9.3 2.9-4.2-2.5-4.3-2.5-4.3H17v2.1s.1 2.5-2.5 2.5h-4.3s-2.4 0-2.4 2.3v3.9S7.4 22 12.1 22Zm2.3-1.4a.8.8 0 1 1 0-1.6.8.8 0 0 1 0 1.6Z"
        fill="#FFD43B"
      />
    </svg>
  );
}

function CppLogo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
      <path
        d="M12 2 3.3 7v10L12 22l8.7-5V7L12 2Z"
        fill="#00599C"
      />
      <path
        d="M12 22 3.3 17V7L12 12l8.7-5v10L12 22Z"
        fill="#004482"
        fillOpacity="0.65"
      />
      <path
        d="M12 15.8a3.8 3.8 0 1 1 3.28-5.72l-1.75 1.01a1.78 1.78 0 1 0 0 1.82l1.75 1.01A3.8 3.8 0 0 1 12 15.8Z"
        fill="#FFFFFF"
      />
      <path
        d="M16.4 11.45h-.75v-.75h-.7v.75h-.75v.7h.75v.75h.7v-.75h.75v-.7Zm2.6 0h-.75v-.75h-.7v.75h-.75v.7h.75v.75h.7v-.75H19v-.7Z"
        fill="#FFFFFF"
      />
    </svg>
  );
}

function JavaLogo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
      <path
        d="M8.8 17.7s-.9.5.6.7c1.8.2 2.8.2 4.8-.2 0 0 .5.3 1.3.6-4.5 1.9-10.2-.1-6.7-1.1Zm-.6-2.4s-1 .7.5.9c1.9.2 3.5.2 6.1-.3 0 0 .4.4 1 .6-5.5 1.6-11.5.1-7.6-1.2Z"
        fill="#5382A1"
      />
      <path
        d="M13.2 11.4c1.1 1.3-.3 2.4-.3 2.4s2.8-1.4 1.5-3.2c-1.2-1.7-2.1-2.5 2.8-5.4 0 0-7.7 1.9-4 6.2Z"
        fill="#EA2D2E"
      />
      <path
        d="M18.6 19.5s.7.6-.8 1c-2.7.8-11.4 1.1-13.8 0-.9-.4.7-.9 1.3-1 .5-.1.8-.1.8-.1-1-.7-6.3 1.4-2.7 2 9.8 1.6 17.8-.7 15.2-1.9Zm-9.4-6.6s-4.2 1-1.5 1.4c1.2.2 3.5.1 5.6-.1 1.8-.2 3.5-.5 3.5-.5s-.6.3-1.1.6c-4.3 1.1-12.5.6-10.1-.6 2-.9 3.6-.8 3.6-.8Z"
        fill="#5382A1"
      />
      <path
        d="M16.9 14.9c4.4-2.3 2.4-4.5 1-4.2-.4.1-.5.2-.5.2s.1-.2.4-.3c2.8-1 4.9 2.9-.9 4.5 0-.1 0-.1 0-.2Z"
        fill="#5382A1"
      />
      <path
        d="M14.1 2s2.4 2.4-2.3 6.1c-3.8 3-.9 4.7 0 6.6-2.2-2-3.9-3.8-2.8-5.4 1.6-2.4 6.1-3.5 5.1-7.3Z"
        fill="#EA2D2E"
      />
    </svg>
  );
}

function HtmlLogo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
      <path d="M4.2 3h15.6l-1.4 15.9L12 21l-6.4-2.1L4.2 3Z" fill="#E34F26" />
      <path d="M12 4.3v15.3l5.2-1.7 1.2-13.6H12Z" fill="#EF652A" />
      <path
        d="M12 9.5H9.1l-.2-2.2H12V5.2H6.7l.6 6.4H12V9.5Zm0 5.5-2.4-.6-.2-1.8H7.3l.3 3.4L12 17.2V15Z"
        fill="#EBEBEB"
      />
      <path
        d="M12 9.5v2.1h2.7l-.3 2.8-2.4.6v2.2l4.4-1.2.6-6.5H12Zm0-4.3v2.1h5.1l.2-2.1H12Z"
        fill="#FFFFFF"
      />
    </svg>
  );
}

function CssLogo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
      <path d="M4.2 3h15.6l-1.4 15.9L12 21l-6.4-2.1L4.2 3Z" fill="#1572B6" />
      <path d="M12 4.3v15.3l5.2-1.7 1.2-13.6H12Z" fill="#33A9DC" />
      <path
        d="M12 9.5H7.2l.2 2.1H12V9.5Zm0-4.3H6.7l.2 2.1H12V5.2Zm0 9.8-2.4-.6-.2-1.8H7.3l.3 3.4L12 17.2V15Z"
        fill="#EBEBEB"
      />
      <path
        d="M12 9.5v2.1h2.7l-.3 2.8-2.4.6v2.2l4.4-1.2.7-7.5H12Zm0-4.3v2.1h5.1l.2-2.1H12Z"
        fill="#FFFFFF"
      />
    </svg>
  );
}

function GitLogo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
      <path
        d="M21.4 11.1 12.9 2.6a1.3 1.3 0 0 0-1.8 0L9.3 4.4l2.2 2.2a1.5 1.5 0 0 1 1.9 1.9l2.1 2.1a1.5 1.5 0 1 1-.9.9l-2-2v5.2a1.5 1.5 0 1 1-1.2 0V9.4a1.5 1.5 0 0 1-.8-2L8.4 5.2 2.6 11a1.3 1.3 0 0 0 0 1.8l8.5 8.5a1.3 1.3 0 0 0 1.8 0l8.5-8.5a1.3 1.3 0 0 0 0-1.7Z"
        fill="#F05032"
      />
    </svg>
  );
}

function GitHubLogo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className="text-[var(--text-primary)]"
      {...props}
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z"
      />
    </svg>
  );
}

export const TECH_ICON_MAP: Record<SkillId, IconComponent> = {
  python: PythonLogo,
  cpp: CppLogo,
  java: JavaLogo,
  html: HtmlLogo,
  css: CssLogo,
  git: GitLogo,
  github: GitHubLogo,
};
