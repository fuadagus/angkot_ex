function Splash() {
  return (
  <div className="mobile-container">
      {/* Status Bar */}
      <div className="status-bar">
        <span className="time">19.20</span>
        <div className="status-icons">
          <span className="signal">📶</span>
          <span className="wifi">📶</span>
          <span className="battery">🔋</span>
        </div>
      </div>

      {/* Header */}
      <div className="header">
        <div className="logo-container">
          <span className="gojek-logo">gojek</span>
          <span className="indo-flag">🇮🇩</span>
        </div>
      </div>


      <div className="onboarding-content">
        <div className="onboarding-header">
          <span className="onboarding-label">Onboarding</span>
        </div>

        {/* Illustration */}
        <div className="illustration-container">
          <div className="illustration">
            <div className="character character-1">🧑‍💼</div>
            <div className="character character-2">👩‍💼</div>
            <div className="character character-3">🧑‍🔧</div>
            <div className="character character-4">👩‍🍳</div>
            <div className="package package-1">📦</div>
            <div className="package package-2">📦</div>
            <div className="sparkle sparkle-1">✨</div>
            <div className="sparkle sparkle-2">✨</div>
            <div className="sparkle sparkle-3">✨</div>
          </div>
        </div>

        {/* Welcome Text */}
        <div className="welcome-section">
          <h1 className="welcome-title">Selamat datang di gojek!</h1>
          <p className="welcome-subtitle">
            Aplikasi yang bikin hidupmu lebih nyaman. Siap bantuin semua kebutuhan mu, kapanpun, dan di manapun
          </p>
        </div>

        {/* Pagination Dots */}
        <div className="pagination-dots">
          <span className="dot active"></span>
          <span className="dot"></span>
          <span className="dot"></span>
          <span className="dot"></span>
          <span className="dot"></span>
          <span className="dot"></span>
        </div>

        {/* Buttons */}
        <div className="button-container">
          <button className="btn btn-primary">Masuk</button>
          <button className="btn btn-secondary">Belum ada akun?, Daftar dulu</button>
        </div>

        {/* Footer Text */}
        <p className="footer-text">
          Dengan masuk atau mendaftar, kamu menyetujui <a href="#" className="link">Ketentuan layanan</a> dan <a href="#" className="link">Kebijakan privasi</a>.
        </p>
      </div>
    </div>
  )
}

export default Splash;