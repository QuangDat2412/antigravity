import Link from 'next/link';
import { Database } from 'lucide-react';
import CreateKbButton from './CreateKbButton';


interface KnowledgeBase {
  id: string;
  name: string;
  docsCount: number;
}

async function getKnowledgeBases(): Promise<KnowledgeBase[]> {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';
  try {
    const res = await fetch(`${apiUrl}/knowledge-bases`, {
      cache: 'no-store',
    });
    if (!res.ok) return [];
    const json = (await res.json()) as { data: KnowledgeBase[] };
    return json.data;
  } catch {
    return [];
  }
}

export default async function Dashboard() {
  const knowledgeBases = await getKnowledgeBases();

  return (
    <div className="container mx-auto py-10 px-4 max-w-5xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-gray-900">Knowledge Bases</h2>
          <p className="text-gray-500 mt-2">Manage your RAG datastores and connect them to Chat.</p>
        </div>
        <CreateKbButton />
      </div>

      {knowledgeBases.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <Database className="mx-auto h-12 w-12 mb-4 opacity-40" />
          <p className="text-lg font-medium">No knowledge bases yet</p>
          <p className="text-sm mt-1">Create one to get started.</p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {knowledgeBases.map((kb) => (
            <Link
              key={kb.id}
              href={`/kb/${kb.id}`}
              className="group rounded-xl border bg-white p-6 shadow-sm transition-all hover:shadow-md hover:border-blue-500"
            >
              <div className="flex items-center gap-4">
                <div className="rounded-lg bg-blue-100 p-3 text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                  <Database className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">{kb.name}</h3>
                  <p className="text-sm text-gray-500">{kb.docsCount} documents</p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
