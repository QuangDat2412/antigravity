'use client';

import { useState, useRef, useEffect, use } from 'react';
import { Send, UploadCloud, File, MessageSquare, Loader2, CheckCircle, AlertCircle } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface Document {
  id: string;
  filename: string;
  status: string;
}

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';

export default function KnowledgeBaseView({ params }: { params: Promise<{ id: string }> }) {
  const { id: kbId } = use(params);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [documents, setDocuments] = useState<Document[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Load documents on mount
  useEffect(() => {
    const fetchDocs = async () => {
      try {
        const res = await fetch(`${API_URL}/knowledge-bases/${kbId}/documents`);
        if (res.ok) {
          const json = (await res.json()) as { data: Document[] };
          setDocuments(json.data);
        }
      } catch {
        // ignore
      }
    };
    void fetchDocs();
  }, [kbId]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.length) return;
    const file = e.target.files[0];
    if (!file) return;

    setIsUploading(true);
    const formData = new FormData();
    formData.append('file', file);
    formData.append('kbId', kbId);

    try {
      const res = await fetch(`${API_URL}/documents/upload`, {
        method: 'POST',
        body: formData,
      });
      if (res.ok) {
        const json = (await res.json()) as { data: Document };
        setDocuments((prev) => [json.data, ...prev]);
      }
    } catch {
      // ignore
    } finally {
      setIsUploading(false);
      // Reset input
      e.target.value = '';
    }
  };

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isSending) return;

    const userMessage = input.trim();
    setMessages((prev) => [...prev, { role: 'user', content: userMessage }]);
    setInput('');
    setIsSending(true);

    // Add empty assistant message for streaming
    setMessages((prev) => [...prev, { role: 'assistant', content: '' }]);

    try {
      const res = await fetch(`${API_URL}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userMessage, kbId }),
      });

      if (!res.body) throw new Error('No response body');

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() ?? '';

        for (const line of lines) {
          if (!line.startsWith('data:')) continue;
          const json_str = line.slice(5).trim();
          if (!json_str) continue;
          try {
            const parsed = JSON.parse(json_str) as { text?: string; done?: boolean };
            if (parsed.text) {
              setMessages((prev) => [
                ...prev.slice(0, -1),
                { role: 'assistant', content: (prev[prev.length - 1]?.content ?? '') + parsed.text },
              ]);
            }
          } catch {
            // ignore parse errors
          }
        }
      }
    } catch {
      setMessages((prev) => [
        ...prev.slice(0, -1),
        { role: 'assistant', content: 'Failed to get a response. Please try again.' },
      ]);
    } finally {
      setIsSending(false);
    }
  };

  const statusIcon = (status: string) => {
    if (status === 'COMPLETED') return <CheckCircle className="w-3 h-3 text-green-500 shrink-0" />;
    if (status === 'FAILED') return <AlertCircle className="w-3 h-3 text-red-500 shrink-0" />;
    return <Loader2 className="w-3 h-3 text-blue-500 animate-spin shrink-0" />;
  };

  return (
    <div className="container mx-auto h-[calc(100vh-4rem)] p-4 max-w-7xl flex gap-6">

      {/* Sidebar: Document Upload */}
      <aside className="w-80 rounded-2xl bg-white border shadow-sm p-6 flex flex-col">
        <h2 className="text-lg font-semibold text-gray-800 mb-6 flex items-center gap-2">
          <File className="w-5 h-5 text-blue-500" />
          Datasources
        </h2>

        <label className="relative flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-gray-300 rounded-xl hover:border-blue-500 hover:bg-blue-50 transition-colors cursor-pointer mb-6 group">
          <div className="flex flex-col items-center justify-center pt-5 pb-6">
            {isUploading ? (
              <Loader2 className="w-8 h-8 text-blue-500 animate-spin mb-2" />
            ) : (
              <UploadCloud className="w-8 h-8 text-gray-400 group-hover:text-blue-500 mb-2 transition-colors" />
            )}
            <p className="text-sm text-gray-500 group-hover:text-blue-600 font-medium">
              {isUploading ? 'Uploading...' : 'Click to upload PDF / DOCX / TXT'}
            </p>
          </div>
          <input
            type="file"
            className="hidden"
            onChange={handleUpload}
            accept=".pdf,.txt,.docx"
            disabled={isUploading}
          />
        </label>

        <div className="flex-1 overflow-y-auto space-y-2">
          {documents.length === 0 && (
            <p className="text-sm text-gray-400 text-center mt-4">No documents uploaded yet</p>
          )}
          {documents.map((doc) => (
            <div key={doc.id} className="flex items-center gap-3 p-3 rounded-lg bg-gray-50 border border-gray-100/50">
              <File className="w-4 h-4 text-gray-400 shrink-0" />
              <span className="text-sm font-medium text-gray-700 truncate flex-1">{doc.filename}</span>
              {statusIcon(doc.status)}
            </div>
          ))}
        </div>
      </aside>

      {/* Main Chat Interface */}
      <main className="flex-1 rounded-2xl bg-white border shadow-sm flex flex-col overflow-hidden relative">
        {/* Header */}
        <div className="h-16 border-b flex items-center px-6 bg-gray-50/50">
          <h2 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-green-500" />
            Knowledge Chat
          </h2>
        </div>

        {/* Chat Log */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-gradient-to-b from-gray-50/50 to-white">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center max-w-md mx-auto">
              <div className="w-16 h-16 rounded-2xl bg-blue-100 flex items-center justify-center mb-4">
                <MessageSquare className="w-8 h-8 text-blue-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Ask Anything</h3>
              <p className="text-gray-500">I can answer questions based on the documents you&apos;ve uploaded to this Knowledge Base.</p>
            </div>
          ) : (
            messages.map((msg, idx) => (
              <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[80%] rounded-2xl p-4 shadow-sm ${msg.role === 'user' ? 'bg-blue-600 text-white rounded-br-none' : 'bg-gray-100 text-gray-800 rounded-bl-none'}`}>
                  {msg.role === 'user' ? (
                    msg.content
                  ) : msg.content ? (
                    <div className="prose prose-sm max-w-none prose-p:my-1 prose-pre:bg-gray-800 prose-pre:text-gray-100 prose-code:text-pink-600 prose-code:bg-pink-50 prose-code:px-1 prose-code:rounded prose-headings:font-semibold prose-ul:my-1 prose-li:my-0">
                      <ReactMarkdown remarkPlugins={[remarkGfm]}>
                        {msg.content}
                      </ReactMarkdown>
                    </div>
                  ) : (
                    <Loader2 className="w-4 h-4 animate-spin opacity-60" />
                  )}
                </div>
              </div>
            ))
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-4 bg-white border-t">
          <form onSubmit={sendMessage} className="relative flex items-center">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask a question about your documents..."
              disabled={isSending}
              className="w-full bg-gray-50 border-gray-200 border rounded-full px-6 py-4 pr-16 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all text-gray-900 placeholder:text-gray-400 disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={!input.trim() || isSending}
              className="absolute right-2 p-3 bg-blue-600 text-white rounded-full hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
