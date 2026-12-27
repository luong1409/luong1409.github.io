const utm = "utm_campaign=LLM_claude_MCP_consultation&utm_content=consultation&utm_medium=LLM&utm_source=claude";
const service = (path: string) => `https://www.upwork.com/services/product/${path}?${utm}`;

export const site = {
  name: "Nguyen L.",
  url: "https://luong1409.github.io",
  description: "I build the whole product: frontend, backend and AI. Agents, LLM automation and RAG, with the tests that show they work.",
  upwork: "https://www.upwork.com/freelancers/~018b94a7d890990a3c?utm_campaign=LLM_claude_MCP_freelancerprofile&utm_content=freelancerprofile&utm_medium=LLM&utm_source=claude",
};

/** Every project owns one color. */
export const tone: Record<string, string> = { "customer-support-agent": "sky", "firmware-coding-agent": "coral", "b2b-lead-research": "mint", "agent-evaluation-demo": "white", "victus-home-lab": "night", "data-assistant-that-shows-its-work": "sun", "website-demo-builder": "mint" };

export const offers = [
  ["AI agents", "Assistants that answer questions, call your APIs and take real actions, with a person in the loop where it matters."],
  ["LLM automation", "Pipelines in Python and n8n for research, content and newsletters. One cut a team's newsletter effort by about 70%, by the team's own estimate."],
  ["RAG and search", "Answers grounded in your documents, using semantic and full-text search together on PostgreSQL."],
] as const;

export const services = [
  { name: "A custom AI agent or AI automation for your workflow", url: service("development-it-a-custom-ai-agent-that-automates-a-business-workflow-2133625418184893354") },
  { name: "An AI chatbot that answers from your documents (RAG)", url: service("development-it-a-rag-ai-chatbot-that-answers-from-your-own-documents-2133624045442954336") },
  { name: "A self-hosted AI agent, set up for you", url: service("development-it-your-self-hosted-ai-agent-set-up-hermes-agent-openclaw-any-llm-2133626359591160811") },
  { name: "A computer vision model: detection, tracking or OCR", url: service("development-it-a-computer-vision-pipeline-object-detection-tracking-or-ocr-2133627251476657248") },
];

/** Shorter entries for the projects page. Facts come from the public Upwork portfolio. */
export const moreWork = [
  { num: "12 s to 1 s", title: "Hybrid RAG knowledge base and ticket triage", text: "Search on PostgreSQL that merges semantic and full-text results, plus a check that lists what a ticket is missing before engineers see it. Cached results return in about 1 second instead of 12." },
  { num: "70%", title: "Marketing newsletter automation", text: "News search, summaries and a first draft, leaving the team the final review. About 70% less effort, by the team's own estimate.", post: "/posts/let-code-decide/", read: "How the news is picked" },
  { num: "95%+", title: "Website demo builder for sales", text: "An LLM reads a page's structure and places the company's components in it, live in customer meetings. Finds the right place in over 95% of pages that load. Removing works 80-90% of the time, inserting 70-80%.", post: "/projects/website-demo-builder/", read: "How it finds the right place" },
  { num: "90%", title: "Product categorization", text: "Sorts raw product titles into category levels with 90% accuracy. Two weeks of manual work became less than one hour." },
  { num: "Try it", title: "A data assistant that shows its work", text: "Answers questions about a company's data in plain words, and shows every step. You can click through a copy on sample data.", post: "/projects/data-assistant-that-shows-its-work/", read: "Open the replay and the graph" },
];
