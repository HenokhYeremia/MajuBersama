import { Component, type ErrorInfo, type ReactNode } from "react";
import { CtaButton } from "./CtaButton";

type ErrorBoundaryProps = {
  children: ReactNode;
};

type ErrorBoundaryState = {
  hasError: boolean;
};

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = {
    hasError: false,
  };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Application error:", error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="grid min-h-screen place-items-center bg-brand-mist px-4 py-10">
          <section className="w-full max-w-lg rounded-md border border-neutral-200 bg-white p-6 text-center shadow-soft">
            <span className="mx-auto grid h-12 w-12 place-items-center rounded-md bg-brand-green text-sm font-black text-brand-yellow">
              TB
            </span>
            <h1 className="mt-5 text-2xl font-black text-brand-ink">
              Terjadi kesalahan.
            </h1>
            <p className="mt-3 leading-7 text-neutral-700">
              Silakan muat ulang halaman atau kembali ke beranda TB Maju Bersama.
            </p>
            <div className="mt-6">
              <CtaButton href="/" variant="dark">
                Kembali ke Beranda
              </CtaButton>
            </div>
          </section>
        </main>
      );
    }

    return this.props.children;
  }
}
