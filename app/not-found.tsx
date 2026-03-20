import Link from 'next/link';

export default function NotFound() {
  return (
    <main
      className="min-h-screen flex items-center justify-center p-6"
      style={{ background: 'var(--color-bg)' }}
    >
      <div className="text-center max-w-sm">
        <p
          className="text-6xl font-bold mb-3 tracking-tight"
          style={{ color: 'var(--color-accent)' }}
        >
          404
        </p>
        <h1
          className="text-xl font-bold mb-2"
          style={{ color: 'var(--color-text)' }}
        >
          Page not found
        </h1>
        <p
          className="text-sm mb-6"
          style={{ color: 'var(--color-text-2)' }}
        >
          The page you&apos;re looking for doesn&apos;t exist or has been moved.
        </p>
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold"
          style={{
            background: 'var(--color-accent)',
            color: 'white',
            textDecoration: 'none',
          }}
        >
          Go to dashboard
        </Link>
      </div>
    </main>
  );
}
