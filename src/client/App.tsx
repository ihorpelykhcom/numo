import { ClerkProvider, useAuth, useUser } from '@clerk/react';
import { ukUA } from '@clerk/localizations';
import { useCallback, useEffect, useState } from 'react';
import { Card } from '@/components/ui/card';
import { getClerkAppearance } from '@/lib/clerk-appearance';
import { setNumoTokenProvider } from '@/lib/numo-api';
import { AuthGate } from '@/pages/v2/auth-gate';
import { DashboardShell } from '@/pages/v2/dashboard-shell';
import { LandingPage } from '@/pages/v2/landing-page';
import { LegalPage } from '@/pages/v2/legal-page';
import { PublicDocsPage } from '@/pages/v2/public-docs-page';

const CLERK_PUBLISHABLE_KEY =
  (import.meta.env.VITE_CLERK_PUBLISHABLE_KEY as string | undefined) || '';

function useThemeState() {
  const [dark, setDark] = useState(() => {
    const saved = localStorage.getItem('numo-theme') || localStorage.getItem('numo.theme');
    const isDark = saved ? saved === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches;
    document.documentElement.classList.toggle('dark', isDark);
    document.documentElement.style.colorScheme = isDark ? 'dark' : 'light';
    return isDark;
  });

  const toggleTheme = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle('dark', next);
    document.documentElement.style.colorScheme = next ? 'dark' : 'light';
    localStorage.setItem('numo-theme', next ? 'dark' : 'light');
  };

  return { dark, toggleTheme };
}

export default function App() {
  const [pathname, setPathname] = useState(() => window.location.pathname);
  const { dark, toggleTheme } = useThemeState();

  useEffect(() => {
    const onPop = () => setPathname(window.location.pathname);
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const navigate = useCallback((nextPath: string) => {
    if (nextPath !== window.location.pathname) {
      window.history.pushState({}, '', nextPath);
      setPathname(nextPath);
      window.scrollTo({ top: 0 });
    }
  }, []);

  if (pathname === '/privacy' || pathname === '/terms' || pathname === '/cookies') {
    const legalType = pathname.slice(1) as 'privacy' | 'terms' | 'cookies';
    return (
      <LegalPage
        type={legalType}
        dark={dark}
        onToggleTheme={toggleTheme}
        onNavigate={navigate}
      />
    );
  }

  if (pathname === '/docs' || pathname.startsWith('/docs/')) {
    return (
      <PublicDocsPage
        pathname={pathname}
        dark={dark}
        onToggleTheme={toggleTheme}
        onNavigate={navigate}
      />
    );
  }

  if (pathname === '/app' || pathname.startsWith('/app/')) {
    return (
      <AuthenticatedRoot
        pathname={pathname}
        dark={dark}
        toggleTheme={toggleTheme}
        onNavigate={navigate}
      />
    );
  }

  return <LandingPage dark={dark} onToggleTheme={toggleTheme} onNavigate={navigate} />;
}

function AuthenticatedRoot({
  pathname,
  dark,
  toggleTheme,
  onNavigate,
}: {
  pathname: string;
  dark: boolean;
  toggleTheme: () => void;
  onNavigate: (path: string) => void;
}) {
  if (!CLERK_PUBLISHABLE_KEY) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-neutral-100 p-4 text-center dark:bg-neutral-950">
        <Card className="max-w-sm rounded-2xl border-border/70 p-6 shadow-none">
          <p className="text-sm font-semibold">Clerk не налаштовано</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Вкажіть <code>VITE_CLERK_PUBLISHABLE_KEY</code> у <code>.env</code>.
          </p>
        </Card>
      </div>
    );
  }

  return (
    <ClerkProvider
      publishableKey={CLERK_PUBLISHABLE_KEY}
      localization={ukUA}
      appearance={getClerkAppearance(dark ? 'dark' : 'light')}
    >
      <ClerkGate pathname={pathname} dark={dark} toggleTheme={toggleTheme} onNavigate={onNavigate} />
    </ClerkProvider>
  );
}

function ClerkGate({
  pathname,
  dark,
  toggleTheme,
  onNavigate,
}: {
  pathname: string;
  dark: boolean;
  toggleTheme: () => void;
  onNavigate: (path: string) => void;
}) {
  const { isLoaded, isSignedIn, getToken } = useAuth();
  const { user } = useUser();

  useEffect(() => {
    setNumoTokenProvider(() => getToken());
    return () => setNumoTokenProvider(null);
  }, [getToken]);

  if (!isLoaded || !isSignedIn) {
    return <AuthGate dark={dark} onToggleTheme={toggleTheme} isLoading={!isLoaded} onNavigate={onNavigate} />;
  }

  const userName =
    user?.fullName || user?.username || user?.primaryEmailAddress?.emailAddress || undefined;

  return (
    <DashboardShell
      pathname={pathname}
      dark={dark}
      toggleTheme={toggleTheme}
      clerkEnabled
      userName={userName}
      onNavigate={onNavigate}
    />
  );
}
