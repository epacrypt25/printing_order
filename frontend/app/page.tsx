"use client";

import Image from "next/image";
import { useCallback, useState } from "react";
import {
  HERO_SLIDE_COUNT,
  HeroCarousel,
} from "@/components/landing/hero-carousel";
import { ArrowUpRight, Printer } from "@/components/landing/icons";
import { SiteChrome } from "@/components/layout/site-chrome";
const shell = "mx-auto w-full max-w-6xl px-5 md:px-8";

const heroSlides = [
  {
    title: "Cetak mudah, kirim ke mana saja.",
    badge: "Kebutuhan cetakmu kami kerjakan lebih cepat.",
    description:
      "Pesan cetak dari mana saja, kami kerjakan dan kirim sampai ke tempatmu. Order Print siap membantu kebutuhan brosur, kartu nama, undangan, dan lainnya.",
  },
  {
    title: "Hasil cetak rapi, siap jadi nyata.",
    badge: "Kualitas cetak untuk setiap kebutuhan.",
    description:
      "Buat ide dan kebutuhan bisnismu lebih berkesan dengan hasil cetak yang praktis, berkualitas, dan siap dikirim ke tempatmu.",
  },
];

const services = [
  {
    number: "1",
    title: "Brosur & Flyer",
    description:
      "Promosikan produk atau acara dengan cetakan yang tajam dan menarik.",
    accent: "bg-red-600",
    image: "/browsur.png",
  },
  {
    number: "2",
    title: "Kartu Nama",
    description:
      "Tampilkan identitas profesionalmu dengan kartu nama berkualitas.",
    accent: "bg-red-600",
    image: "/kartu_nama.jpg",
  },
  {
    number: "3",
    title: "Undangan",
    description:
      "Buat momen spesial terasa lebih berkesan dengan undangan pilihanmu.",
    accent: "bg-red-600",
    image: "/undangan.jpeg",
  },
];

const workSteps = [
  {
    number: "01",
    label: "Mulai pesanan",
    title: "Buat pesanan",
    description:
      "Pilih jenis produk, tentukan jumlah yang dibutuhkan, lalu kirim detail pesananmu kepada kami.",
    accent: "bg-[#147396] text-white",
  },
  {
    number: "02",
    label: "Siapkan desain",
    title: "Kirim desain",
    description:
      "Upload desain yang ingin dicetak. Tim kami akan membantu mengecek file agar siap diproses.",
    accent: "bg-[#7d0a30] text-white",
  },
  {
    number: "03",
    label: "Dikerjakan tim kami",
    title: "Kami proses cetak",
    description:
      "Setelah desain dikonfirmasi, pesananmu kami cetak dengan teliti menggunakan bahan yang sesuai.",
    accent: "bg-[#d6a52c] text-[#17201d]",
  },
  {
    number: "4",
    label: "Dalam perjalanan",
    title: "Pesanan dikirim",
    description:
      "Hasil cetak dikemas dengan aman, kemudian diserahkan kepada kurir untuk dikirim ke alamat tujuan.",
    accent: "bg-[#5b4b9a] text-white",
  },
  {
    number: "5",
    label: "Selesai",
    title: "Sampai ke tujuan",
    description:
      "Pesanan tiba di tempatmu dalam kondisi siap digunakan untuk mendukung kebutuhan pribadi maupun bisnismu.",
    accent: "bg-[#3f8f5f] text-white",
  },
];

