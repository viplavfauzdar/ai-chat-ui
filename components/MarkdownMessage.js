import ReactMarkdown from "react-markdown";

export default function MarkdownMessage({ role, content }) {
  return (
    <div className={`p-2 rounded ${role === "user" ? "bg-blue-100" : "bg-gray-100"}`}>
      <strong>{role === "user" ? "You" : "AI"}:</strong>
      <ReactMarkdown className="prose prose-sm max-w-none">{content}</ReactMarkdown>
    </div>
  );
}
