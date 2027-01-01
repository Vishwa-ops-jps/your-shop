import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import HeroSection from '../components/HeroSection';
import ProductGrid from '../components/ProductGrid';
import CategoryCard from '../components/CategoryCard';
import ReelCarousel from '../components/ReelCarousel';
import productService from '../services/productService';
import useReveal from '../hooks/useReveal';
import '../styles/Home.css';

gsap.registerPlugin(ScrollTrigger);

const Home = () => {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [aboutSlide, setAboutSlide] = useState(0);
  const [openFaq, setOpenFaq] = useState(0);

  const categoryRef = useReveal();
  const featuredRef = useReveal();
  const bannerRef = useReveal();
  const whyRef = useReveal();
  const faqRef = useReveal();

  useEffect(() => {
    productService.getAllProducts().then((products) => {
      const clothingProducts = products.filter((product) =>
        ['men', 'women', 'kids'].includes(String(product.category || '').trim().toLowerCase())
      );
      setFeaturedProducts(clothingProducts.slice(0, 8));
    });
  }, []);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const ctx = gsap.context(() => {
      gsap.from('.shop-by-category .category-card', {
        y: 28,
        opacity: 0,
        duration: 0.65,
        stagger: 0.14,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: { trigger: '.shop-by-category', start: 'top 84%', once: true },
      });

      gsap.from('.promotional-banner', {
        y: 30,
        opacity: 0,
        duration: 0.7,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: { trigger: '.promotional-banner', start: 'top 85%', once: true },
      });
    });
    return () => ctx.revert();
  }, []);

  useEffect(() => {
    if (!featuredProducts.length) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const ctx = gsap.context(() => {
      gsap.from('.featured-products .product-card', {
        y: 24,
        opacity: 0,
        duration: 0.55,
        stagger: 0.07,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
        scrollTrigger: { trigger: '.featured-products', start: 'top 84%', once: true },
      });
    });
    return () => ctx.revert();
  }, [featuredProducts]);

  useEffect(() => {
    if (window.location.hash) {
      const id = window.location.hash.replace('#', '');
      const el = document.getElementById(id);
      if (el) {
        setTimeout(() => el.scrollIntoView({ behavior: 'smooth' }), 120);
      }
    }
  }, []);

  const reelSlides = [
    { image: '/images/cat-men.jpg', eyebrow: 'JUST IN', title: 'Men', link: '/shop?category=Men', chipText: 'Men', chipImage: '/images/cat-men.jpg' },
    { image: '/images/cat-kids.jpg', eyebrow: 'THE EDIT', title: 'Kids', link: '/shop?category=Kids', chipText: 'Kids', chipImage: '/images/cat-kids.jpg' },
    { image: '/images/cat-kurtas.jpg', eyebrow: 'FESTIVE', title: 'Kurtas', link: '/shop?category=Men&material=Kurtas', chipText: 'Kurtas', chipImage: '/images/cat-kurtas.jpg' },
    { image: '/images/cat-shirts.jpg', eyebrow: 'CASUAL', title: 'Shirts', link: '/shop?category=Men&material=Shirts', chipText: 'Shirts', chipImage: '/images/cat-shirts.jpg' },
    { image: '/images/product9.jpg', eyebrow: 'TAILORED', title: 'Pants', link: '/shop?category=Men&material=Pants', chipText: 'Pants', chipImage: '/images/product9.jpg' },
    { image: '/images/product6.jpg', eyebrow: 'DENIM', title: 'Jeans', link: '/shop?category=Men&material=Jeans', chipText: 'Jeans', chipImage: '/images/product6.jpg' },
  ];

  const categories = [
    { name: 'MEN', image: '/images/cat-men.jpg', link: '/shop?category=Men' },
    { name: 'KIDS', image: '/images/cat-kids.jpg', link: '/shop?category=Kids' },
  ];

  const features = [
    { icon: '✓', title: 'Premium Quality', description: 'Crafted with precision and care' },
    { icon: '✦', title: 'Elegant Designs', description: 'Timeless and contemporary styles' },
    { icon: '◇', title: 'Curated Collections', description: 'Thoughtfully selected for every occasion' },
    { icon: '♡', title: 'Made For You', description: 'Pieces that celebrate your unique style' },
    { icon: '⌂', title: 'Personalised Service', description: 'A warm and attentive shopping experience' },
    { icon: '▢', title: 'Secure Packaging', description: 'Carefully packed for a beautiful arrival' },
    { icon: '→', title: 'Reliable Delivery', description: 'Quick and dependable delivery service' },
  ];

  const faqs = [
    {
      question: 'How do I choose my size?',
      answer: 'Pick S, M, L or XL on the product page.',
    },
    {
      question: 'What are your delivery timelines?',
      answer: 'Most orders are dispatched within 1-2 business days and delivered within 4-7 business days, depending on your location.',
    },
    {
      question: 'Can I return or exchange a product?',
      answer: 'Yes, unused items in their original packaging can be returned or exchanged within 7 days of delivery. Visit the Returns page for the full policy.',
    },
    {
      question: 'Do you offer Cash on Delivery?',
      answer: 'Cash on Delivery is available on eligible pin codes, alongside all major cards, UPI and net banking at checkout.',
    },
    {
      question: 'How do I care for my clothes?',
      answer: 'Follow the wash instructions on the garment label.',
    },
  ];

  const toggleFaq = (index) => {
    setOpenFaq((current) => (current === index ? -1 : index));
  };

  const aboutSlides = Math.ceil(features.length / 3);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setAboutSlide((current) => (current + 1) % aboutSlides);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [aboutSlides]);

  const showAboutSlide = (direction) => {
    setAboutSlide((current) => (current + direction + aboutSlides) % aboutSlides);
  };

  return (
    <div className="home-page">
      <HeroSection />

      <section className="collection-highlights" aria-label="Shop highlights">
        <ReelCarousel slides={reelSlides} />
      </section>

      <section className="shop-by-category reveal-up" ref={categoryRef} id="categories">
        <h2>Shop By Category</h2>
        <div className="category-grid">
          {categories.map((cat) => (
            <CategoryCard key={cat.name} {...cat} />
          ))}
        </div>
      </section>

      <section className="featured-products reveal-up" ref={featuredRef}>
        <h2>Featured Products</h2>
        <ProductGrid products={featuredProducts} />
      </section>

      <section className="promotional-banner reveal-up" ref={bannerRef}>
        <div className="banner-content">
          <span className="banner-eyebrow">Signature Collection</span>
          <h2>The Festive Collection</h2>
          <p>Discover timeless pieces inspired by Indian festivals.</p>
          <Link to="/shop" className="btn btn-primary">
            SHOP COLLECTION
          </Link>
        </div>
        <div className="banner-image">
          <img src="/images/banner.jpg" alt="Royal Collection - featured outfits" className="banner-img-single" />
        </div>
      </section>

      <section className="why-store reveal-up" ref={whyRef} id="about-us">
        <div className="about-intro">
          <span className="section-eyebrow">THE YOUR STORE EXPERIENCE</span>
          <h2>Why YOUR STORE?</h2>
          <p>Discover thoughtful details, elegant designs and a shopping experience created around you.</p>
        </div>
        <div className="features-carousel">
          <button type="button" className="about-carousel-btn" onClick={() => showAboutSlide(-1)} aria-label="Previous about cards">‹</button>
          <div className="features-viewport">
            <div className="features-track" style={{ transform: `translateX(-${aboutSlide * 100}%)` }}>
              {Array.from({ length: aboutSlides }, (_, slideIndex) => (
                <div className="features-slide" key={slideIndex}>
                  {features.slice(slideIndex * 3, slideIndex * 3 + 3).map((feature, i) => (
                    <div key={feature.title} className="feature-card">
                      <span className="feature-index">{String(slideIndex * 3 + i + 1).padStart(2, '0')}</span>
                      <div className="feature-icon">{feature.icon}</div>
                      <h3>{feature.title}</h3>
                      <p>{feature.description}</p>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
          <button type="button" className="about-carousel-btn" onClick={() => showAboutSlide(1)} aria-label="Next about cards">›</button>
        </div>
        <div className="about-carousel-dots">
          {Array.from({ length: aboutSlides }, (_, index) => (
            <button type="button" key={index} className={index === aboutSlide ? 'active' : ''} onClick={() => setAboutSlide(index)} aria-label={`Show about slide ${index + 1}`} />
          ))}
        </div>
      </section>

      <section className="faq-section reveal-up" ref={faqRef} id="faq">
        <div className="about-intro">
          <span className="section-eyebrow">GOOD TO KNOW</span>
          <h2>Frequently Asked Questions</h2>
          <p>Everything you need to know before you shop with us.</p>
        </div>
        <div className="faq-list">
          {faqs.map((faq, index) => (
            <div className={`faq-item ${openFaq === index ? 'open' : ''}`} key={faq.question}>
              <button
                type="button"
                className="faq-question"
                onClick={() => toggleFaq(index)}
                aria-expanded={openFaq === index}
              >
                <span>{faq.question}</span>
                <span className="faq-toggle-icon" aria-hidden="true">{openFaq === index ? '−' : '+'}</span>
              </button>
              <div className="faq-answer" style={{ maxHeight: openFaq === index ? '220px' : '0px' }}>
                <p>{faq.answer}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default Home;
