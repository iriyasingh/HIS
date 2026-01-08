import type { SVGProps } from 'react';

export const Icons = {
  logo: (props: SVGProps<SVGSVGElement>) => (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M12 2v20" />
      <path d="M5 12h14" />
      <path d="m19 19-2.8-2.8" />
      <path d="m5 19 2.8-2.8" />
      <path d="m19 5-2.8 2.8" />
      <path d="m5 5 2.8 2.8" />
    </svg>
  ),
};
