import { Component } from 'react';

// Wraps a tab so a bug in one view doesn't take down the whole app during class.
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, message: error?.message ?? 'Unknown error' };
  }

  componentDidCatch(error, info) {
    // Not rethrown — we don't want one student's error to crash the provider.
    console.error('Tab crashed:', error, info?.componentStack);
  }

  handleReset = () => {
    this.setState({ hasError: false, message: '' });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="p-6">
          <div className="max-w-xl mx-auto bg-white border border-red-200 rounded-lg p-6">
            <h3 className="text-lg font-bold text-red-700 mb-2">Something went wrong in this tab.</h3>
            <p className="text-sm text-gray-600 mb-3">
              The rest of the app is still running. Try switching tabs, or click below to retry this view.
            </p>
            <p className="text-xs text-gray-400 font-mono break-all mb-3">{this.state.message}</p>
            <button
              onClick={this.handleReset}
              className="px-3 py-1.5 bg-voltedge text-white text-sm rounded-lg hover:bg-voltedge-dark"
            >
              Retry
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
