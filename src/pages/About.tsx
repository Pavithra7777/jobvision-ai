export default function About() {
  return (
    <main className="min-h-screen bg-background">
      <section className="container mx-auto max-w-3xl px-4 py-12 space-y-6">
        <h1 className="text-3xl font-bold">About CareerVision AI</h1>
        <article className="prose prose-slate dark:prose-invert max-w-none">
          <p>
            CareerVision AI helps you describe your job in your own words and instantly maps it to an official NCO occupation. It reveals the core skills, a three-step career path, and market demand.
          </p>
          <h2>How it works</h2>
          <ul>
            <li><strong>Voice or Text Input:</strong> Speak or type your job description.</li>
            <li><strong>Auto-Translate:</strong> We translate non-English inputs to English.</li>
            <li><strong>AI Matching:</strong> We generate an embedding of your description and compare it against a curated demo dataset of NCO roles.</li>
            <li><strong>Offline-friendly:</strong> If APIs are unavailable, a keyword-based matcher still returns a best guess for demos.</li>
          </ul>
          <p>
            This prototype was built for a hackathon to explore AI-assisted career classification aligned to NCO coding. Add your own OpenAI and Google API keys in the app settings to enable the full pipeline.
          </p>
        </article>
      </section>
    </main>
  );
}
