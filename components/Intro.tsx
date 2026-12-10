"use client";

import { useState } from "react";
import Preloader from "./Preloader";
import Nav from "./Nav";
import Hero from "./Hero";

export default function Intro() {
  const [ready, setReady] = useState(false);
  return (
    <>
      <Preloader onDone={() => setReady(true)} />
      <Nav ready={ready} />
      <Hero ready={ready} />
    </>
  );
}
