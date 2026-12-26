import type { Metadata } from "next";
import { Layers } from "@/components/Layers";

export const metadata: Metadata = { title: "About", description: "AI engineer and full-stack developer in Ho Chi Minh City, working in English and Vietnamese." };

const how = [["A short written spec first", "so we agree on what \"done\" means."], ["Measured results", "You get evaluation sets, tests and before and after numbers."], ["Regular updates", "and working demos along the way."], ["Clean, documented code", "that you own."]] as const;

export default function About() {
  return (
    <>
      <header className="top mint about"><div className="txt"><h1>About me</h1><p>I&apos;m an AI engineer, AI agent developer and full-stack developer, with a background in deep learning, computer vision and language processing.</p></div>
        <p className="big">I build the whole product: frontend, backend and AI.</p></header>
      <section className="offer"><h2>What you get from one person</h2><Layers /></section>
      <section className="offer"><h2>How I work</h2><ol className="four">{how.map(([t, d]) => <li key={t}><h3>{t}</h3><p>{d}</p></li>)}</ol></section>
      <div className="duo">
        <section className="white"><h2>Research</h2><ul>
          <li>Fourth author of a paper at ASE 2022, the IEEE/ACM conference on automated software engineering, on AI-based test generation for web applications.</li>
          <li>Built a model that answers questions about images in Vietnamese. It reached 73% accuracy, the best result among the Vietnamese models compared.</li>
          <li>Bachelor&apos;s degree in computer science, VNUHCM - University of Science.</li></ul></section>
        <section className="sky"><h2>Experience and hours</h2>
          <p>I&apos;ve worked as a data scientist, AI researcher and AI engineer for companies in logistics tech, consumer goods, IoT and software testing.</p>
          <p>I&apos;m based in Ho Chi Minh City (UTC+7), with good overlap with Asia, Europe and US mornings. I speak English and Vietnamese fluently.</p></section>
      </div>
    </>
  );
}
