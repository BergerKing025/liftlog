import React from "react";
import { APP_VERSION } from "../constants.js";

export const ErrorBoundary = class extends React.Component {
  constructor(s) {
    super(s);
    this.state = {
      err: null,
    };
  }
  static getDerivedStateFromError(s) {
    return {
      err: s,
    };
  }
  componentDidCatch(s, n) {
    console.error("LiftLog screen error", s, n);
  }
  render() {
    if (!this.state.err) {
      return this.props.children;
    }
    let s = this.state.err;
    return (
      <section className="card" role="alert">
        <h2 className="disp">This screen hit a problem</h2>
        <p className="small">
          Your data is safe, and the other tabs still work. If you report this,
          include the text below.
        </p>
        <pre className="errbox">{`LiftLog ${APP_VERSION}
${String((s && (s.stack || s.message)) || s).slice(0, 700)}`}</pre>
        <button
          className="btn sm"
          onClick={() =>
            this.setState({
              err: null,
            })
          }
        >
          Try again
        </button>
      </section>
    );
  }
};
