import type { Metadata } from "next";
import { Hire } from "@/components/Hire";

export const metadata: Metadata = { title: "About", description: "AI engineer and researcher in Ho Chi Minh City, working in English and Vietnamese." };

export default function About() {
  return (
    <>
      <div className="page-head"><h1>About me</h1><p className="lead">I&apos;m an AI engineer and researcher with a background in deep learning, computer vision and language processing.</p></div>
      <div className="prose">
        <p>I&apos;ve worked as a data scientist, AI researcher and AI engineer for companies in logistics tech, consumer goods, IoT and software testing. Today I build AI agents, automation and RAG systems, from the backend to the interface.</p>
        <h2>How I work</h2>
        <ul>
          <li><strong>A short written spec first,</strong> so we agree on what &quot;done&quot; means.</li>
          <li><strong>Measured results.</strong> You get evaluation sets, tests and before and after numbers.</li>
          <li><strong>Regular updates</strong> and working demos along the way.</li>
          <li><strong>Clean, documented code</strong> that you own.</li>
        </ul>
        <h2>Research</h2>
        <ul>
          <li>Fourth author of a paper at ASE 2022, the IEEE/ACM conference on automated software engineering, on AI-based test generation for web applications.</li>
          <li>Built a model that answers questions about images in Vietnamese. It reached 73% accuracy, the best result among the Vietnamese models compared.</li>
          <li>Bachelor&apos;s degree in computer science, VNUHCM - University of Science.</li>
        </ul>
        <h2>Working together</h2>
        <p>I&apos;m based in Ho Chi Minh City (UTC+7), with good overlap with Asia, Europe and US mornings. I speak English and Vietnamese fluently.</p>
      </div>
      <Hire />
    </>
  );
}
