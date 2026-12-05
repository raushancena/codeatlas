import { FormEvent, useState } from 'react';
import { SendChatMessage } from '../wailsjs/go/main/App';

interface Message {
  id: number;
  role: 'user' | 'assistant';
  text: string;
}

export default function App() {
  const [messages, setMessages] = useState<Message[]>([
    { id: 1, role: 'assistant', text: 'Desktop app ready. Send a message to test packages/core.' },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || loading) return;

    setMessages((prev) => [...prev, { id: Date.now(), role: 'user', text: trimmed }]);
    setInput('');
    setLoading(true);

    try {
      const reply = await SendChatMessage(trimmed);
      setMessages((prev) => [
        ...prev,
        { id: Date.now() + 1, role: 'assistant', text: reply },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { id: Date.now() + 1, role: 'assistant', text: `Error: ${String(err)}` },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex h-screen flex-col bg-neutral-950 text-neutral-100">
      <header className="border-b border-neutral-800 px-5 py-3 text-sm font-medium">
        Claude Clone — Desktop
      </header>

      <main className="flex-1 space-y-3 overflow-y-auto px-5 py-4">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`max-w-2xl rounded-xl px-4 py-2.5 text-sm leading-relaxed ${
              m.role === 'user'
                ? 'ml-auto border border-amber-500/30 bg-amber-600/25 text-amber-100'
                : 'border border-neutral-800 bg-neutral-900 text-neutral-200'
            }`}
          >
            <div className="mb-1 text-[11px] uppercase tracking-wider opacity-60">
              {m.role}
            </div>
            <div className="whitespace-pre-wrap">{m.text}</div>
          </div>
        ))}
        {loading && (
          <div className="text-xs text-neutral-400">Waiting for simulated reply...</div>
        )}
      </main>

      <form
        onSubmit={handleSubmit}
        className="border-t border-neutral-800 bg-neutral-900/60 p-4"
      >
        <div className="mx-auto flex max-w-3xl gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Message simulated backend..."
            disabled={loading}
            className="flex-1 rounded-lg border border-neutral-700 bg-neutral-950 px-3.5 py-2 text-sm text-neutral-100 placeholder-neutral-500 focus:border-amber-500 focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="rounded-lg bg-amber-600 px-4 py-2 text-sm font-medium text-white hover:bg-amber-500 disabled:opacity-40"
          >
            Send
          </button>
        </div>
      </form>
    </div>
  );
}