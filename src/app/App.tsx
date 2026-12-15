import React from 'react';
import { RouterProvider } from 'react-router';
import { router } from './routes';

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: Error | null }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-[#F7F0E6] p-8 text-center">
          <div className="max-w-md">
            <div className="mb-4 text-6xl font-black text-[#7B1F19]">!</div>
            <h1 className="mb-2 text-2xl font-bold text-[#241B14]">Something went wrong</h1>
            <p className="mb-6 text-sm text-[#6F5844]">{this.state.error?.message}</p>
            <button
              onClick={() => { this.setState({ hasError: false, error: null }); window.location.reload(); }}
              className="rounded-full bg-[#7B1F19] px-6 py-3 font-semibold text-white"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  return (
    <ErrorBoundary>
      <RouterProvider router={router} />
    </ErrorBoundary>
  );
}
