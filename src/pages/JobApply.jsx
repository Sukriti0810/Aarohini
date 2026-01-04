import "../styles/JobApply.css";

function JobApply() {
  return (
    <div className="job-page">
   
      {/* FORM SECTION */}
      <section className="job-form-section">
        <h1>APPLY HERE</h1>
        <p className="tagline">
          “Be the thread that strengthens our fabric of empowerment.”
        </p>

        <form className="job-form">
          <div className="form-row">
            <div className="form-group">
              <label>Name *</label>
              <input type="text" placeholder="Enter Your Name" />
            </div>

            <div className="form-group">
              <label>Skills *</label>
              <input type="text" placeholder="Enter your skills" />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Phone Number *</label>
              <input type="tel" placeholder="Enter Phone Number" />
            </div>

            <div className="form-group">
              <label>Email Id *</label>
              <input type="email" placeholder="Enter Email Id" />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Age *</label>
              <select>
                <option>Select Age</option>
                <option>18-25</option>
                <option>26-35</option>
                <option>36-45</option>
                <option>45+</option>
              </select>
            </div>

            <div className="form-group">
              <label>Upload Picture *</label>
              <input type="file" />
            </div>
          </div>

          <button className="submit-btn">SUBMIT</button>
        </form>
      </section>

   
    </div>
  );
}

export default JobApply;