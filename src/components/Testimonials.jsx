import "../styles/Testimonials.css";

export default function Testimonials() {
  return (
    <section className="testimonials-section">
      <h2 className="testimonials-title">
        This Is What Our Customers Say
      </h2>
      <p className="testimonials-subtitle">
        Based upon trust and values
      </p>

      <div className="testimonials-container">
        {/* CARD 1 */}
        <div className="testimonial-card">
          <p className="testimonial-text">
            "Items that I ordered were the best investment I ever made.
            I can't say enough about your quality service."
          </p>
          <div className="stars">★★★★★</div>
          <hr />
          <h4>Manpreet Kaur</h4>
          <span>UI Designer</span>
        </div>

        {/* CARD 2 (CENTER) */}
        <div className="testimonial-card active">
          <p className="testimonial-text">
            "You won’t regret it. I would like to personally thank you
            for your outstanding product. Absolutely wonderful!"
          </p>
          <div className="stars">★★★★★</div>
          <hr />
          <h4>Anjali Kumari</h4>
          <span>Student</span>
        </div>

        {/* CARD 3 */}
        <div className="testimonial-card">
          <p className="testimonial-text">
            "Just what I was looking for. Thank you for making it painless,
            pleasant and most of all hassle free! All products are great."
          </p>
          <div className="stars">★★★★★</div>
          <hr />
          <h4>Neha</h4>
          <span>Teacher</span>
        </div>
      </div>
    </section>
  );
}
