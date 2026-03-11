import axios from "axios";
import { useEffect, useState } from "react";
import * as XLSX from "xlsx";

function App() {

  const [students, setStudents] = useState([]);

  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [age, setAge] = useState("")
  const [editId, setEditId] = useState(null)
  const [loading,setLoading] = useState(true)

  useEffect(() => {
    setLoading(true);
    setTimeout(()=>{
      axios.get("http://localhost:5000/students")
      .then((res) => {
        setStudents(res.data)
        setLoading(false)
      })
      .catch((err) => {
        console.log(err)
        setLoading(false)
      })
    },1000)
    
  }, [])

  const handleEdit = (student) => {
    setName(student.name);
    setEmail(student.email);
    setAge(student.age);
    setEditId(student.id);
  }

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!name || !email || !age) {
      alert("All fields are required");
      return;
    }

    const emailRegex = /\S+@\S+\.\S+/;

    if (!emailRegex.test(email)) {
      alert("Invalid email format")
      return
    }

    if (editId) {

      const updatedStudent = { name, email, age };
      axios.put(`http://localhost:5000/students/${editId}`, updatedStudent)
        .then((res) => {
          const updatedStudents = students.map((student) =>
            student.id === editId ? res.data : student)
          setStudents(updatedStudents);
          setEditId(null);
        })


    } else {

      const newStudent = {
        name,
        email,
        age
      }

      axios.post("http://localhost:5000/students", newStudent)
        .then((res) => {
          setStudents([...students, res.data])
        })
    }

    setName("")
    setEmail("")
    setAge("")
  }

  const handleDelete = (id) => {
    if (window.confirm("Delete this Student?")) {
      axios.delete(`http://localhost:5000/students/${id}`)
        .then(() => {
          setStudents(
            students.filter((student) => student.id !== id)
          );
        })
        .catch((err) => console.log(err));
    }

  };

  const downloadExcel = () =>{
    const worksheet = XLSX.utils.json_to_sheet(students);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook,worksheet,"Students")
    XLSX.writeFile(workbook, "students.xlsx");
  }
  return (
    <div style={{ padding: "40px" }}>
      <h1>Students Table</h1>

      <button onClick={downloadExcel}>
        Download Excel
      </button>

      <h2>Add Student</h2>

      <form onSubmit={handleSubmit} style={{ marginBottom: "20px" }}>
        <input type="text" placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} />
        <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <input type="number" placeholder="Age" value={age} onChange={(e) => setAge(e.target.value)} style={{ marginLeft: "10px" }} />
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
                <button style={{ marginLeft: "10px" }} onClick={() => handleDelete(student.id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>

      </table>

    </div>
  );
}

export default App;
