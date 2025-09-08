import React, { useEffect, useState } from "react";
import "./App.css";

const initialForm = {
  codigo: "",
  nombre: "",
  descripcion: "",
  cantidad: 0,
  precio: 0,
  foto: null,
};

function App() {
  const [inventario, setInventario] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editId, setEditId] = useState(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [previewFoto, setPreviewFoto] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchInventario();
  }, []);

  function fetchInventario() {
    setLoading(true);
    fetch("http://localhost:3001/api/articulos")
      .then(res => res.json())
      .then(data => {
        const inventarioConFotos = data.map(item => {
          const foto = localStorage.getItem(`foto_${item.id}`);
          return { ...item, foto };
        });
        setInventario(inventarioConFotos);
      })
      .finally(() => setLoading(false));
  }

  function handleChange(e) {
    const { name, value } = e.target;
    setForm(f => ({ ...f, [name]: value }));
  }

  function handleFile(e) {
    const file = e.target.files[0];
    if (!file) {
      setForm(f => ({ ...f, foto: null }));
      setPreviewFoto(null);
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setForm(f => ({ ...f, foto: reader.result }));
      setPreviewFoto(reader.result);
    };
    reader.readAsDataURL(file);
  }

  function handleSubmit(e) {
    e.preventDefault();
    setError(null);

    const codigoTrim = form.codigo.trim().toLowerCase();
    const codigoRepetido = inventario.some(item =>
      item.codigo.trim().toLowerCase() === codigoTrim &&
      (editId === null || item.id !== editId)
    );
    if (codigoRepetido) {
      setError("Ya existe un artículo con ese código.");
      return;
    }

    if (editId === null) {
      fetch("http://localhost:3001/api/articulos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          codigo: form.codigo,
          nombre: form.nombre,
          descripcion: form.descripcion,
          cantidad: form.cantidad,
          precio: form.precio
        })
      })
        .then(res => res.json())
        .then(data => {
          if (form.foto) {
            localStorage.setItem(`foto_${data.id || data.insertId}`, form.foto);
          }
          setForm(initialForm);
          setPreviewFoto(null);
          fetchInventario();
        });
    } else {
      fetch(`http://localhost:3001/api/articulos/${editId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          codigo: form.codigo,
          nombre: form.nombre,
          descripcion: form.descripcion,
          cantidad: form.cantidad,
          precio: form.precio
        })
      })
        .then(() => {
          if (form.foto) {
            localStorage.setItem(`foto_${editId}`, form.foto);
          }
          setForm(initialForm);
          setEditId(null);
          setPreviewFoto(null);
          fetchInventario();
        });
    }
  }

  function handleEdit(item) {
    setForm({
      codigo: item.codigo,
      nombre: item.nombre,
      descripcion: item.descripcion,
      cantidad: item.cantidad,
      precio: item.precio,
      foto: item.foto || null
    });
    setEditId(item.id);
    setPreviewFoto(item.foto || null);
    setError(null);
  }

  function handleDelete(id) {
    if (!window.confirm("¿Seguro que deseas borrar este artículo?")) return;
    fetch(`http://localhost:3001/api/articulos/${id}`, { method: "DELETE" })
      .then(() => {
        localStorage.removeItem(`foto_${id}`);
        fetchInventario();
      });
  }

  const inventarioFiltrado = inventario.filter(
    item =>
      item.codigo.toLowerCase().includes(search.toLowerCase()) ||
      item.nombre.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="container">
      <h1>Inventario de Computadoras</h1>

      <input
        type="text"
        className="search-input"
        placeholder="Buscar por código o nombre..."
        value={search}
        onChange={e => setSearch(e.target.value)}
      />

      <form onSubmit={handleSubmit} className="inventario-form">
        {error && (
          <div style={{ color: "red", marginBottom: 10, fontWeight: "bold" }}>
            {error}
          </div>
        )}
        <div className="form-group">
          <label htmlFor="codigo" className="form-label">Código </label>
          <input name="codigo" id="codigo" value={form.codigo} onChange={handleChange} required />
        </div>
        <div className="form-group">
          <label htmlFor="nombre" className="form-label">Nombre </label>
          <input name="nombre" id="nombre" value={form.nombre} onChange={handleChange} required />
        </div>
        <div className="form-group">
          <label htmlFor="descripcion" className="form-label">Descripción </label>
          <input name="descripcion" id="descripcion" value={form.descripcion} onChange={handleChange} />
        </div>
        <div className="form-group">
          <label htmlFor="cantidad" className="form-label">Cantidad </label>
          <input name="cantidad" id="cantidad" value={form.cantidad} type="number" min="0" onChange={handleChange} />
        </div>
        <div className="form-group">
          <label htmlFor="precio" className="form-label">Precio </label>
          <input name="precio" id="precio" value={form.precio} type="number" min="0" step="0.01" onChange={handleChange} />
        </div>
        <div className="form-group">
          <label htmlFor="foto" className="form-label">Foto del artículo</label>
          <input name="foto" id="foto" type="file" accept="image/*" onChange={handleFile} />
          {previewFoto && (
            <div>
              <span style={{fontSize:12}}>Vista previa:</span><br />
              <img src={previewFoto} alt="preview" style={{maxWidth: 100, margin: 4}} />
            </div>
          )}
        </div>
        <div className="button-row">
          <button type="submit" className="btn btn-primary">
            {editId === null ? "Agregar" : "Actualizar"}
          </button>
          {editId !== null && (
            <button type="button" className="btn btn-secondary" onClick={() => { setForm(initialForm); setEditId(null); setPreviewFoto(null); setError(null); }}>
              Cancelar
            </button>
          )}
        </div>
      </form>

      <div className="table-wrapper">
        {loading ? (
          <p>Cargando...</p>
        ) : (
        <table className="inventario-table">
          <thead>
            <tr>
              <th>Código</th>
              <th>Nombre</th>
              <th>Foto</th>
              <th>Descripción</th>
              <th>Cantidad</th>
              <th>Precio</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {inventarioFiltrado.length === 0 ? (
              <tr>
                <td colSpan={7} style={{textAlign:"center", color:"gray"}}>No hay artículos</td>
              </tr>
            ) : (
              inventarioFiltrado.map(item => (
                <tr key={item.id}>
                  <td>{item.codigo}</td>
                  <td>{item.nombre}</td>
                  <td>
                    {item.foto
                      ? <img src={item.foto} alt={item.nombre} style={{maxWidth: 60, borderRadius: 4}} />
                      : <span style={{color:"#bbb", fontSize:12}}>Sin imagen</span>
                    }
                  </td>
                  <td>{item.descripcion}</td>
                  <td>{item.cantidad}</td>
                  <td>${Number(item.precio).toFixed(2)}</td>
                  <td>
                    <button className="btn btn-edit" onClick={() => handleEdit(item)}>Editar</button>
                    <button className="btn btn-danger" onClick={() => handleDelete(item.id)}>Eliminar</button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
        )}
      </div>
    </div>
  );
}

export default App;