import React, { useState } from "react";
import * as Lucide from "lucide-react";
import { CodeFile } from "../types";

interface CodeViewerProps {
  files: CodeFile[];
}

export default function CodeViewer({ files }: CodeViewerProps) {
  const [selectedFilePath, setSelectedFilePath] = useState<string>(files[0]?.path || "");
  const [copied, setCopied] = useState(false);

  const activeFile = files.find((f) => f.path === selectedFilePath) || files[0];

  const handleCopy = async () => {
    if (!activeFile) return;
    try {
      await navigator.clipboard.writeText(activeFile.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy text", err);
    }
  };

  const handleDownloadFile = () => {
    if (!activeFile) return;
    const blob = new Blob([activeFile.content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = activeFile.path.split("/").pop() || "code.tsx";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Group files by their parent directory to display a neat file hierarchy in the sidebar
  const directoryStructure = files.reduce((acc, file) => {
    const parts = file.path.split("/");
    if (parts.length > 1) {
      const dir = parts.slice(0, -1).join("/");
      if (!acc[dir]) acc[dir] = [];
      acc[dir].push(file);
    } else {
      if (!acc["root"]) acc["root"] = [];
      acc["root"].push(file);
    }
    return acc;
  }, {} as Record<string, CodeFile[]>);

  return (
    <div className="w-full h-[600px] bg-black/40 text-slate-100 rounded-3xl overflow-hidden border border-white/10 shadow-2xl flex flex-col md:flex-row backdrop-blur-xl">
      
      {/* File Explorer Sidebar */}
      <div className="w-full md:w-64 border-b md:border-b-0 md:border-r border-white/5 bg-black/20 flex flex-col">
        <div className="p-4.5 border-b border-white/5 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Lucide.FolderTree className="w-4 h-4 text-indigo-400" />
            <span className="text-xs font-bold tracking-wider uppercase text-slate-300 font-mono">
              Project Files
            </span>
          </div>
          <span className="text-[10px] bg-white/5 border border-white/10 text-slate-300 px-2 py-0.5 rounded-lg font-mono">
            {files.length} Files
          </span>
        </div>

        <div className="flex-1 overflow-y-auto p-3.5 space-y-4 text-xs font-mono select-none">
          {/* Render Root Files first */}
          {directoryStructure["root"] && directoryStructure["root"].length > 0 && (
            <div className="space-y-1">
              {directoryStructure["root"].map((file) => (
                <button
                  key={file.path}
                  onClick={() => setSelectedFilePath(file.path)}
                  className={`w-full flex items-center space-x-2.5 px-3 py-2 rounded-xl text-left transition-all ${
                    selectedFilePath === file.path
                      ? "bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 font-bold"
                      : "text-slate-400 hover:text-slate-200 hover:bg-white/5"
                  }`}
                >
                  <Lucide.FileCode2 className="w-4 h-4 flex-shrink-0 text-indigo-400" />
                  <span className="truncate">{file.path}</span>
                </button>
              ))}
            </div>
          )}

          {/* Render Directories */}
          {Object.entries(directoryStructure)
            .filter(([dir]) => dir !== "root")
            .map(([dir, dirFiles]) => (
              <div key={dir} className="space-y-1.5">
                <div className="flex items-center space-x-2 px-2 text-slate-500 font-bold uppercase tracking-wider text-[10px] select-none">
                  <Lucide.ChevronDown className="w-3.5 h-3.5 text-slate-600" />
                  <Lucide.Folder className="w-3.5 h-3.5 text-indigo-400/60 fill-current" />
                  <span className="truncate">{dir}</span>
                </div>
                <div className="pl-4 space-y-1">
                  {dirFiles.map((file) => {
                    const fileName = file.path.split("/").pop();
                    return (
                      <button
                        key={file.path}
                        onClick={() => setSelectedFilePath(file.path)}
                        className={`w-full flex items-center space-x-2 px-3 py-2 rounded-xl text-left transition-all ${
                          selectedFilePath === file.path
                            ? "bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 font-bold"
                            : "text-slate-400 hover:text-slate-200 hover:bg-white/5"
                        }`}
                      >
                        <Lucide.FileCode2 className="w-3.5 h-3.5 flex-shrink-0 text-indigo-400/50" />
                        <span className="truncate">{fileName}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
        </div>
      </div>

      {/* Code Editor Body */}
      <div className="flex-1 flex flex-col min-w-0 bg-[#060606]/90">
        {/* Editor Title Bar */}
        <div className="bg-black/20 px-6 py-3 border-b border-white/5 flex items-center justify-between min-w-0">
          <div className="flex items-center space-x-3 min-w-0">
            <Lucide.Terminal className="w-4 h-4 text-indigo-400 flex-shrink-0" />
            <span className="text-xs font-mono text-slate-300 truncate" title={activeFile?.path}>
              {activeFile?.path || "select_file.tsx"}
            </span>
          </div>
          
          <div className="flex items-center space-x-2 flex-shrink-0">
            <button
              onClick={handleCopy}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium font-sans flex items-center space-x-1.5 transition-all cursor-pointer ${
                copied
                  ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                  : "bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10"
              }`}
            >
              {copied ? (
                <>
                  <Lucide.CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Copied!</span>
                </>
              ) : (
                <>
                  <Lucide.Copy className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Copy</span>
                </>
              )}
            </button>
            <button
              onClick={handleDownloadFile}
              className="px-3 py-1.5 rounded-xl text-xs font-medium font-sans bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10 flex items-center space-x-1.5 transition-all cursor-pointer"
              title="Download individual file"
            >
              <Lucide.Download className="w-3.5 h-3.5 text-indigo-400" />
              <span className="hidden sm:inline">Download</span>
            </button>
          </div>
        </div>

        {/* Code Canvas */}
        <div className="flex-1 overflow-auto p-6 font-mono text-xs leading-relaxed text-slate-300 select-text relative">
          {activeFile ? (
            <pre className="text-left flex">
              {/* Line Numbers column */}
              <div className="text-slate-600 text-right pr-4 select-none border-r border-slate-900/50 font-sans text-[11px] w-8">
                {activeFile.content.split("\n").map((_, i) => (
                  <div key={i} className="h-5">
                    {i + 1}
                  </div>
                ))}
              </div>

              {/* Code text with simple, elegant regex-free highlighter colors */}
              <code className="pl-4 text-slate-300 font-mono block whitespace-pre flex-1 text-[12px]">
                {activeFile.content.split("\n").map((line, i) => {
                  // Determine line-level soft coloring to make files readable and pleasing
                  let lineClass = "text-slate-300";
                  if (line.trim().startsWith("import")) lineClass = "text-sky-400";
                  else if (line.trim().startsWith("export default")) lineClass = "text-violet-400";
                  else if (line.trim().startsWith("//") || line.trim().startsWith("/*")) lineClass = "text-slate-500 italic";
                  else if (line.includes("<") && line.includes(">")) lineClass = "text-emerald-400";
                  
                  return (
                    <div key={i} className={`h-5 ${lineClass} hover:bg-slate-900/50 rounded px-1`}>
                      {line || " "}
                    </div>
                  );
                })}
              </code>
            </pre>
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-500">
              <Lucide.FileWarning className="w-12 h-12 mb-2 opacity-50" />
              <p>No active file selected.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
