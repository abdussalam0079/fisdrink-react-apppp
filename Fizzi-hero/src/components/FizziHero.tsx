"use client";

import { useRef } from "react";
import { View } from "@react-three/drei";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import ScrollTrigger from "gsap/ScrollTrigger";

import { TextSplitter } from "@/components/TextSplitter";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { useStore } from "@/hooks/useStore";
import { Bubbles } from "@/slices/Hero/Bubbles";
import Scene from "@/slices/Hero/Scene";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export default function FizziHero() {
  const heroRef = useRef<HTMLElement>(null);
  const ready = useStore((state) => state.ready);
  const isDesktop = useMediaQuery("(min-width: 768px)", true);

  useGSAP(
    () => {
      const hero = heroRef.current;
      if (!hero || (!ready && isDesktop)) return;

      const intro = gsap.timeline();
      intro
        .set(hero, { opacity: 1 })
        .from(hero.querySelectorAll(".hero-header-word"), {
          scale: 4,
          opacity: 0,
          ease: "power4.in",
          delay: 0.3,
          stagger: 0.8,
        })
        .from(hero.querySelector(".hero-subheading"), { opacity: 0, y: 30 }, "+=.8")
        .from(hero.querySelector(".hero-body"), { opacity: 0, y: 10 })
        .from(hero.querySelector(".hero-button"), { opacity: 0, y: 10, duration: 0.6 });

      const scroll = gsap.timeline({
        scrollTrigger: {
          trigger: hero,
          start: "top top",
          end: "bottom bottom",
          scrub: 1.5,
        },
      });

      scroll
        .fromTo(
          document.body,
          { backgroundColor: "#FDE047" },
          { backgroundColor: "#D9F99D", overwrite: "auto" },
          1.5,
        )
        .from(hero.querySelectorAll(".text-side-heading .split-char"), {
          scale: 1.3,
          y: 40,
          rotate: -25,
          opacity: 0,
          stagger: 0.1,
          ease: "back.out(3)",
          duration: 0.5,
        })
        .from(hero.querySelector(".text-side-body"), { y: 20, opacity: 0 });
    },
    { dependencies: [ready, isDesktop], scope: heroRef },
  );

  return (
    <section ref={heroRef} className="hero fizz-hero">
      {isDesktop && (
        <View className="fizzi-hero__scene pointer-events-none sticky top-0 z-50 -mt-[100vh] hidden h-screen w-screen md:block">
          <Scene />
          <Bubbles speed={2} />
        </View>
      )}

      <div className="fizzi-hero__intro">
        <div className="fizzi-hero__intro-copy">
          <p className="fizzi-hero__eyebrow">A brighter kind of bubbly</p>
          <h1 className="hero-header">
            <TextSplitter text="FIZZI" wordDisplayStyle="block" className="hero-header-word" />
          </h1>
          <div className="hero-subheading fizzi-hero__subheading">Good mood,<br />coming right up.</div>
          <p className="hero-body fizzi-hero__body">Fruit-forward sparkling soda made for little everyday wins.</p>
          <a className="hero-button fizzi-hero__button" href="#shop">Meet your new favorite <span aria-hidden="true">↘</span></a>
          <div className="fizzi-hero__mobile-art" aria-hidden="true">
            <div className="fizzi-hero__mobile-can fizzi-hero__mobile-can--left"><img src="/labels/lemon-lime.png" alt="" /></div>
            <div className="fizzi-hero__mobile-can fizzi-hero__mobile-can--center"><img src="/labels/cherry.png" alt="" /></div>
            <div className="fizzi-hero__mobile-can fizzi-hero__mobile-can--right"><img src="/labels/strawberry.png" alt="" /></div>
          </div>
        </div>
        <span className="fizzi-hero__scroll-note">Scroll for the good stuff ↓</span>
      </div>

      <div className="fizzi-hero__story text-side">
        <div className="fizzi-hero__story-copy">
          <p className="fizzi-hero__eyebrow">Five flavors. One very good feeling.</p>
          <h2 className="text-side-heading">Find your<br />kind of fizz.</h2>
          <p className="text-side-body">Crisp bubbles, bright fruit, and a little lift for whatever the day brings. Meet the whole Fizzi family, then pick your happy.</p>
          <a className="fizzi-hero__story-link" href="#shop">Shop all flavors <span aria-hidden="true">↘</span></a>
        </div>
        <span className="fizzi-hero__story-aside">Real fruit feeling. Fizzi feeling.</span>
      </div>
    </section>
  );
}