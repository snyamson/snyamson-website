/** The brand mark and wordmark. The path matches app/icon.svg. */
export function Logo({ text }: { text: string }) {
  return (
    <>
      <svg className="mark" viewBox="0 0 32 32" aria-hidden>
        <rect width="32" height="32" rx="7" />
        <path d="M22 10.5H13.6a2.6 2.6 0 0 0 0 5.2h4.8a2.6 2.6 0 0 1 0 5.2H10" />
      </svg>
      {text}
    </>
  );
}
