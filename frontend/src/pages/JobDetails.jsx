import { useEffect, useState } from "react";
import { collection, getDocs, query, orderBy } from "firebase/firestore";
import { db } from "../firebase";
import "../styles/JobDetails.css";

export default function JobDetails() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchApplications = async () => {
      try {
        // ✅ Correct collection name
        const q = query(collection(db, "jobapply"), orderBy("createdAt", "desc"));
        const snapshot = await getDocs(q);
        const apps = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
          createdAt: doc.data().createdAt || new Date(), // fallback
        }));
        setApplications(apps);
      } catch (error) {
        console.error("Failed to fetch job applications:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchApplications();
  }, []);

  if (loading) {
    return <div className="job-details-container">Loading applications...</div>;
  }
return (
  <div className="job-details-container">
    <div className="job-details-card">

      {/* HEADER */}
      <div className="job-header">
        <h2 className="job-details-title">Job Applications</h2>
        <p className="subtitle">All submitted job applications</p>
      </div>

      {/* CONTENT */}
      {applications.length === 0 ? (
        <p className="no-data">No applications found.</p>
      ) : (
        <table className="applications-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Full Name</th>
              <th>Age</th>
              <th>Phone</th>
              <th>Email</th>
              <th>Skills / Experience</th>
              <th>Applied At</th>
            </tr>
          </thead>
          <tbody>
            {applications.map((app, index) => (
              <tr key={app.id}>
                <td>{index + 1}</td>
                <td>{app.name}</td>
                <td>{app.age || "N/A"}</td>
                <td>{app.phone}</td>
                <td>{app.email}</td>
                <td>{app.skills || "N/A"}</td>
                <td>
                  {app.createdAt?.toDate
                    ? app.createdAt.toDate().toLocaleDateString()
                    : new Date(app.createdAt).toLocaleDateString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

    </div>
  </div>
);

}