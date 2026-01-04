import "./../styles/Homebanner.css";
import bannerImage from "../components/images/home-banner.png";

export default function HomeBanner() {
  return (
    <section className="home-banner">
      {/* IMAGE */}
      <div className="banner-image">
        <img src={bannerImage} alt="Women artisans working" />
      </div>

      {/* CONTENT */}
      <div className="banner-content">
        <h3 className="banner-title">
          Threads of culture, <br /> waves of change
        </h3>

        <div className="banner-stats">
          <div className="stat">
            <h2>+25</h2>
            <p>No. of Sellers</p>
          </div>

          <div className="divider"></div>

          <div className="stat">
            <h2>+10</h2>
            <p>No. of Job Seekers</p>
          </div>
        </div>
      </div>
    </section>
  );
}
