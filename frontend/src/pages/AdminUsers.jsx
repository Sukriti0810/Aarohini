import { useEffect, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { Link } from "react-router-dom";
import { db } from "../firebase";
import "../styles/AdminTable.css";

export default function AdminUsers() {
  const [users, setUsers] = useState([]);

  useEffect(() => {
    const fetchUsers = async () => {
      const snap = await getDocs(collection(db, "users"));
      const list = snap.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setUsers(list);
    };

    fetchUsers();
  }, []);

  return (
    <div className="admin-table-wrapper">
      <h2>All Users</h2>

      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Phone</th>
            <th>Role</th>
            <th>Status</th>
          </tr>
        </thead>

        <tbody>
          {users.map((user) => (
            <tr key={user.id}>
              <td>
                <Link to={`/admin/user/${user.id}`}>
                  {user.name || `${user.firstName} ${user.lastName}`}
                </Link>
              </td>
              <td>{user.email}</td>
              <td>{user.phone}</td>
              <td>{user.role || "user"}</td>
              <td className={user.isActive ? "status-active" : "status-inactive"}>
  {user.isActive ? "Active" : "Inactive"}
</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}