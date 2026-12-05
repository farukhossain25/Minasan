import { Component } from 'react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    if (import.meta.env.DEV) console.error('Minasan render error:', error, info);
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <main style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: 20, background: '#f5f6f8', color: '#202936', fontFamily: 'Hind Siliguri, Noto Sans Bengali, sans-serif' }}>
        <div style={{ maxWidth: 560, width: '100%', borderRadius: 20, padding: 28, background: '#fff', border: '1px solid #e2e6ec', boxShadow: '0 8px 24px rgba(24,32,44,.07)' }}>
          <div style={{ fontSize: 38 }} aria-hidden="true">🥲</div>
          <h1 style={{ margin: '10px 0', fontSize: 24 }}>কিছু একটা আটকে গেছে</h1>
          <p style={{ lineHeight: 1.8, color: '#667085' }}>ページをよみこめませんでした ・ পেজটি লোড করা যায়নি। রিলোড করে আবার চেষ্টা করো।</p>
          {import.meta.env.DEV && (
            <pre style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere', fontSize: 12, color: '#c24035' }}>{String(this.state.error?.message || this.state.error)}</pre>
          )}
          <button onClick={() => window.location.reload()} style={{ marginTop: 12, border: 0, borderRadius: 12, minHeight: 44, padding: '11px 20px', background: '#c24035', color: '#fff', fontWeight: 800, cursor: 'pointer' }}>
            もういちど ・ রিলোড
          </button>
        </div>
      </main>
    );
  }
}