export default function HomePage() {
  const [activeSlide, setActiveSlide] = useState(0);
  const handleSlideChange = useCallback((slide: number) => {
    setActiveSlide(slide);
  }, []);
  const currentSlide = heroSlides[activeSlide];

  return (
    <SiteChrome>
      <main className="overflow-x-clip">
        <section className="relative w-full bg-[#147396]">
          <div
            className={`${shell} grid min-h-0 grid-cols-1 items-center gap-6 pb-12 pt-6 sm:gap-12 sm:py-8 lg:grid-cols-2 lg:gap-16 lg:py-10`}
          >
            <div className="order-2 flex w-full max-w-[600px] flex-col gap-4 text-center max-lg:items-center lg:order-1 lg:text-left">
              <h1 className="text-[30px] font-extrabold leading-[1.08] tracking-[-0.03em] text-[#f3f4e9] sm:text-[42px] lg:text-[52px]">
                {currentSlide.title}
              </h1>

              <span className="inline-flex w-fit max-w-[calc(100vw-2.5rem)] self-center items-center rounded-full border border-white/40 bg-white/20 px-3 py-2 text-center text-[10px] font-bold leading-4 text-white shadow-lg shadow-black/10 backdrop-blur-md sm:max-w-full sm:px-5 sm:text-[14px] lg:self-start">
                {currentSlide.badge}
              </span>

              <p className="max-w-[560px] text-[13px] leading-6 text-[#f3f4e9]/85 text-pretty sm:text-[15px] sm:leading-7 lg:text-[17px]">
                {currentSlide.description}
              </p>

              <div className="flex flex-row flex-nowrap items-center justify-center gap-2 lg:justify-start sm:gap-3">
                <button className="whitespace-nowrap rounded-full bg-[#7d0a30] px-4 py-3 text-[13px] font-bold text-[#f3f4e9] shadow-md transition hover:-translate-y-0.5 hover:bg-[#650824] focus:outline-none focus:ring-2 focus:ring-white/60 sm:px-6 sm:text-[14px]">
                  Pesan Sekarang
                </button>

                <button className="whitespace-nowrap rounded-full border border-[#f3f4e9]/70 bg-[#f3f4e9] px-4 py-3 text-[13px] font-bold text-[#7d0a30] shadow-md transition hover:-translate-y-0.5 hover:bg-white focus:outline-none focus:ring-2 focus:ring-white/60 sm:px-6 sm:text-[14px]">
                  Lihat Layanan
                </button>
              </div>
            </div>
            <div className="order-1 relative flex w-full justify-center lg:order-2">
              <Image
                className="pointer-events-none absolute left-1/2 top-1/2 z-0 h-auto w-[min(96vw,520px)] -translate-x-1/2 -translate-y-1/2 scale-[1.3] opacity-20 brightness-0 invert"
                src="/globe.png"
                alt=""
                width={1080}
                height={1000}
                aria-hidden="true"
              />
              <div className="relative z-10 flex w-full justify-center ">
                <HeroCarousel
                  activeSlide={activeSlide}
                  onSlideChange={handleSlideChange}
                />
              </div>
            </div>
          </div>
          <div
            className="absolute bottom-4 left-1/2 z-20 flex -translate-x-1/2 justify-center gap-2"
            aria-label="Indikator gambar"
          >
            {Array.from({ length: HERO_SLIDE_COUNT }, (_, index) => (
              <button
                className={`h-2 rounded-full transition-all ${index === activeSlide ? "w-6 bg-[#7d0a30]" : "w-2 bg-[#f3f4e9]"}`}
                key={index}
                type="button"
                aria-label={`Tampilkan gambar ${index + 1}`}
                aria-current={index === activeSlide}
                onClick={() => handleSlideChange(index)}
              />
            ))}
          </div>
        </section>

        <section
          id="layanan"
          className="w-full bg-[#f3f4e9] py-12 sm:py-20 lg:py-24"
        >
          <div className={shell}>
            <div className="mx-auto w-full max-w-3xl">
              <div className="text-center">
                <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#147396] sm:text-sm">
                  Layanan kami
                </span>
                <hr className="mx-auto my-3 h-1 w-10 border-none bg-[#147396] sm:w-12" />

                <h2 className="px-2 text-[28px] font-extrabold leading-tight tracking-[-0.03em] text-[#17201d] sm:px-0 sm:text-[40px]">
                  Cetak cepat, rapi, dan siap dikirim.
                </h2>
                <p className="mx-auto mt-4 max-w-[620px] text-sm leading-6 text-[#68736d] sm:text-base">
                  Pilihan layanan cetak yang kami sediakan dibuat untuk membantu
                  siapa saja mendapatkan hasil cetak yang rapi dan siap dikirim.
                </p>
              </div>
            </div>

            <div className="mx-auto mt-10 w-full max-w-6xl sm:mt-12">
              <h2 className="text-lg font-bold leading-tight text-[#147396] sm:text-2xl">
                Mau cetak apa hari ini?
              </h2>
            </div>

            <div className="grid gap-4 py-6 sm:gap-5 sm:py-8 md:grid-cols-3">
              {services.map((service) => (
                <article
                  className={`group relative rounded-2xl border border-[#d9ded2] p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg sm:p-7 ${service.image ? "min-h-[300px] overflow-hidden bg-[#17201d] text-white sm:min-h-[360px]" : "bg-white/60"}`}
                  key={service.number}
                >
                  {service.image ? (
                    <>
                      <Image
                        className="object-cover object-center transition duration-500 group-hover:scale-105"
                        src={service.image}
                        alt=""
                        fill
                        sizes="(max-width: 768px) 100vw, 33vw"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#17201d] via-[#17201d]/35 to-transparent" />
                    </>
                  ) : null}
                  <div className="relative z-10 flex h-full flex-col">
                    <div className="flex items-start justify-between">
                      <span
                        className={`${service.accent} grid size-11 place-items-center rounded-xl text-white shadow-md`}
                      >
                        <Printer size={21} />
                      </span>
                      <span
                        className={`${service.image ? "text-white" : "text-[#87928b]"} transition group-hover:translate-x-1 group-hover:-translate-y-1`}
                      >
                        <ArrowUpRight size={22} />
                      </span>
                    </div>
                    <div className="mt-auto">
                      <h3
                        className={`text-xl font-bold tracking-[-0.02em] ${service.image ? "text-white" : "text-[#17201d]"}`}
                      >
                        {service.title}
                      </h3>
                      <p
                        className={`mt-3 text-sm leading-6 ${service.image ? "text-white/80" : "text-[#68736d]"}`}
                      >
                        {service.description}
                      </p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section
          id="cara-kerja"
          className="-mt-8 w-full bg-[#f3f4e9] pb-4 pt-0 sm:-mt-10 sm:pb-8 sm:pt-2 lg:-mt-12 lg:pb-12 lg:pt-4"
        >
          <div className={shell}>
            <div className="mx-auto max-w-[620px] text-center">
              <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#147396] sm:text-sm">
                Pemesanan mudah
              </span>
              <hr className="mx-auto my-3 h-1 w-10 border-none bg-[#147396] sm:w-12" />

              <p className="mt-4 text-sm leading-6 text-[#68736d] sm:text-base">
                Proses pemesanan dibuat sederhana supaya kamu bisa fokus pada
                karya yang ingin diwujudkan.
              </p>
            </div>

            <div className="mx-auto mt-10 w-full max-w-3xl text-center sm:mt-12">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#d6a52c]/50 bg-white/70 px-4 py-2 text-[11px] font-bold uppercase tracking-[0.2em] text-[#147396] shadow-sm backdrop-blur-sm sm:text-sm">
                <span className="size-2 rounded-full bg-[#d6a52c] shadow-[0_0_0_3px_rgba(214,165,44,0.18)]" />
                Proses pemesanan
              </span>
              <Image
                className="mx-auto mt-10 h-auto w-full object-contain"
                src="/flow_pesanan.png"
                alt=""
                width={995}
                height={752}
                aria-hidden="true"
                sizes="(max-width: 768px) 100vw, 1024px"
              />
            </div>

            <div className="mx-auto mt-10 flex max-w-lg flex-col gap-6 sm:mt-12">
              {workSteps.map((step, index) => (
                <div
                  className="group relative grid grid-cols-[20px_1fr] gap-x-5 text-left"
                  key={step.number}
                >
                  {index < workSteps.length - 1 ? (
                    <div className="absolute bottom-[-24px] left-[9px] top-4 border-l border-dashed border-[#cbd4cc]" />
                  ) : null}
                  <div
                    className={`relative z-10 mt-2 size-5 rounded-full shadow-sm ring-4 ring-[#f3f4e9] transition-transform duration-300 group-hover:scale-125 ${step.accent}`}
                    aria-hidden="true"
                  />
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#147396]">
                      {step.label}
                    </span>
                    <h3 className="mt-1 text-xl font-bold tracking-[-0.02em] text-[#17201d]">
                      {step.title}
                    </h3>
                    <p className="mt-2 max-w-[420px] text-sm leading-6 text-[#68736d]">
                      {step.description}
                    </p>
                  </div>
                </div>
              ))}
              <div className="mt-2 flex justify-center">
                <span className="inline-flex items-center gap-2 rounded-full border border-[#147396]/20 bg-white/60 px-4 py-2 text-xs font-semibold text-[#147396] shadow-sm">
                  <span aria-hidden="true">✈</span>
                  Pesanan siap digunakan
                </span>
              </div>
            </div>
          </div>
        </section>

        <section
          id="pesan"
          className="w-full bg-[#f3f4e9] pb-16 pt-0 text-[#17201d] sm:pb-20 sm:pt-4 lg:pb-24 lg:pt-8"
        >
          <div className={shell}>
            <div className="mx-auto w-full max-w-3xl">
              <div className="text-center">
                <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#147396] sm:text-sm">
                  Tentang kami
                </span>
                <hr className="mx-auto my-3 h-1 w-10 border-none bg-[#147396] sm:w-12" />
                <h2 className="px-2 text-[28px] font-extrabold leading-tight tracking-[-0.03em] text-[#17201d] sm:px-0 sm:text-[40px]">
                  Kami membangun cara cetak yang lebih mudah.
                </h2>
                <p className="mx-auto mt-4 max-w-[620px] text-sm leading-6 text-[#68736d] sm:text-base">
                  Order Print dibangun sebagai percetakan online yang
                  menghubungkan kebutuhan cetakmu dengan proses yang praktis.
                  Mulai dari brosur, kartu nama, hingga undangan, semuanya kami
                  kerjakan dengan rapi lalu kami kirim sampai ke tempatmu.
                </p>
              </div>
            </div>

            <div className="mx-auto mt-8 max-w-2xl text-center">
              <p className="text-sm font-semibold text-[#17201d]">
                Dapatkan kabar dan inspirasi cetak terbaru.
              </p>
              <form
                className="mx-auto mt-3 flex max-w-xl flex-col gap-2 sm:flex-row"
                onSubmit={(event) => event.preventDefault()}
              >
                <label className="sr-only" htmlFor="subscribe-email">
                  Email untuk subscribe
                </label>
                <input
                  id="subscribe-email"
                  className="min-w-0 flex-1 rounded-xl border border-[#cbd4cc] bg-white px-4 py-3 text-sm text-[#17201d] outline-none placeholder:text-[#87928b] focus:border-[#147396] focus:ring-2 focus:ring-[#147396]/20"
                  type="email"
                  placeholder="Masukkan email kamu"
                  required
                />
                <button
                  className="rounded-xl bg-[#147396] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#0f5d79]"
                  type="submit"
                >
                  Subscribe
                </button>
              </form>
            </div>
          </div>
        </section>
      </main>
    </SiteChrome>
  );
}
