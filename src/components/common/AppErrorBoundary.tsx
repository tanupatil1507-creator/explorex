import { Component, type ErrorInfo, type ReactNode } from "react";

interface AppErrorBoundaryProps {
  children: ReactNode;
}

interface AppErrorBoundaryState {
  hasError: boolean;
}

export class AppErrorBoundary extends Component<AppErrorBoundaryProps, AppErrorBoundaryState> {
  state: AppErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): AppErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    if (import.meta.env.DEV) {
      console.error("ExploreX render error", error, info);
    }
  }

  private recover = () => {
    this.setState({ hasError: false });
    window.location.assign("/");
  };

  render() {
    if (!this.state.hasError) return this.props.children;

    return <main className="grid min-h-screen place-items-center bg-[#fafafa] px-5"><section className="w-full max-w-xl rounded-[30px] border border-[#ececec] bg-white p-8 text-center shadow-xl sm:p-12"><p className="eyebrow">A brief detour</p><h1 className="font-display mt-3 text-4xl font-extrabold tracking-[-.045em]">ExploreX needs a fresh start.</h1><p className="section-copy mx-auto mt-4 max-w-md">Your saved trips and wishlist are safe. Return home to reload the experience.</p><button type="button" className="btn btn-primary mt-7" onClick={this.recover}>Return home</button></section></main>;
  }
}
