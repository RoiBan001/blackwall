export default function Dashboard() {
  return (
    <div className="min-h-screen bg-bw-bg text-bw-text p-8 font-mono">
      <h1 className="text-2xl font-bold text-bw-accent tracking-widest mb-2">
        🛡️ BLACKWALL
      </h1>
      <p className="text-bw-muted text-sm">Cyber Defense & Threat Monitoring</p>
      <div className="mt-8 grid grid-cols-3 gap-4">
        {['SQL Injection', 'XSS Attacks', 'Brute Force'].map((t) => (
          <div key={t} className="bg-bw-surface border border-bw-border rounded p-4">
            <p className="text-bw-muted text-xs uppercase tracking-widest">{t}</p>
            <p className="text-3xl font-bold text-bw-danger mt-1">0</p>
          </div>
        ))}
      </div>
    </div>
  );
}
