import React from 'react';

interface Props {
  children: React.ReactNode;
}

interface State {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    let readable = 'Ocorreu uma falha inesperada ao carregar esta área.';
    try {
      const parsed = JSON.parse(error.message) as { error?: string };
      if (parsed && typeof parsed.error === 'string') {
        readable = 'Não foi possível acessar estes dados no momento. Verifique se você está conectado com a sua conta.';
      }
    } catch {
      if (error.message) {
        readable = error.message;
      }
    }
    return { hasError: true, errorMessage: readable };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="mx-auto my-12 max-w-2xl rounded-xl border border-slate-200 bg-white p-8 text-center">
          <h2 className="font-display text-2xl font-bold text-[#0B2545]">
            Algo precisou ser interrompido
          </h2>
          <p className="mt-3 text-base leading-relaxed text-slate-600">
            {this.state.errorMessage}
          </p>
          <button
            type="button"
            onClick={() => {
              this.setState({ hasError: false, errorMessage: '' });
              window.location.reload();
            }}
            className="mt-6 inline-flex items-center justify-center rounded-lg bg-[#0B2545] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#133866]"
          >
            Recarregar página
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
