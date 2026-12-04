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
    console.error('Minasan render error:', error, info);
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: 20, background: '#e3e8ef', color: '#2d3748', fontFamily: 'Hind Siliguri, Noto Sans Bengali, sans-serif' }}>
        <div style={{ maxWidth: 560, width: '100%', borderRadius: 28, padding: 28, background: '#e3e8ef', boxShadow: '9px 9px 18px #c3ccd8, -9px -9px 18px #ffffff' }}>
          <div style={{ fontSize: 40 }}>🥲</div>
          <h1 style={{ margin: '10px 0', fontSize: 24 }}>কিছু একটা আটকে গেছে</h1>
          <p style={{ lineHeight: 1.8, color: '#6f7b8f' }}>ページをよみこめませんでした ・ পেজটি লোড করা যায়নি। নিচের বোতামে আবার চেষ্টা করো।</p>
          <pre style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere', fontSize: 12, color: '#ea5350' }}>{String(this.state.error?.message || this.state.error)}</pre>
          <button onClick={() => window.location.reload()} style={{ marginTop: 12, border: 0, borderRadius: 18, padding: '12px 20px', background: '#ea5350', color: '#fff', fontWeight: 800, cursor: 'pointer' }}>
            もういちど ・ রিলোড
          </button>
        </div>
      </div>
    );
  }
}
