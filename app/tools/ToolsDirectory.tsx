"use client";

import { useState } from "react";
import Link from "next/link";
import { taskFilters } from "@/lib/tool-discovery";

type Tool = { slug: string; taskIds: string[]; name: string; category: string; description: string; searchText: string; href: string };
type Group = { id: string; title: string; description: string; tools: Tool[] };
const topics = ["All topics", "Technology", "Personal Finance", "Career", "Automotive", "Home & Living", "Travel", "Other"];
function topicFor(category: string) {
  if (["Home", "Home & Living", "Household"].includes(category)) return "Home & Living";
  return topics.includes(category) ? category : "Other";
}
export default function ToolsDirectory({ groups }: { groups: Group[] }) {
  const [query, setQuery] = useState("");
  const [topic, setTopic] = useState("All topics");
  const [task, setTask] = useState("all");
  const words = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const visible = groups.map(group => ({ ...group, tools: group.tools.filter(tool => {
    const text = [tool.name, tool.category, topicFor(tool.category), tool.description, tool.searchText, group.title].join(" ").toLowerCase();
    return (topic === "All topics" || topicFor(tool.category) === topic) && (task === "all" || tool.taskIds.includes(task)) && words.every(word => text.includes(word));
  }) })).filter(group => group.tools.length > 0);
  const total = groups.reduce((sum, group) => sum + group.tools.length, 0);
  const count = visible.reduce((sum, group) => sum + group.tools.length, 0);
  const active = query.length > 0 || topic !== "All topics" || task !== "all";
  const clear = () => { setQuery(""); setTopic("All topics"); setTask("all"); };
  return (
    <>
      <div className="mt-8 rounded-2xl border border-[var(--border)] bg-white p-5 sm:p-6">
        <div className="grid min-w-0 gap-4 lg:grid-cols-[2fr_1fr_2fr]">
          <label className="block text-sm font-semibold">Search tools
            <input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Search tools, calculators, or topics..." className="mt-2 w-full rounded-lg border border-[var(--border)] px-4 py-3 font-normal focus-visible:outline-2 focus-visible:outline-[var(--accent)]" />
          </label>
          <label className="block text-sm font-semibold">Filter by topic
            <select value={topic} onChange={event => setTopic(event.target.value)} className="mt-2 w-full rounded-lg border border-[var(--border)] bg-white px-4 py-3 font-normal focus-visible:outline-2 focus-visible:outline-[var(--accent)]">
              {topics.map(value => <option key={value}>{value}</option>)}
            </select>
          </label>
          <label className="block min-w-0 text-sm font-semibold">Filter by task
            <select value={task} onChange={event => setTask(event.target.value)} className="mt-2 block w-full min-w-0 rounded-lg border border-[var(--border)] bg-white px-4 py-3 font-normal focus-visible:outline-2 focus-visible:outline-[var(--accent)]">
              <option value="all">All tasks</option>
              {taskFilters.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}
            </select>
          </label>
        </div>
        <p className="mt-3 text-xs text-[var(--muted)]">Task filters are selected workflows, not an exhaustive topic list. Choose All tasks to see the full library.</p>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <p role="status" className="text-sm text-[var(--muted)]">Showing {count} of {total} tools</p>
          {active && <button type="button" onClick={clear} className="rounded-lg border border-[var(--border)] px-4 py-2 text-sm font-semibold hover:border-[var(--accent)]">Clear filters</button>}
        </div>
      </div>
      {count === 0 && <p className="mt-8 rounded-xl border border-[var(--border)] bg-white p-6">No matching tools. Try a different search or clear the filters.</p>}
        <nav aria-label="Tool types" className="mt-8 flex flex-wrap gap-3">
          {visible.map(group => <a key={group.id} href={`#${group.id}`} className="rounded-full border border-[var(--border)] bg-white px-4 py-2 text-sm font-semibold hover:text-[var(--accent)]">{group.title} ({group.tools.length})</a>)}
        </nav>
        {visible.map(group => (
          <section key={group.id} id={group.id} className="mt-16 scroll-mt-28" aria-labelledby={`${group.id}-heading`}>
            <h2 id={`${group.id}-heading`} className="text-2xl font-bold tracking-tight md:text-3xl">{group.title}</h2>
            <p className="mt-3 text-[var(--muted)]">{group.description}</p>
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {group.tools.map(guide => (
                <Link key={guide.slug} href={guide.href} data-nm-directory-entry="tools-en" className="group flex flex-col rounded-2xl border border-[var(--border)] bg-white p-6 transition-colors hover:border-[var(--accent)] focus-visible:outline-2 focus-visible:outline-[var(--accent)]">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">{guide.category}</p>
                  <h3 className="mt-3 text-xl font-semibold tracking-tight">{guide.name}</h3>
                  <p className="mb-5 mt-3 flex-1 text-sm leading-7 text-[var(--muted)]">{guide.description}</p>
                  <span className="text-sm font-semibold text-[var(--accent)]">Open tool <span aria-hidden="true">→</span></span>
                </Link>
              ))}
            </div>
          </section>
        ))}
    </>
  );
}
