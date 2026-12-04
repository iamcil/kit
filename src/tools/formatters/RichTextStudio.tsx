import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Bold,
  Code,
  Download,
  Eraser,
  Heading1,
  Heading2,
  Italic,
  Link as LinkIcon,
  List,
  ListOrdered,
  Minus,
  Quote,
  Strikethrough,
  Underline,
} from "lucide-react";
import { Button } from "../../components/ui/Button";
import { CopyButton } from "../../components/ui/CopyButton";

const INITIAL_HTML = `<h1>Rich Text Studio</h1><p>Write or paste formatted content here. Switch seamlessly between <strong>Rich Text</strong>, clean <em>HTML</em>, and <code>Markdown</code>.</p><blockquote>Monochrome clarity keeps focus on structure and writing.</blockquote><ul><li>Format headings, lists, links, and inline code</li><li>Inspect clean semantic HTML output</li><li>Export directly to Markdown or HTML</li></ul>`;

function htmlToMarkdown(html: string): string {
  const doc = new DOMParser().parseFromString(html, "text/html");

  function walk(node: Node): string {
    if (node.nodeType === Node.TEXT_NODE) {
      return node.textContent ?? "";
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return "";
    const el = node as HTMLElement;
    const tag = el.tagName.toLowerCase();
    const inner = Array.from(el.childNodes).map(walk).join("");

    switch (tag) {
      case "h1":
        return `# ${inner.trim()}\n\n`;
      case "h2":
        return `## ${inner.trim()}\n\n`;
      case "h3":
        return `### ${inner.trim()}\n\n`;
      case "p":
      case "div":
        return inner.trim() ? `${inner.trim()}\n\n` : "";
      case "br":
        return "\n";
      case "hr":
        return `---\n\n`;
      case "strong":
      case "b":
        return `**${inner}**`;
      case "em":
      case "i":
        return `*${inner}*`;
      case "u":
        return `<u>${inner}</u>`;
      case "s":
      case "del":
      case "strike":
        return `~~${inner}~~`;
      case "code":
        return el.parentElement?.tagName.toLowerCase() === "pre"
          ? inner
          : `\`${inner}\``;
      case "pre":
        return `\`\`\`\n${inner.trim()}\n\`\`\`\n\n`;
      case "blockquote":
        return (
          inner
            .trim()
            .split("\n")
            .map((line) => `> ${line}`)
            .join("\n") + "\n\n"
        );
      case "ul":
        return (
          Array.from(el.children)
            .map((li) => `- ${walk(li).trim()}`)
            .join("\n") + "\n\n"
        );
      case "ol":
        return (
          Array.from(el.children)
            .map((li, idx) => `${idx + 1}. ${walk(li).trim()}`)
            .join("\n") + "\n\n"
        );
      case "li":
        return inner;
      case "a": {
        const href = el.getAttribute("href") || "#";
        return `[${inner}](${href})`;
      }
      default:
        return inner;
    }
  }

  return walk(doc.body)
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function inlineMd(text: string): string {
  return escapeHtml(text)
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/\*([^*]+)\*/g, "<em>$1</em>")
    .replace(/~~([^~]+)~~/g, "<s>$1</s>")
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');
}

function markdownToHtml(md: string): string {
  const lines = md.replace(/\r\n/g, "\n").split("\n");
  const out: string[] = [];
  let inUl = false;
  let inOl = false;
  let inCode = false;
  let codeLines: string[] = [];

  const closeLists = () => {
    if (inUl) {
      out.push("</ul>");
      inUl = false;
    }
    if (inOl) {
      out.push("</ol>");
      inOl = false;
    }
  };

  for (const line of lines) {
    if (line.trim().startsWith("```")) {
      closeLists();
      if (!inCode) {
        inCode = true;
        codeLines = [];
      } else {
        out.push(`<pre><code>${escapeHtml(codeLines.join("\n"))}</code></pre>`);
        inCode = false;
      }
      continue;
    }
    if (inCode) {
      codeLines.push(line);
      continue;
    }

    const trimmed = line.trim();
    if (!trimmed) {
      closeLists();
      continue;
    }
    if (trimmed === "---") {
      closeLists();
      out.push("<hr />");
    } else if (trimmed.startsWith("### ")) {
      closeLists();
      out.push(`<h3>${inlineMd(trimmed.slice(4))}</h3>`);
    } else if (trimmed.startsWith("## ")) {
      closeLists();
      out.push(`<h2>${inlineMd(trimmed.slice(3))}</h2>`);
    } else if (trimmed.startsWith("# ")) {
      closeLists();
      out.push(`<h1>${inlineMd(trimmed.slice(2))}</h1>`);
    } else if (trimmed.startsWith("> ")) {
      closeLists();
      out.push(`<blockquote>${inlineMd(trimmed.slice(2))}</blockquote>`);
    } else if (/^[-*] /.test(trimmed)) {
      if (inOl) {
        out.push("</ol>");
        inOl = false;
      }
      if (!inUl) {
        out.push("<ul>");
        inUl = true;
      }
      out.push(`<li>${inlineMd(trimmed.slice(2))}</li>`);
    } else if (/^\d+\. /.test(trimmed)) {
      if (inUl) {
        out.push("</ul>");
        inUl = false;
      }
      if (!inOl) {
        out.push("<ol>");
        inOl = true;
      }
      out.push(`<li>${inlineMd(trimmed.replace(/^\d+\. /, ""))}</li>`);
    } else {
      closeLists();
      out.push(`<p>${inlineMd(trimmed)}</p>`);
    }
  }
  closeLists();
  return out.join("");
}

function prettifyHtml(html: string): string {
  return html
    .replace(/></g, ">\n<")
    .replace(/<(h1|h2|h3|p|ul|ol|blockquote|pre|hr)/g, "\n<$1")
    .trim();
}

export function RichTextStudio() {
  const editorRef = useRef<HTMLDivElement>(null);
  const [html, setHtml] = useState(INITIAL_HTML);
  const [markdown, setMarkdown] = useState(() => htmlToMarkdown(INITIAL_HTML));
  const [activeTab, setActiveTab] = useState<"markdown" | "html">("markdown");
  const [linkPromptOpen, setLinkPromptOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState("https://");

  useEffect(() => {
    if (editorRef.current && editorRef.current.innerHTML !== html) {
      editorRef.current.innerHTML = html;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const syncFromEditor = () => {
    if (!editorRef.current) return;
    const nextHtml = editorRef.current.innerHTML;
    setHtml(nextHtml);
    setMarkdown(htmlToMarkdown(nextHtml));
  };

  const exec = (command: string, value?: string) => {
    editorRef.current?.focus();
    document.execCommand(command, false, value);
    syncFromEditor();
  };

  const handleMarkdownChange = (nextMd: string) => {
    setMarkdown(nextMd);
    const converted = markdownToHtml(nextMd);
    setHtml(converted);
    if (editorRef.current) {
      editorRef.current.innerHTML = converted;
    }
  };

  const handleHtmlChange = (nextHtml: string) => {
    setHtml(nextHtml);
    setMarkdown(htmlToMarkdown(nextHtml));
    if (editorRef.current) {
      editorRef.current.innerHTML = nextHtml;
    }
  };

  const stats = useMemo(() => {
    const plain = markdown.replace(/[#*_`>~\-[\]()]/g, " ").trim();
    const words = plain ? plain.split(/\s+/).filter(Boolean).length : 0;
    const chars = plain.length;
    return { words, chars };
  }, [markdown]);

  const downloadFile = (content: string, filename: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const toolbarButtons = [
    { icon: Bold, title: "Bold", onClick: () => exec("bold") },
    { icon: Italic, title: "Italic", onClick: () => exec("italic") },
    { icon: Underline, title: "Underline", onClick: () => exec("underline") },
    { icon: Strikethrough, title: "Strikethrough", onClick: () => exec("strikeThrough") },
    { icon: Heading1, title: "Heading 1", onClick: () => exec("formatBlock", "H1") },
    { icon: Heading2, title: "Heading 2", onClick: () => exec("formatBlock", "H2") },
    { icon: List, title: "Bullet List", onClick: () => exec("insertUnorderedList") },
    { icon: ListOrdered, title: "Numbered List", onClick: () => exec("insertOrderedList") },
    { icon: Quote, title: "Blockquote", onClick: () => exec("formatBlock", "BLOCKQUOTE") },
    { icon: Code, title: "Code Block", onClick: () => exec("formatBlock", "PRE") },
    { icon: Minus, title: "Horizontal Rule", onClick: () => exec("insertHorizontalRule") },
    { icon: LinkIcon, title: "Insert Link", onClick: () => setLinkPromptOpen((o) => !o) },
    { icon: Eraser, title: "Clear Formatting", onClick: () => exec("removeFormat") },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="font-mono text-xs text-ink-subtle tabular-nums">
          {stats.words} words · {stats.chars} chars
        </span>
        <div className="flex flex-wrap items-center gap-2">
          <CopyButton text={markdown} label="Copy MD" />
          <CopyButton text={prettifyHtml(html)} label="Copy HTML" />
          <Button
            variant="outline"
            size="sm"
            onClick={() => downloadFile(markdown, "document.md", "text/markdown")}
          >
            <Download className="w-3.5 h-3.5" strokeWidth={1.75} />
            .md
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => downloadFile(prettifyHtml(html), "document.html", "text/html")}
          >
            <Download className="w-3.5 h-3.5" strokeWidth={1.75} />
            .html
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 border border-line rounded-xl overflow-hidden bg-surface">
        <div className="flex flex-col border-b xl:border-b-0 xl:border-r border-line">
          <div className="px-3 py-2 border-b border-line-subtle bg-sidebar flex flex-wrap items-center gap-1">
            {toolbarButtons.map((btn) => {
              const Icon = btn.icon;
              return (
                <button
                  key={btn.title}
                  type="button"
                  title={btn.title}
                  aria-label={btn.title}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    btn.onClick();
                  }}
                  className="w-8 h-8 rounded-md flex items-center justify-center text-ink-muted hover:bg-hover hover:text-ink-strong transition-colors cursor-pointer"
                >
                  <Icon className="w-3.5 h-3.5" strokeWidth={1.75} />
                </button>
              );
            })}
          </div>

          {linkPromptOpen && (
            <div className="px-4 py-2.5 border-b border-line-subtle bg-faint flex items-center gap-2">
              <input
                type="url"
                value={linkUrl}
                onChange={(e) => setLinkUrl(e.target.value)}
                placeholder="https://example.com"
                className="flex-1 h-8 px-2.5 text-xs font-mono bg-subtle border border-line rounded-md text-ink-strong focus:outline-none focus:border-line-focus"
              />
              <Button
                size="sm"
                variant="primary"
                onClick={() => {
                  if (linkUrl.trim()) exec("createLink", linkUrl.trim());
                  setLinkPromptOpen(false);
                }}
              >
                Apply
              </Button>
            </div>
          )}

          <div
            ref={editorRef}
            contentEditable
            suppressContentEditableWarning
            onInput={syncFromEditor}
            className="kit-richtext flex-1 min-h-[380px] p-5 text-sm text-ink-primary focus:outline-none overflow-y-auto"
          />
        </div>

        <div className="flex flex-col">
          <div className="px-4 py-2 border-b border-line-subtle bg-sidebar flex items-center justify-between">
            <div className="inline-flex p-0.5 rounded-md bg-subtle border border-line">
              {(["markdown", "html"] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  className={`px-3 py-1 text-xs font-medium rounded-sm uppercase font-mono transition-colors cursor-pointer ${
                    activeTab === tab
                      ? "bg-elevated text-ink-strong"
                      : "text-ink-muted hover:text-ink-strong"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
            <span className="font-mono text-2xs text-ink-faint">Synced</span>
          </div>

          <textarea
            value={activeTab === "markdown" ? markdown : prettifyHtml(html)}
            onChange={(e) =>
              activeTab === "markdown"
                ? handleMarkdownChange(e.target.value)
                : handleHtmlChange(e.target.value)
            }
            className="flex-1 min-h-[380px] p-5 font-mono text-xs leading-relaxed bg-canvas text-ink-primary focus:outline-none resize-none"
          />
        </div>
      </div>
    </div>
  );
}
