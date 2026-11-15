'use client';
import React, { Component, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
  fallbackTitle?: string;
  fallbackMessage?: string;
}

interface State {
  hasError: boolean;
  error?: Error;
}

export class CanvasErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.warn('[CanvasErrorBoundary] 3D canvas caught render error:', error, errorInfo);
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: undefined });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div
          className="canvas-error-fallback"
          role="alert"
          aria-live="assertive"
          style={{
            padding: '24px 20px',
            borderRadius: '16px',
            background: 'var(--paper, #ffffff)',
            border: '2.5px solid var(--ink, #15153d)',
            boxShadow: '4px 4px 0 var(--ink, #15153d)',
            color: 'var(--ink, #15153d)',
            textAlign: 'center',
            display: 'grid',
            gap: '12px',
            placeItems: 'center',
            margin: '12px 0',
          }}
        >
          <div
            style={{
              width: '44px',
              height: '44px',
              borderRadius: '999px',
              background: '#fef3c7',
              border: '2px solid #8a5200',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#8a5200',
              fontWeight: 800,
              fontSize: '1.25rem',
            }}
            aria-hidden="true"
          >
            !
          </div>
          <h4
            style={{
              margin: 0,
              fontFamily: 'var(--display)',
              fontWeight: 800,
              fontSize: '1.1rem',
              color: 'var(--ink, #15153d)',
            }}
          >
            {this.props.fallbackTitle ?? '3D WebGL Acceleration Suspended'}
          </h4>
          <p
            style={{
              margin: 0,
              fontSize: '0.88rem',
              color: 'var(--ink-2, #3d3d6e)',
              maxWidth: '48ch',
              lineHeight: 1.5,
            }}
          >
            {this.props.fallbackMessage ??
              'Your GPU or browser context suspended 3D rendering. Telemetry calculation and qualitative regime metrics remain fully active.'}
          </p>
          <button
            type="button"
            onClick={this.handleRetry}
            style={{
              padding: '8px 18px',
              borderRadius: '999px',
              background: 'var(--sun, #f59e0b)',
              color: 'var(--ink, #15153d)',
              border: '2px solid var(--ink, #15153d)',
              boxShadow: '2px 2px 0 var(--ink, #15153d)',
              fontWeight: 800,
              cursor: 'pointer',
              fontFamily: 'var(--display)',
            }}
          >
            Retry 3D Chamber
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
