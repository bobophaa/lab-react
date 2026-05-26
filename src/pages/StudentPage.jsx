import { useEffect, useState } from "react";
import { studentApi } from "../services/api";

export default function StudentPage() {
  const [students, setStudents] = useState([]);
  const [genders, setGenders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const [isOpen, setIsOpen] = useState(false);
  const [editId, setEditId] = useState(null); 
  const [formData, setFormData] = useState({ name: "", email: "", phone: "", gender_id: "" });
  const [formError, setFormError] = useState("");

  const fetchInitialData = async () => {
    try {
      setLoading(true);
      const [studentData, genderData] = await Promise.all([
        studentApi.list(),
        studentApi.getGenders(),
      ]);
      setStudents(studentData);
      setGenders(genderData);
    } catch (error) {
      console.error("Failed to fetch data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInitialData();
  }, []);

  const handleSearch = async (e) => {
    setSearch(e.target.value);
    try {
      const data = await studentApi.list({ search: e.target.value });
      setStudents(data);
    } catch (error) {
      console.error(error);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this student?")) {
      try {
        await studentApi.delete(id);
        const data = await studentApi.list({ search });
        setStudents(data);
      } catch (error) {
        alert("Failed to delete student");
      }
    }
  };


  const openAddModal = () => {
    setEditId(null);
    setFormData({ name: "", email: "", phone: "", gender_id: "" });
    setFormError("");
    setIsOpen(true);
  };


  const openEditModal = (student) => {
    setEditId(student.id);
    setFormData({
      name: student.name,
      email: student.email,
      phone: student.phone || "",
      gender_id: student.gender_id || "",
    });
    setFormError("");
    setIsOpen(true);
  };


  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setFormError("");

    try {
      if (editId) {
   
        await studentApi.update(editId, formData);
      } else {
    
        await studentApi.create(formData);
      }
      setIsOpen(false);
      const data = await studentApi.list({ search });
      setStudents(data);
    } catch (error) {
      setFormError(error.message || "Something went wrong.");
    }
  };

  return (
    <div className="p-8 max-w-6xl mx-auto flex-1">
      <div className="flex flex-col md:flex-row justify-between items-stretch md:items-center gap-4 mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Student System Management</h2>
        
        <div className="flex gap-3">
          <input
            type="text"
            value={search}
            onChange={handleSearch}
            placeholder="Search students..."
            className="border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 w-64"
          />
          <button
            onClick={openAddModal}
            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-4 py-2 rounded-lg text-sm transition-all shadow-sm"
          >
            + Add Student
          </button>
        </div>
      </div>

      {loading ? (
        <p className="text-center text-gray-500 py-10">Loading students from database...</p>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <table className="w-full text-sm text-left text-gray-500">
            <thead className="bg-gray-50 text-gray-700 uppercase text-xs border-b">
              <tr>
                <th className="px-6 py-4">ID</th>
                <th className="px-6 py-4">Name</th>
                <th className="px-6 py-4">Email</th>
                <th className="px-6 py-4">Phone</th>
                <th className="px-6 py-4">Gender</th>
                <th className="px-6 py-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {students.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center py-10 text-gray-400">No students found.</td>
                </tr>
              ) : (
                students.map((student) => (
                  <tr key={student.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 font-bold text-gray-700">#{student.id}</td>
                    <td className="px-6 py-4 font-semibold text-gray-900">{student.name}</td>
                    <td className="px-6 py-4">{student.email}</td>
                    <td className="px-6 py-4">{student.phone || "—"}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${student.gender?.name === 'Male' ? 'bg-blue-50 text-blue-700' : 'bg-pink-50 text-pink-700'}`}>
                        {student.gender?.name || "N/A"}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button onClick={() => openEditModal(student)} className="text-blue-600 hover:underline font-semibold mr-4">Edit</button>
                      <button onClick={() => handleDelete(student.id)} className="text-red-600 hover:underline font-semibold">Delete</button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {}
      {isOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-gray-100">
            <h3 className="text-xl font-bold text-gray-800 mb-4">{editId ? "Edit Student Info" : "Add New Student"}</h3>
            
            {formError && <div className="mb-4 p-3 text-xs text-red-600 bg-red-50 rounded-lg">{formError}</div>}

            <form onSubmit={handleFormSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Full Name</label>
                <input type="text" required value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} className="w-full border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Email Address</label>
                <input type="email" required value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} className="w-full border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Phone Number</label>
                <input type="text" value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value})} className="w-full border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Gender</label>
                <select required value={formData.gender_id} onChange={(e) => setFormData({...formData, gender_id: e.target.value})} className="w-full border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white">
                  <option value="">Select Gender</option>
                  {genders.map((g) => (
                    <option key={g.id} value={g.id}>{g.name}</option>
                  ))}
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setIsOpen(false)} className="px-4 py-2 text-sm font-medium text-gray-500 hover:bg-gray-100 rounded-lg transition-colors">Cancel</button>
                <button type="submit" className="px-4 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors shadow-sm">Save Data</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}