import type { Metadata } from "next";
import { EntryList } from "@/components/EntryList";
import { posts } from "@/lib/content";

export const metadata: Metadata = { title: "Posts", description: "Notes on building and testing AI agents." };

export default function Posts() {
  return <><div className="page-head"><h1>Posts</h1><p className="lead">Notes on building AI agents and finding out why they fail.</p></div><section className="section"><EntryList base="/posts" items={posts()} /></section></>;
}
