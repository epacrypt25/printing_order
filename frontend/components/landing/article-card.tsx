import Link from "next/link";

import { ArrowUpRight, Play } from "./icons";
import type { Article } from "@/lib/landing-data";

export function ArticleCard({ article }: { article: Article }) {
  return <article className={`article-card ${article.tone}`}><div className="article-image"><span className="article-number">{article.number}</span>{article.play && <span className="play-button"><Play size={15} /></span>}<div className="image-shape" /></div><div className="article-content"><div className="article-meta"><span>{article.category}</span><span>{article.readTime} baca</span></div><h3><Link href="#perspektif">{article.title}</Link></h3><p>{article.summary}</p><Link className="article-link" href="#perspektif">Baca cerita <ArrowUpRight size={14} /></Link></div></article>;
}
