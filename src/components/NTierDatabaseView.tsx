import { Check, Copy, Database, Download, FileCode2, RefreshCw, UserPlus } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { DbInspectSnapshot, PageView } from '../types';

interface PhpSourceFile {
  path: string;
  tier: string;
  content: string;
}

interface NTierDatabaseViewProps {
  onNavigate: (page: PageView) => void;
}

export default function NTierDatabaseView({ onNavigate }: NTierDatabaseViewProps) {
  const [snapshot, setSnapshot] = useState<DbInspectSnapshot | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [phpFiles, setPhpFiles] = useState<PhpSourceFile[]>([]);
  const [selectedFilePath, setSelectedFilePath] = useState<string>('database/mama_mboga.sql');
  const [copied, setCopied] = useState(false);

  const loadSnapshot = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/ntier/inspect');
      const data = await response.json();
      if (!response.ok) {
        setError(data.error || 'Failed to query database.');
        return;
      }
      setSnapshot(data);
    } catch {
      setError('Unable to reach database inspection endpoint.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadSnapshot();
    fetch('/api/php-files')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data.files) && data.files.length > 0) {
          setPhpFiles(data.files);
          setSelectedFilePath(data.files[0].path);
        }
      })
      .catch(() => {
        // Ignore silent fetch error
      });
  }, [loadSnapshot]);

  const activeFile =
    phpFiles.find((f) => f.path === selectedFilePath) || phpFiles[0] || null;

  const handleCopyCode = async () => {
    if (!activeFile) return;
    try {
      await navigator.clipboard.writeText(activeFile.content);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1400);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 space-y-12">
      {/* Header & Live Actions */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-8 border-b border-[#16241C]/10">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-[#1B5E3A]">
            Deliverable A · CIT 3301 Complete Codebase &amp; Live Tables
          </p>
          <h1 className="mt-1.5 font-display text-3xl sm:text-4xl font-semibold text-[#16241C]">
            PHP, MySQL &amp; N-Tier Database Inspector
          </h1>
          <p className="mt-2 text-sm text-[#536358] max-w-2xl">
            Inspect live SQL database inserts and selects during your presentation, or
            download the complete XAMPP/LAMP-ready PHP + MySQL + HTML/CSS/JS project archive.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <a
            href="/api/php-bundle.zip"
            download="mama-mboga-php-mysql.zip"
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#1B5E3A] hover:bg-[#14472C] rounded-lg transition-colors whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download PHP/MySQL (.zip)</span>
          </a>

          <button
            type="button"
            onClick={() => onNavigate('account')}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#16241C] bg-[#F2F0EB] hover:bg-[#E7E4DC] rounded-lg transition-colors cursor-pointer"
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>Add User via Form</span>
          </button>

          <button
            type="button"
            onClick={() => void loadSnapshot()}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#16241C] bg-[#F2F0EB] hover:bg-[#E7E4DC] rounded-lg transition-colors cursor-pointer disabled:opacity-60"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh Tables</span>
          </button>
        </div>
      </div>

      {/* 3-Tier Architecture Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-6 bg-white border border-[#16241C]/10 rounded-xl">
          <p className="font-mono text-xs font-medium text-[#1B5E3A]">Tier 1 · Presentation</p>
          <h2 className="mt-1.5 text-base font-semibold text-[#16241C]">
            HTML5, CSS3 &amp; JavaScript
          </h2>
          <p className="mt-2 text-xs text-[#536358] leading-relaxed">
            Responsive Home and Product Catalog pages with JavaScript image rollovers and
            client-side form validation blocking blank registration or login submissions.
          </p>
        </div>

        <div className="p-6 bg-white border border-[#16241C]/10 rounded-xl">
          <p className="font-mono text-xs font-medium text-[#1B5E3A]">Tier 2 · Business Logic</p>
          <h2 className="mt-1.5 text-base font-semibold text-[#16241C]">
            PHP Sessions &amp; Secure POST
          </h2>
          <p className="mt-2 text-xs text-[#536358] leading-relaxed">
            Handles user registration and login strictly via HTTP POST with CSRF verification,
            server-side password hashing, and authenticated session management.
          </p>
        </div>

        <div className="p-6 bg-white border border-[#16241C]/10 rounded-xl">
          <p className="font-mono text-xs font-medium text-[#1B5E3A]">Tier 3 · Data Access</p>
          <h2 className="mt-1.5 text-base font-semibold text-[#16241C]">
            MySQL PDO &amp; Relational Tables
          </h2>
          <p className="mt-2 text-xs text-[#536358] leading-relaxed">
            Prepared SQL <span className="font-mono">INSERT</span> for new user registrations
            and dynamic <span className="font-mono">SELECT</span> queries displaying live
            produce rows from the <span className="font-mono">products</span> table.
          </p>
        </div>
      </div>

      {/* Complete Runnable PHP + MySQL Source Explorer */}
      <div className="bg-white border border-[#16241C]/10 rounded-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-[#16241C]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <FileCode2 className="w-4 h-4 text-[#1B5E3A]" />
            <div>
              <h2 className="font-display text-xl font-semibold text-[#16241C]">
                Complete PHP &amp; MySQL Project Files ({phpFiles.length} files)
              </h2>
              <p className="text-xs text-[#536358]">
                Every file inside <span className="font-mono">mama-mboga-php/</span> — commented,
                logically named, and ready for XAMPP/WAMP/LAMP.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void handleCopyCode()}
            disabled={!activeFile}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#16241C] bg-[#F2F0EB] hover:bg-[#E7E4DC] rounded-lg cursor-pointer self-start sm:self-auto"
          >
            {copied ? (
              <Check className="w-3.5 h-3.5 text-[#1B5E3A]" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
            <span>{copied ? 'Copied File' : 'Copy File'}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-3 border-b lg:border-b-0 lg:border-r border-[#16241C]/10 bg-[#FAF9F6] p-3 space-y-1 max-h-[460px] overflow-y-auto">
            {phpFiles.map((file) => {
              const active = activeFile?.path === file.path;
              return (
                <button
                  key={file.path}
                  type="button"
                  onClick={() => setSelectedFilePath(file.path)}
                  className={`w-full text-left px-3 py-2 rounded-lg font-mono text-xs transition-colors cursor-pointer truncate ${
                    active
                      ? 'bg-[#1B5E3A] text-white font-semibold'
                      : 'text-[#16241C] hover:bg-[#F2F0EB]'
                  }`}
                >
                  {file.path}
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-9 flex flex-col">
            {activeFile && (
              <>
                <div className="px-5 py-2.5 bg-[#F2F0EB]/60 border-b border-[#16241C]/10 flex items-center justify-between text-xs">
                  <span className="font-mono font-semibold text-[#16241C]">
                    mama-mboga-php/{activeFile.path}
                  </span>
                  <span className="text-[#536358]">{activeFile.tier}</span>
                </div>
                <pre className="p-5 bg-[#141E18] text-[#E6ECE8] font-mono text-xs leading-relaxed overflow-x-auto max-h-[420px]">
                  <code>{activeFile.content}</code>
                </pre>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Live SQL Tables Snapshot */}
      {error ? (
        <div className="p-6 bg-white border border-[#B91C1C]/20 rounded-xl text-sm text-[#B91C1C]">
          {error}
        </div>
      ) : (
        <div className="space-y-8">
          <div className="bg-white border border-[#16241C]/10 rounded-2xl overflow-hidden">
            <div className="px-6 py-4 bg-[#F2F0EB]/60 border-b border-[#16241C]/10 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Database className="w-4 h-4 text-[#1B5E3A]" />
                <h2 className="text-sm font-semibold text-[#16241C]">
                  Live Database Table: <span className="font-mono">users</span>
                </h2>
              </div>
              <span className="font-mono tabular-nums text-xs text-[#536358]">
                {snapshot ? `${snapshot.counts.users} rows` : 'Loading...'}
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#FAF9F6] text-[#536358] border-b border-[#16241C]/10">
                  <tr>
                    <th className="px-5 py-3 font-medium">ID</th>
                    <th className="px-5 py-3 font-medium">Full Name</th>
                    <th className="px-5 py-3 font-medium">Email</th>
                    <th className="px-5 py-3 font-medium">Phone</th>
                    <th className="px-5 py-3 font-medium">Neighborhood</th>
                    <th className="px-5 py-3 font-medium">Created At</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#16241C]/8">
                  {!snapshot || snapshot.users.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-5 py-8 text-center text-[#536358]">
                        No users inserted yet. Register a user in{' '}
                        <button
                          type="button"
                          onClick={() => onNavigate('account')}
                          className="font-semibold text-[#1B5E3A] underline cursor-pointer"
                        >
                          Sign In / Register
                        </button>{' '}
                        to see the live SQL INSERT appear here.
                      </td>
                    </tr>
                  ) : (
                    snapshot.users.map((u) => (
                      <tr key={u.id} className="hover:bg-[#FAF9F6]">
                        <td className="px-5 py-3 font-mono tabular-nums text-[#536358]">
                          #{u.id}
                        </td>
                        <td className="px-5 py-3 font-semibold text-[#16241C]">
                          {u.full_name}
                        </td>
                        <td className="px-5 py-3 font-mono text-[#16241C]">{u.email}</td>
                        <td className="px-5 py-3 font-mono tabular-nums text-[#536358]">
                          {u.phone}
                        </td>
                        <td className="px-5 py-3 text-[#536358]">{u.neighborhood}</td>
                        <td className="px-5 py-3 font-mono text-[#536358]">
                          {u.created_at}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="bg-white border border-[#16241C]/10 rounded-2xl overflow-hidden">
            <div className="px-6 py-4 bg-[#F2F0EB]/60 border-b border-[#16241C]/10 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Database className="w-4 h-4 text-[#1B5E3A]" />
                <h2 className="text-sm font-semibold text-[#16241C]">
                  Live Database Table: <span className="font-mono">products</span>
                </h2>
              </div>
              <span className="font-mono tabular-nums text-xs text-[#536358]">
                {snapshot ? `${snapshot.counts.products} rows` : 'Loading...'}
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#FAF9F6] text-[#536358] border-b border-[#16241C]/10">
                  <tr>
                    <th className="px-5 py-3 font-medium">SKU</th>
                    <th className="px-5 py-3 font-medium">Product Name</th>
                    <th className="px-5 py-3 font-medium">Category</th>
                    <th className="px-5 py-3 font-medium">Farm Origin</th>
                    <th className="px-5 py-3 font-medium text-right">Price (KES)</th>
                    <th className="px-5 py-3 font-medium text-right">Stock</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#16241C]/8">
                  {snapshot?.products.map((p) => (
                    <tr key={p.id} className="hover:bg-[#FAF9F6]">
                      <td className="px-5 py-3 font-mono text-[#536358]">{p.sku}</td>
                      <td className="px-5 py-3 font-semibold text-[#16241C]">{p.name}</td>
                      <td className="px-5 py-3 text-[#536358]">{p.category}</td>
                      <td className="px-5 py-3 text-[#536358]">{p.farm_origin}</td>
                      <td className="px-5 py-3 font-mono tabular-nums text-right text-[#16241C]">
                        {p.price_kes.toLocaleString()}
                      </td>
                      <td className="px-5 py-3 font-mono tabular-nums text-right font-semibold text-[#1B5E3A]">
                        {p.stock_qty}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
