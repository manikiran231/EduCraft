import React, { useEffect, useState } from "react";
import "./Leader.css";

const Leader = () => {
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        const res = await fetch("https://educraft-backend-ax1v.onrender.com/api/leaderboard");
        if (!res.ok) throw new Error("Failed to load leaderboard");
        const data = await res.json();
        setLeaderboard(data);
      } catch (err) {
        console.error(err);
        setError("Could not load the leaderboard right now.");
      } finally {
        setLoading(false);
      }
    };

    fetchLeaderboard();
  }, []);

  return (
    <div className="leaderboard-container">
      <h1 className="leaderboard-title">🏆 Leaderboard</h1>

      {loading && <p>Loading leaderboard...</p>}
      {error && <p className="error">{error}</p>}

      {!loading && !error && leaderboard.length === 0 && (
        <p>No one has made progress yet — be the first on the board!</p>
      )}

      {!loading && !error && leaderboard.length > 0 && (
        <table className="leaderboard-table">
          <thead>
            <tr>
              <th>Position</th>
              <th>Username</th>
              <th>Courses Completed</th>
              <th>Score</th>
            </tr>
          </thead>
          <tbody>
            {leaderboard.map((user, index) => (
              <tr key={`${user.username}-${index}`}>
                <td>{index + 1}</td>
                <td>{user.username}</td>
                <td>{user.coursesCompleted}</td>
                <td>{user.score}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default Leader;
