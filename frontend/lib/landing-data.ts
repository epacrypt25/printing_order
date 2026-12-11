export type Article = { number: string; category: string; readTime: string; title: string; summary: string; tone: string; play?: boolean };

export const topics = ["Indonesia", "Dunia", "Teknologi", "Budaya", "Gaya hidup"];

export const featuredArticles: Article[] = [
  { number: "01", category: "Indonesia", readTime: "6 menit", title: "Kota-kota kecil, ide-ide besar", summary: "Di balik peta pertumbuhan, ada cerita tentang orang-orang yang memilih bertahan dan membangun.", tone: "warm", play: true },
  { number: "02", category: "Teknologi", readTime: "4 menit", title: "AI yang mulai bekerja untuk kita", summary: "Bukan tentang masa depan yang jauh. Perubahan itu sudah ada di meja kerja hari ini.", tone: "blue" },
  { number: "03", category: "Perspektif", readTime: "8 menit", title: "Seni memperlambat diri", summary: "Mengapa hidup yang penuh tidak selalu harus dijalani dengan terburu-buru?", tone: "green" },
];
