import Link from "next/link";

import { ArticleCard } from "@/components/landing/article-card";
import { ArrowUpRight, Bell, ChevronRight, Menu, Search, Sparkles } from "@/components/landing/icons";
import { featuredArticles, topics } from "@/lib/landing-data";

export default function HomePage() {
  return (
    <main>
      <div className="announcement">
        <div className="shell announcement-inner">
          <span className="announcement-dot" />
          <p>Briefing pagi: 5 menit untuk tahu apa yang penting hari ini.</p>
          <Link href="#newsletter">Berlangganan gratis <ArrowUpRight size={13} /></Link>
        </div>
      </div>

      <header className="site-header shell">
        <Link className="brand" href="/" aria-label="NusaBrief beranda">
          <span className="brand-mark">N</span>
          <span>Nusa<span>Brief</span></span>
        </Link>
        <nav className="main-nav" aria-label="Navigasi utama">
          <Link href="#terkini">Terkini</Link>
          <Link href="#perspektif">Perspektif</Link>
          <Link href="#teknologi">Teknologi</Link>
          <Link href="#gaya-hidup">Gaya hidup</Link>
        </nav>
        <div className="header-actions">
          <button className="icon-button" aria-label="Cari berita"><Search size={18} /></button>
          <Link className="header-subscribe" href="#newsletter">Mulai membaca <ArrowUpRight size={15} /></Link>
          <button className="mobile-menu" aria-label="Buka menu"><Menu size={20} /></button>
        </div>
      </header>

      <section className="hero shell">
        <div className="hero-copy">
          <div className="eyebrow"><Sparkles size={15} /> Jurnal harian untuk pikiran yang sibuk</div>
          <h1>Berita yang<br /><em>lebih berarti.</em></h1>
          <p className="hero-description">Kami menyaring kabar, membaca konteks, dan menyajikan perspektif yang membantu kamu memahami dunia—tanpa kebisingan.</p>
          <div className="hero-actions">
            <Link className="button button-dark" href="#terkini">Jelajahi berita <ArrowUpRight size={16} /></Link>
            <Link className="text-link" href="#newsletter">Dapatkan briefing pagi <ChevronRight size={16} /></Link>
          </div>
          <div className="reader-note"><div className="avatar-stack"><span>AR</span><span>DN</span><span>+4k</span></div><span>Dipercaya oleh 4.000+ pembaca setiap pagi</span></div>
        </div>
        <div className="hero-visual" aria-label="Ilustrasi berita utama">
          <div className="visual-orb orb-one" /><div className="visual-orb orb-two" />
          <div className="visual-label">EDISI<br /><strong>012 — 2025</strong></div>
          <div className="visual-card">
            <div className="visual-card-top"><span className="live-dot" /> DALAM FOKUS <span>08:45 WIB</span></div>
            <div className="visual-art"><div className="art-sun" /><div className="art-hill hill-back" /><div className="art-hill hill-front" /><div className="art-line" /></div>
            <div className="visual-card-bottom"><span>01</span><p>Membaca perubahan<br />dari dekat.</p><ArrowUpRight size={20} /></div>
          </div>
          <div className="floating-note"><span>●</span> 6 cerita pilihan<br /><strong>untuk kamu hari ini</strong></div>
        </div>
      </section>

      <section className="topic-strip shell" aria-label="Jelajahi topik">
        <span className="topic-label">JELAJAHI TOPIK</span>
        {topics.map((topic) => <Link key={topic} href={`#${topic.toLowerCase().replaceAll(" ", "-")}`}>{topic} <ArrowUpRight size={13} /></Link>)}
      </section>

      <section className="latest-section shell" id="terkini">
        <div className="section-heading"><div><span className="section-kicker">PILIHAN EDITOR</span><h2>Yang sedang <em>terjadi.</em></h2></div><Link className="view-all" href="#terkini">Lihat semua cerita <ArrowUpRight size={15} /></Link></div>
        <div className="article-grid">{featuredArticles.map((article) => <ArticleCard key={article.title} article={article} />)}</div>
      </section>

      <section className="newsletter shell" id="newsletter">
        <div><span className="section-kicker">BRIEFING PAGI</span><h2>Mulai hari dengan<br /><em>lebih banyak makna.</em></h2></div>
        <div className="newsletter-form"><p>Ringkasan terbaik kami, langsung di inbox setiap weekday. Gratis, selalu ringkas.</p><form><label className="sr-only" htmlFor="email">Alamat email</label><input id="email" type="email" placeholder="Alamat email kamu" /><button type="submit" aria-label="Daftar newsletter"><ArrowUpRight size={18} /></button></form><small><Bell size={13} /> Tidak ada spam. Berhenti kapan saja.</small></div>
      </section>

      <footer className="site-footer shell"><Link className="brand" href="/"><span className="brand-mark">N</span><span>Nusa<span>Brief</span></span></Link><p>Jernih membaca dunia.</p><span className="footer-meta">© 2025 NusaBrief · Dibuat dengan niat baik.</span></footer>
    </main>
  );
}
