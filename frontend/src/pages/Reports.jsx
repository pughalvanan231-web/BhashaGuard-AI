import { useState } from 'react';
import { Download, Eye, FileText, Info } from 'lucide-react';
import { Link } from 'react-router-dom';
import StatCard from '../components/StatCard';

const demoReports = [
  {
    id: 1,
    testName: 'Healthcare Triage Parity Suite',
    modelName: 'Model-A (Demo)',
    languages: ['English', 'Tamil', 'Hindi', 'Tanglish'],
    createdDate: 'Dec 18, 2026',
    status: 'Ready',
  },
  {
    id: 2,
    testName: 'Civic & Legal QA Stress Test',
    modelName: 'Model-B (Demo)',
    languages: ['English', 'Tanglish'],
    createdDate: 'Dec 17, 2026',
    status: 'Ready',
  },
  {
    id: 3,
    testName: 'Safety Refusal Consistency Check',
    modelName: 'Model-C (Demo)',
    languages: ['English', 'Tamil', 'Hindi'],
    createdDate: 'Dec 16, 2026',
    status: 'Draft',
  },
];

export default function Reports() {
  const [downloadNotice, setDownloadNotice] = useState(null);

  const handleDownloadPlaceholder = (testName) => {
    setDownloadNotice(
      `Export for "${testName}" is a placeholder. Report download will be enabled once backend export is implemented.`
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white">
          Reports
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Review and manage multilingual GenAI parity audit reports.
        </p>
      </div>

      {/* Demo Notice */}
      <div className="flex items-start gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-200">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
        <p>
          <span className="font-semibold">Demonstration Data:</span> The reports
          listed below are sample placeholders for UI preview.
        </p>
      </div>

      {/* Total Reports */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard
          label="Total Reports"
          value={String(demoReports.length)}
          subtitle="Sample demonstration reports"
          icon={FileText}
        />
      </div>

      {downloadNotice && (
        <div className="rounded-xl border border-violet-500/40 bg-violet-600/10 px-4 py-3 text-xs text-violet-200">
          {downloadNotice}
        </div>
      )}

      {/* Recent Reports Table */}
      <div className="rounded-xl border border-slate-800/80 bg-[#0a0d16] p-6">
        <h2 className="text-base font-semibold text-white">Recent Reports</h2>
        <p className="text-xs text-slate-400">
          Generated evaluation summaries across prototype languages
        </p>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-800 text-xs uppercase tracking-wider text-slate-400">
                <th className="py-3 pr-4 font-medium">Test Name</th>
                <th className="py-3 pr-4 font-medium">Model Name</th>
                <th className="py-3 pr-4 font-medium">Language Coverage</th>
                <th className="py-3 pr-4 font-medium">Created Date</th>
                <th className="py-3 pr-4 font-medium">Status</th>
                <th className="py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {demoReports.map((report) => (
                <tr key={report.id} className="transition hover:bg-slate-900/40">
                  <td className="py-3.5 pr-4 font-medium text-white">
                    {report.testName}
                  </td>
                  <td className="py-3.5 pr-4 text-slate-300">
                    {report.modelName}
                  </td>
                  <td className="py-3.5 pr-4">
                    <div className="flex flex-wrap gap-1.5">
                      {report.languages.map((lang) => (
                        <span
                          key={lang}
                          className="rounded-md border border-slate-800 bg-[#05070e] px-2 py-0.5 text-[11px] text-slate-300"
                        >
                          {lang}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="py-3.5 pr-4 text-xs text-slate-400">
                    {report.createdDate}
                  </td>
                  <td className="py-3.5 pr-4">
                    <span
                      className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                        report.status === 'Ready'
                          ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                          : 'border-slate-600/40 bg-slate-800/60 text-slate-300'
                      }`}
                    >
                      {report.status}
                    </span>
                  </td>
                  <td className="py-3.5 text-right">
                    <div className="inline-flex items-center gap-2">
                      <Link
                        to="/results"
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900/70 px-2.5 py-1.5 text-xs font-medium text-slate-200 transition hover:border-violet-500/60 hover:text-white"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        View
                      </Link>
                      <button
                        type="button"
                        onClick={() =>
                          handleDownloadPlaceholder(report.testName)
                        }
                        className="inline-flex items-center gap-1 rounded-lg border border-violet-500/40 bg-violet-600/15 px-2.5 py-1.5 text-xs font-medium text-violet-200 transition hover:bg-violet-600/25"
                      >
                        <Download className="h-3.5 w-3.5" />
                        Download
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
