export default function Login() {
  return (
    <div className="min-h-screen bg-bw-bg flex items-center justify-center font-mono">
      <div className="bg-bw-surface border border-bw-border rounded p-8 w-96">
        <h1 className="text-bw-accent text-xl font-bold tracking-widest mb-6">BLACKWALL</h1>
        <input className="w-full bg-bw-bg border border-bw-border rounded px-3 py-2 text-bw-text mb-3 focus:outline-none focus:border-bw-accent" placeholder="Username" />
        <input type="password" className="w-full bg-bw-bg border border-bw-border rounded px-3 py-2 text-bw-text mb-6 focus:outline-none focus:border-bw-accent" placeholder="Password" />
        <button className="w-full bg-bw-accent text-bw-bg font-bold py-2 rounded hover:opacity-90 transition">
          AUTHENTICATE
        </button>
      </div>
    </div>
  );
}
