"use client";

import React, { Component, ReactNode } from "react";
import { Icon } from "@/components/icons";
import { useTr } from "@/components/Language";
import { cardClass, primaryButton, secondaryButton } from "@/components/ui";

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

function Broken({ message, onRetry }: { message?: string; onRetry: () => void }) {
  const tr = useTr();
  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <div className={`${cardClass} max-w-md p-8 text-center`}>
        <Icon name="warning" className="mx-auto h-10 w-10 text-accent" />
        <h1 className="mt-4 text-xl font-semibold text-ink">{tr("Something went wrong")}</h1>
        <p className="mt-2 text-mute">
          {tr("This page ran into a problem. Your portfolios are safe, so try it again.")}
        </p>
        {message && (
          <p className="mt-4 break-words rounded-xl bg-ground p-3 text-sm text-soft">{message}</p>
        )}
        <div className="mt-6 flex justify-center gap-2.5">
          <button onClick={onRetry} className={primaryButton}>
            {tr("Try again")}
          </button>
          <button onClick={() => window.location.reload()} className={secondaryButton}>
            {tr("Reload the page")}
          </button>
        </div>
      </div>
    </div>
  );
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error("ErrorBoundary caught:", error, errorInfo);
    // For the owner, without who it was.
    fetch("/api/problems", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: error.message, page: window.location.pathname }),
    }).catch(() => undefined);
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) return this.props.fallback;

      return (
        <Broken
          message={this.state.error?.message}
          onRetry={() => this.setState({ hasError: false, error: null })}
        />
      );
    }

    return this.props.children;
  }
}
