import "./site.css";

export default function SiteLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  /* Dialogs are portalled into `.site`, beside `#page`, so the page can be
     made inert behind them. */
  return (
    <div className="site">
      <div id="page">{children}</div>
    </div>
  );
}
