import { useEffect, useState } from "react";
import * as XLSX from "xlsx";

function App() {

  const [students, setStudents] = useState(() => {
    const savedStudents = localStorage.getItem("students");
    return savedStudents
      ? JSON.parse(savedStudents)
      : [
          { id: 1, name: "Amalkrishna", email: "amal@gmail.com", age: 23 },
          { id: 2, name: "Anson Joseph", email: "anson@gmail.com", age: 22 },
          { id: 3, name: "Adorn Joe", email: "adorn@gmail.com", age: 23 }
        ];
  });

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [age, setAge] = useState("");
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(true);

  // Simulated loading
  useEffect(() => {
    setTimeout(() => {
      setLoading(false);
    }, 1000);
  }, []);

  // Save students to LocalStorage
  useEffect(() => {
    localStorage.setItem("students", JSON.stringify(students));
  }, [students]);

  const handleEdit = (student) => {
    setName(student.name);
    setEmail(student.email);
    setAge(student.age);
    setEditId(student.id);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!name || !email || !age) {
      alert("All fields are required");
      return;
    }

    const emailRegex = /\S+@\S+\.\S+/;

    if (!emailRegex.test(email)) {
      alert("Invalid email format");
      return;
    }

    if (editId) {

      const updatedStudents = students.map((student) =>
        student.id === editId ? { ...student, name, email, age } : student
      );

      setStudents(updatedStudents);
      setEditId(null);

    } else {

      const newStudent = {
        id: Date.now(),
        name,
        email,
        age
      };

      setStudents([...students, newStudent]);
    }

    setName("");
    setEmail("");
    setAge("");
  };

  const handleDelete = (id) => {
    if (window.confirm("Delete this Student?")) {
      setStudents(students.filter((student) => student.id !== id));
    }
  };

  const downloadExcel = () => {

    const data = students.map(({ name, email, age }) => ({
      Name: name,
      Email: email,
      Age: age
    }));

    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(workbook, worksheet, "Students");

    XLSX.writeFile(workbook, "students.xlsx");
  };

  if (loading) {
    return <h2 style={{ padding: "40px" }}>Loading students...</h2>;
  }

  return (
    <div style={{ padding: "40px" }}>
      <h1>Students Table</h1>

      <button onClick={downloadExcel} style={{ marginBottom: "20px" }}>
        Download Excel
      </button>

      <h2>Add Student</h2>

      <form onSubmit={handleSubmit} style={{ marginBottom: "20px" }}>
        <input
          type="text"
          placeholder="Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          style={{ marginLeft: "10px" }}
        />

        <input
          type="number"
          placeholder="Age"
          value={age}
          onChange={(e) => setAge(e.target.value)}
          style={{ marginLeft: "10px" }}
        />

        <button type="submit" style={{ marginLeft: "10px" }}>
          {editId ? "Update" : "Add"}
        </button>
      </form>

      <table border="1" cellPadding="10">
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Age</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {students.map((student) => (
            <tr key={student.id}>
              <td>{student.name}</td>
              <td>{student.email}</td>
              <td>{student.age}</td>
              <td>
                <button onClick={() => handleEdit(student)}>Edit</button>

                <button
                  style={{ marginLeft: "10px" }}
                  onClick={() => handleDelete(student.id)}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>

      </table>
    </div>
  );
}

export default App;