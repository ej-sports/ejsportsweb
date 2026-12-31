import { Fragment } from "react";
import "../App.css";
import LandingCarousel from "../components/LandingCarousel";
import BestSellers from "../components/BestSellers";
import ServicesGrid from "../components/ServicesGrid";
import HomeSportBar from "../components/HomeSportBar";

export default function LandingPage() {
  return (
    <Fragment>
      <HomeSportBar />
      <LandingCarousel />
      <BestSellers />
      <ServicesGrid />
    </Fragment>
  );
}
