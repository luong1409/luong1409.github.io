const layers = [["Frontend", "The TypeScript and Next.js screens people use.", "sky"], ["Backend", "The Python API and the database behind them.", "mint"], ["AI", "The agent inside, with tests that show it works.", "sun"]] as const;

/** The three parts of a product, joined into one block. */
export function Layers() {
  return <dl className="layers">{layers.map(([name, text, color]) => <div key={name} className={color}><dt>{name}</dt><dd>{text}</dd></div>)}</dl>;
}
