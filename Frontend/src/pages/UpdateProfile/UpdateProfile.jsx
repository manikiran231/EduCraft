import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { getToken } from '../../utils/authStorage';
import './UpdateProfile.css';

const API_BASE_URL = 'https://educraft-backend-ax1v.onrender.com/api/details';

const UpdateProfile = () => {
  const [form, setForm] = useState({
    age: '',
    role: 'college',
    collegeOrSchool: '',
    passingYear: '',
    interestedAreas: '',
    about: '',
    dob: '',
  });

  const [resume, setResume] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = getToken();
    if (!token) {
      setLoading(false);
      return;
    }

    axios
      .get(`${API_BASE_URL}/me`, { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => {
        const data = res.data;
        setForm({
          age: data.age ?? '',
          role: data.role || 'college',
          collegeOrSchool: data.collegeOrSchool || '',
          passingYear: data.passingYear ?? '',
          interestedAreas: (data.interestedAreas || []).join(', '),
          about: data.about || '',
          dob: data.dob ? data.dob.slice(0, 10) : '',
        });
      })
      .catch((err) => {
        if (err.response?.status !== 404) {
          console.error('Failed to load existing profile:', err);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleResumeUpload = (e) => {
    setResume(e.target.files[0]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const token = getToken();
    if (!token) {
      toast.error('Please log in to update your profile.');
      return;
    }

    const formData = new FormData();
    Object.entries(form).forEach(([key, value]) => {
      if (key === 'interestedAreas') {
        formData.append(key, JSON.stringify(value.split(',').map((s) => s.trim()).filter(Boolean)));
      } else {
        formData.append(key, value);
      }
    });

    if (resume && form.role === 'college') {
      formData.append('resume', resume);
    }

    try {
      const res = await axios.post(`${API_BASE_URL}/me`, formData, {
        headers: { Authorization: `Bearer ${token}` },
      });
      toast.success(res.data.message || 'Profile saved successfully!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Something went wrong');
    }
  };

  if (loading) {
    return (
      <div className="update-profile-container">
        <h2>Update Profile</h2>
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <div className="update-profile-container">
      <h2>Update Profile</h2>

      <form onSubmit={handleSubmit}>
        <input name="age" type="number" placeholder="Age" value={form.age} onChange={handleChange} required />

        <select name="role" value={form.role} onChange={handleChange}>
          <option value="college">College</option>
          <option value="school">School</option>
        </select>

        <input name="collegeOrSchool" placeholder="College/School Name" value={form.collegeOrSchool} onChange={handleChange} required />
        <input name="passingYear" type="number" placeholder="Passing Year" value={form.passingYear} onChange={handleChange} required />
        <input name="interestedAreas" placeholder="Interests (comma separated)" value={form.interestedAreas} onChange={handleChange} />
        <textarea name="about" placeholder="A little about you" value={form.about} onChange={handleChange}></textarea>
        <input name="dob" type="date" value={form.dob} onChange={handleChange} />

        {form.role === 'college' && (
          <div>
            <label>Upload Resume:</label>
            <input type="file" onChange={handleResumeUpload} accept=".pdf,.doc,.docx" />
          </div>
        )}

        <button type="submit">Save Profile</button>
      </form>
    </div>
  );
};

export default UpdateProfile;
