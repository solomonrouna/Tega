import type { Metadata } from "next";
import Link from "next/link";
import ScrollReveal from "@/components/ScrollReveal";
import HomeServices from "@/components/HomeServices";
import { HeroPhoto, AboutText, ContactLinks } from "@/components/HomeProfile";
import Snowfall from "@/components/Snowfall"; // NEW

import HomeGallery from "@/components/HomeGallery";

export const metadata: Metadata = {
  title: "Nailedbytega | Nail Studio",
  description:
    "Fresh sets and neat details. Book your appointment with Nailedbytega.",
};

const steps = [
  { number: "01", title: "Choose a service", text: "Pick the look you want." },
  { number: "02", title: "Pick a time", text: "Find a time that works for you." },
  { number: "03", title: "Enjoy your moment", text: "Relax while we handle the details." },
];

async function Year() {
  "use cache";
  return new Date().getFullYear();
}

export default function Home() {
  return (
    <main>
      <ScrollReveal />

      {/* NEW: Christmas snow and banner */}
      <Snowfall />
      <div className="festive-bar">
        🎄 Merry Christmas &amp; Happy New Year from Nailedbytega ✨
      </div>

      <header className="navbar">
        <Link href="/" className="brand">
          Nailedby<span>tega.</span>
        </Link>

        <nav aria-label="Main">
          <a href="#home">Home</a>
          <a href="#services">Services</a>
          <a href="#about">About</a>
          <a href="#gallery">Gallery</a>
          <Link href="/admin">Admin</Link>
        </nav>

        <Link href="/book" className="nav-book">
          Book an appointment
        </Link>
      </header>

      <section className="hero" id="home">
        <div className="hero-copy">
          <span className="eyebrow">NAIL STUDIO · BEAUTY & CARE</span>

          <h1>
            Nails you&apos;ll love
            <br />
            to <em>show off.</em>
          </h1>

          <p>Fresh sets, neat details and a little time just for you.</p>

          <div className="hero-actions">
            <a href="#about" className="primary-button">
              Scroll to explore ↓
            </a>
          </div>

          <div className="hero-note">
            <span>01</span>
            <span>YOUR NAILS, YOUR MOMENT.</span>
          </div>
        </div>

        <div className="hero-image">
          <HeroPhoto />
        </div>
      </section>

      <section className="intro-section" id="about">
        <span className="eyebrow">WELCOME TO Nailedbytega</span>
        <h2>Your hands deserve a little love.</h2>
        <AboutText />
      </section>

      <section className="services-section" id="services">
        <div className="section-heading">
          <div>
            <span className="eyebrow">THE MENU</span>
            <h2>Our services</h2>
          </div>
          <span>Beautiful work, made for you.</span>
        </div>

        <HomeServices />
      </section>

      <section className="gallery-section" id="gallery">
        <span className="eyebrow">A LITTLE INSPIRATION</span>
        <h2>Recent work</h2>

        <HomeGallery />
      </section>

      <section className="steps-section">
        <span className="eyebrow">HOW IT WORKS</span>
        <h2>Booking made easy</h2>

        <div className="steps">
          {steps.map((step) => (
            <div key={step.number}>
              <span>{step.number}</span>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="booking-section" id="booking">
        <span className="eyebrow">YOUR NEXT APPOINTMENT</span>
        <h2>Ready for your next set?</h2>
        <p>Choose your service and find a time that works.</p>

        <Link href="/book" className="primary-button">
          Book your appointment
        </Link>

        <ContactLinks />
      </section>

      <footer>
        <Link href="/" className="brand">
          Nailedby<span>tega.</span>
        </Link>
        <p>Made with care.</p>
        <nav className="footer-links" aria-label="Footer">
          <a href="#services">Services</a>
          <a href="#gallery">Gallery</a>
          <Link href="/book">Book</Link>
          <Link href="/login">Admin</Link>
        </nav>
        <span>©️ <Year /> Nailedbytega</span>
      </footer>
    </main>
  );
}