import { Fragment } from "react";
import "../App.css";
import LandingCarousel from "../components/LandingCarousel";
import BestSellers from "../components/BestSellers";
import SportGrid from "../components/SportGrid";
import ServicesGrid from "../components/ServicesGrid";

export default function LandingPage() {
  return (
    <Fragment>
      <LandingCarousel />
      <BestSellers />
      <SportGrid />
      <ServicesGrid />
    </Fragment>
  );
}
