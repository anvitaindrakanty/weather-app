import { getRecords } from './actions';
import HistoryUI from './HistoryUI';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function HistoryPage() {
  // READ step - Fetch all records from SQLite
  const records = await getRecords();
  
  return (
    <main className="min-h-screen bg-gradient-to-br from-indigo-950 via-slate-900 to-black p-6 text-white pb-20">
      <div className="max-w-5xl mx-auto">
        <Link href="/" className="inline-flex items-center gap-2 text-white/50 hover:text-white transition-colors mb-8 text-sm">
           <ArrowLeft size={16} /> Back to Live Weather
        </Link>
        
        <h1 className="text-3xl font-black tracking-tight mb-2">Historical Weather Database</h1>
        <p className="text-white/50 mb-8 max-w-2xl text-sm">
           Query average temperatures for any location within a specific historical date range. 
           All records are persistently stored in a robust SQLite database supporting full CRUD operations.
        </p>
        
        <HistoryUI initialRecords={records as any[]} />
      </div>
    </main>
  );
}
