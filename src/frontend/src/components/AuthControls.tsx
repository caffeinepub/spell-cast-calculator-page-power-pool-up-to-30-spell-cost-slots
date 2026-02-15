import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useQueryClient } from '@tanstack/react-query';
import { Button } from './ui/button';
import { LogIn, LogOut } from 'lucide-react';

export function AuthControls() {
  const { login, clear, loginStatus, identity } = useInternetIdentity();
  const queryClient = useQueryClient();

  const isAuthenticated = !!identity;
  const isLoggingIn = loginStatus === 'logging-in';

  const handleAuth = async () => {
    if (isAuthenticated) {
      await clear();
      queryClient.clear();
    } else {
      try {
        await login();
      } catch (error: any) {
        console.error('Login error:', error);
        if (error.message === 'User is already authenticated') {
          await clear();
          setTimeout(() => login(), 300);
        }
      }
    }
  };

  return (
    <div className="flex items-center gap-3">
      {isAuthenticated && identity && (
        <span className="text-xs text-muted-foreground hidden sm:inline">
          {identity.getPrincipal().toString().slice(0, 8)}...
        </span>
      )}
      <Button
        onClick={handleAuth}
        disabled={isLoggingIn}
        variant={isAuthenticated ? 'outline' : 'default'}
        size="sm"
        className="gap-2"
      >
        {isLoggingIn ? (
          'Signing in...'
        ) : isAuthenticated ? (
          <>
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">Sign out</span>
          </>
        ) : (
          <>
            <LogIn className="w-4 h-4" />
            <span className="hidden sm:inline">Sign in</span>
          </>
        )}
      </Button>
    </div>
  );
}
