import { redirect } from 'next/navigation';
import { cookies } from 'next/headers';

/**
 * Root page — server-side redirect based on session presence.
 * The actual auth check is enforced in the dashboard layout.
 */
export default async function RootPage() {
  // In production, check a server-side session cookie here.
  // For this implementation, we redirect to dashboard and let
  // the client-side auth guard handle the redirect to /auth if needed.
  redirect('/dashboard');
}
