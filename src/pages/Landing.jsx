import { Link } from 'react-router-dom';

const features = [
  ['💬', 'AI Chat', 'Talk to Bridge, your empathetic AI companion'],
  ['📊', 'Mood Tracking', 'Track daily moods and spot patterns'],
  ['🔥', 'Burnout Assessment', 'ML-powered burnout risk analysis'],
  ['🛠️', 'CBT Tools', 'Breathing, journaling, and grounding exercises'],
];

const Landing = () => (
  <div className="space-y-16 pb-24 md:pb-8">
    <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-100 via-sky-100 to-violet-100 px-6 py-20 dark:from-indigo-950 dark:via-slate-900 dark:to-slate-950 md:px-12">
      <div className="absolute -left-14 top-10 h-48 w-48 rounded-full bg-primary/20 blur-3xl" />
      <div className="absolute -right-10 bottom-6 h-56 w-56 rounded-full bg-secondary/25 blur-3xl" />
      <div className="relative mx-auto max-w-3xl text-center">
        <h1 className="text-4xl font-bold leading-tight md:text-6xl">Your Mental Health Companion, Available 24/7</h1>
        <p className="mx-auto mt-5 max-w-2xl text-lg text-slate-700 dark:text-slate-200">
          Free AI support using CBT techniques. No waitlists. No judgment. Always here.
        </p>
        <Link to="/onboarding" className="mt-8 inline-flex min-h-12 items-center rounded-2xl bg-primary px-8 text-base font-semibold text-white shadow-lg">
          Get Started Free
        </Link>
      </div>
    </section>

    <section className="grid gap-4 md:grid-cols-2">
      {features.map(([icon, title, text]) => (
        <article key={title} className="rounded-2xl bg-white p-6 shadow-lg transition-colors duration-300 dark:bg-card-dark">
          <h3 className="text-xl font-semibold">{icon} {title}</h3>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{text}</p>
        </article>
      ))}
    </section>

    <section className="rounded-2xl bg-white p-5 shadow-lg transition-colors duration-300 dark:bg-card-dark">
      <div className="grid grid-cols-2 gap-3 text-center text-sm font-medium md:grid-cols-4">
        <p>1B+ People Affected</p>
        <p>Available 24/7</p>
        <p>100% Free</p>
        <p>No Waitlist</p>
      </div>
    </section>

    <section className="rounded-2xl bg-white p-6 shadow-lg transition-colors duration-300 dark:bg-card-dark">
      <h2 className="text-2xl font-semibold">How it works</h2>
      <div className="mt-4 grid gap-4 md:grid-cols-3">
        {['Tell us about yourself', 'Chat with Bridge anytime', 'Track your mental wellness'].map((step, index) => (
          <div key={step} className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-800">
            <p className="text-xs text-primary">Step {index + 1}</p>
            <p className="mt-1 font-medium">{step}</p>
          </div>
        ))}
      </div>
    </section>

    <footer className="text-center text-sm text-slate-600 dark:text-slate-300">Built with ❤️ for ML Empowerment Build Challenge 2026</footer>
  </div>
);

export default Landing;
